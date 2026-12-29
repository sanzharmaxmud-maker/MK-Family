import { defineEventHandler, readBody, setResponseStatus } from "h3";

export default defineEventHandler(async (event) => {
  // Status events are informational for now; acknowledge them to prevent retries.
  const payload = await readBody<Record<string, unknown>>(event).catch(() => null);
  if (payload) {
    console.info("[vonage] message status:", {
      message_uuid: payload.message_uuid,
      status: payload.status,
      channel: payload.channel,
    });
  }
  setResponseStatus(event, 200);
  return { ok: true };
});
