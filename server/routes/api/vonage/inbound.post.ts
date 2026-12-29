import { Buffer } from "node:buffer";
import { waitUntil } from "@vercel/functions";
import { defineEventHandler, readBody, setResponseStatus } from "h3";
import { generateGuideReply } from "../../../../src/lib/guide-core.server";

type VonageInbound = {
  channel?: string;
  message_type?: string;
  text?: string;
  from?: string;
  to?: string;
  message_uuid?: string;
};

async function sendVonageWhatsAppText(to: string, text: string) {
  const apiKey = process.env.VONAGE_API_KEY?.trim();
  const apiSecret = process.env.VONAGE_API_SECRET?.trim();
  const sender = process.env.VONAGE_WHATSAPP_FROM?.trim();

  if (!apiKey || !apiSecret || !sender) {
    console.error("[vonage] missing configuration", {
      hasApiKey: Boolean(apiKey),
      hasApiSecret: Boolean(apiSecret),
      hasSender: Boolean(sender),
    });
    throw new Error("Vonage credentials or sandbox sender are not configured");
  }

  const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");
  const response = await fetch("https://messages-sandbox.nexmo.com/v1/messages", {
    method: "POST",
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      to,
      from: sender,
      channel: "whatsapp",
      message_type: "text",
      text: text.slice(0, 3000),
    }),
    signal: AbortSignal.timeout(12_000),
  });

  const detail = await response.text().catch(() => "");
  if (!response.ok) {
    console.error("[vonage] send failed", {
      status: response.status,
      detail: detail.slice(0, 500),
    });
    throw new Error(`Vonage send failed with HTTP ${response.status}`);
  }

  console.info("[vonage] send accepted", {
    status: response.status,
    response: detail.slice(0, 300),
  });
}

export default defineEventHandler(async (event) => {
  console.info("[vonage] inbound request received");

  let payload: VonageInbound;
  try {
    payload = await readBody<VonageInbound>(event);
  } catch (error) {
    console.error("[vonage] invalid inbound JSON", error);
    setResponseStatus(event, 400);
    return { ok: false, error: "Invalid JSON" };
  }

  console.info("[vonage] inbound payload shape", {
    channel: payload?.channel,
    messageType: payload?.message_type,
    hasFrom: typeof payload?.from === "string",
    hasText: typeof payload?.text === "string",
    messageUuid: payload?.message_uuid,
  });

  if (
    payload?.channel !== "whatsapp" ||
    payload?.message_type !== "text" ||
    typeof payload?.from !== "string" ||
    typeof payload?.text !== "string"
  ) {
    console.warn("[vonage] inbound event ignored: unsupported payload");
    setResponseStatus(event, 200);
    return { ok: true, ignored: true };
  }

  const from = payload.from.replace(/\\D/g, "");
  const message = payload.text.trim().slice(0, 800);
  if (!from || !message) {
    console.warn("[vonage] inbound event ignored: empty sender or text");
    setResponseStatus(event, 200);
    return { ok: true, ignored: true };
  }

  const processing = (async () => {
    try {
      console.info("[vonage] generating AI reply", { messageUuid: payload.message_uuid });
      const answer = await generateGuideReply({ message, history: [] });
      console.info("[vonage] AI reply generated", {
        messageUuid: payload.message_uuid,
        ok: answer.ok,
        replyLength: answer.ok ? answer.text.length : 0,
        error: answer.ok ? undefined : answer.error,
      });

      const reply = answer.ok
        ? answer.text
        : "Извините, сейчас не удалось получить ответ от гида. Попробуйте ещё раз чуть позже.";

      await sendVonageWhatsAppText(from, reply);
      console.info("[vonage] inbound message processed", { messageUuid: payload.message_uuid });
    } catch (error) {
      console.error("[vonage] inbound processing failed", {
        messageUuid: payload.message_uuid,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  })();

  // Acknowledge Vonage immediately; finish the AI call in the function's background lifetime.
  if (process.env.VERCEL) {
    waitUntil(processing);
  } else {
    await processing;
  }

  setResponseStatus(event, 200);
  return { ok: true, accepted: true };
});
