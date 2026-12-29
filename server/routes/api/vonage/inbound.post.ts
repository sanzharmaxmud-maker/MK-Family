import { Buffer } from "node:buffer";
import { defineEventHandler, readBody, setResponseStatus } from "h3";
import { waitUntil } from "@vercel/functions";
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
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("[vonage] send failed:", response.status, detail.slice(0, 400));
    throw new Error(`Vonage send failed with HTTP ${response.status}`);
  }
}

export default defineEventHandler(async (event) => {
  let payload: VonageInbound;
  try {
    payload = await readBody<VonageInbound>(event);
  } catch {
    setResponseStatus(event, 400);
    return { ok: false, error: "Invalid JSON" };
  }

  if (
    payload.channel !== "whatsapp" ||
    payload.message_type !== "text" ||
    typeof payload.from !== "string" ||
    typeof payload.text !== "string"
  ) {
    // Acknowledge unsupported events so Vonage does not retry them.
    setResponseStatus(event, 200);
    return { ok: true, ignored: true };
  }

  const from = (payload.from.startsWith("+") ? payload.from.slice(1) : payload.from).trim();
  const message = payload.text.trim().slice(0, 800);
  if (!from || !message) {
    setResponseStatus(event, 200);
    return { ok: true, ignored: true };
  }

  const processing = (async () => {
    try {
      const answer = await generateGuideReply({ message, history: [] });
      const reply = answer.ok
        ? answer.text
        : "Не получилось подготовить ответ. Попробуйте написать немного позже.";
      await sendVonageWhatsAppText(from, reply);
    } catch (error) {
      console.error("[vonage] inbound processing failed:", error);
    }
  })();

  waitUntil(processing);
  setResponseStatus(event, 200);
  return { ok: true };
});
