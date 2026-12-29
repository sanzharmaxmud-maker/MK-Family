import { createServerFn } from "@tanstack/react-start";
import { generateGuideReply } from "@/lib/guide-core.server";

type Turn = { role: "user" | "assistant"; text: string };

export const askGuide = createServerFn({ method: "POST" })
  .validator((input: { message: string; history?: Turn[] }) => {
    const message = String(input?.message ?? "").trim().slice(0, 800);
    const history = Array.isArray(input?.history)
      ? input.history.slice(-8).map((turn) => ({
          role: turn.role === "assistant" ? "assistant" as const : "user" as const,
          text: String(turn.text ?? "").slice(0, 800),
        }))
      : [];
    return { message, history };
  })
  .handler(async ({ data }) => generateGuideReply(data));
