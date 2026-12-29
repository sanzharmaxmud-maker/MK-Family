import { waitUntil } from "@vercel/functions";
import { defineEventHandler, readBody, setResponseStatus } from "h3";
import { generateGuideReply } from "../../../../src/lib/guide-core.server";

type D360Message = {
  id?: string;
  from?: string;
  from_user_id?: string;
  type?: string;
  text?: { body?: string };
};

type D360Webhook = {
  entry?: Array<{
    changes?: Array<{
      value?: {
        messages?: D360Message[];
      };
    }>;
  }>;
};

async function sendD360Text(
  recipient: string,
  body: string,
  apiKey: string,
  isBsuid: boolean,
) {
  const payload = {
    messaging_product: "whatsapp",
    ...(isBsuid
      ? { recipient }
      : { recipient_type: "individual", to: recipient }),
    type: "text",
    text: { preview_url: false, body: body.slice(0, 4000) },
  };

  const response = await fetch(
    "https://waba-sandbox.360dialog.io/v1/messages",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "D360-API-KEY": apiKey,
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(12_000),
    },
  );

  const detail = await response.text().catch(() => "");
  if (!response.ok) {
    console.error("[360dialog] send failed", {
      status: response.status,
      detail: detail.slice(0, 500),
    });
    throw new Error(`360dialog send failed with HTTP ${response.status}`);
  }

  console.info("[360dialog] reply accepted", {
    status: response.status,
    response: detail.slice(0, 300),
  });
}

export default defineEventHandler(async (event) => {
  let payload: D360Webhook;
  try {
    payload = await readBody<D360Webhook>(event);
  } catch {
    console.error("[360dialog] invalid webhook JSON");
    setResponseStatus(event, 400);
    return { ok: false, error: "Invalid JSON" };
  }

  const incoming: D360Message[] = [];
  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      for (const message of change.value?.messages ?? []) {
        incoming.push(message);
      }
    }
  }

  const textMessages = incoming.filter(
    (message) =>
      message.type === "text" &&
      (typeof message.from === "string" ||
        typeof message.from_user_id === "string") &&
      typeof message.text?.body === "string",
  );

  console.info("[360dialog] webhook received", {
    messages: incoming.length,
    textMessages: textMessages.length,
  });

  // Status notifications contain no messages; acknowledge them normally.
  if (textMessages.length === 0) {
    setResponseStatus(event, 200);
    return { ok: true, accepted: true, ignored: incoming.length > 0 };
  }

  const apiKey = process.env.D360_API_KEY?.trim();
  if (!apiKey) {
    console.error("[360dialog] D360_API_KEY is not configured");
    setResponseStatus(event, 503);
    return { ok: false, error: "WhatsApp integration is not configured" };
  }

  const processing = Promise.all(
    textMessages.map(async (message) => {
      const isBsuid = typeof message.from_user_id === "string";
      const recipient = (isBsuid ? message.from_user_id : message.from)?.trim();
      const userText = message.text?.body?.trim().slice(0, 800);

      if (!recipient || !userText) return;

      try {
        console.info("[360dialog] generating guide reply", {
          messageId: message.id,
          recipientType: isBsuid ? "bsuid" : "phone",
        });

        const answer = await generateGuideReply({
          message: userText,
          history: [],
        });
        const reply = answer.ok
          ? answer.text
          : "Извините, сейчас не удалось получить ответ от гида. Попробуйте ещё раз чуть позже.";

        await sendD360Text(recipient, reply, apiKey, isBsuid);
      } catch (error) {
        console.error("[360dialog] message processing failed", {
          messageId: message.id,
          error: error instanceof Error ? error.message : String(error),
        });
      }
    }),
  );

  // Return HTTP 200 quickly; Vercel keeps the background task alive.
  if (process.env.VERCEL) {
    waitUntil(processing);
  } else {
    await processing;
  }

  setResponseStatus(event, 200);
  return { ok: true, accepted: true };
});
