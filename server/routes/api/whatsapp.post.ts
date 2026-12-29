import { defineEventHandler, getHeader, readBody, setResponseStatus } from "h3";
import { waitUntil } from "@vercel/functions";
import { generateGuideReply } from "../../../src/lib/guide-core.server";

type WhatsAppMessage = {
  id?: string;
  from?: string;
  type?: string;
  text?: { body?: string };
};

type WebhookBody = {
  entry?: Array<{
    changes?: Array<{
      value?: {
        messages?: WhatsAppMessage[];
      };
    }>;
  }>;
};

async function sendWhatsAppText(to: string, body: string, apiKey: string) {
  const response = await fetch("https://waba-v2.360dialog.io/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "D360-API-KEY": apiKey,
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: { preview_url: false, body: body.slice(0, 4000) },
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    console.error("[whatsapp] 360dialog send failed:", response.status, detail.slice(0, 500));
  }
}

export default defineEventHandler(async (event) => {
  const configuredSecret = process.env.D360_WEBHOOK_SECRET?.trim();
  if (
    configuredSecret &&
    getHeader(event, "x-webhook-secret") !== configuredSecret
  ) {
    setResponseStatus(event, 401);
    return { ok: false, error: "Unauthorized" };
  }

  const apiKey = process.env.D360_API_KEY?.trim();
  if (!apiKey) {
    console.error("[whatsapp] D360_API_KEY is not configured");
    setResponseStatus(event, 503);
    return { ok: false, error: "WhatsApp integration is not configured" };
  }

  let payload: WebhookBody;
  try {
    payload = await readBody<WebhookBody>(event);
  } catch {
    setResponseStatus(event, 400);
    return { ok: false, error: "Invalid JSON" };
  }

  const incoming: WhatsAppMessage[] = [];
  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      for (const message of change.value?.messages ?? []) {
        incoming.push(message);
      }
    }
  }

  // Ignore delivery/read status notifications and non-text messages.
  const textMessages = incoming.filter(
    (message) =>
      message.type === "text" &&
      typeof message.from === "string" &&
      typeof message.text?.body === "string",
  );

  // Acknowledge quickly; Vercel keeps this background task alive with waitUntil.
  const processing = Promise.all(
    textMessages.map(async (message) => {
      const from = message.from!;
      const text = message.text!.body!.trim().slice(0, 800);
      if (!text) return;

      try {
        const answer = await generateGuideReply({ message: text, history: [] });
        const reply = answer.ok
          ? answer.text
          : "Не получилось подготовить ответ. Попробуйте написать немного позже.";
        await sendWhatsAppText(from, reply, apiKey);
      } catch (error) {
        console.error("[whatsapp] message processing failed:", error);
      }
    }),
  );

  waitUntil(processing);
  setResponseStatus(event, 200);
  return { ok: true };
});
