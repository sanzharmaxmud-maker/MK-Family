import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send, UtensilsCrossed } from "lucide-react";
import { askGuide } from "@/lib/guide";

export const Route = createFileRoute("/")({ component: Home });

type Msg = { role: "user" | "assistant"; text: string };

const STARTERS = [
  "Хочу что-нибудь азиатское, нас двое, до 7000",
  "Нас шестеро, казахская кухня",
  "Что-нибудь до 5000, не острое",
  "Завтрак на одного",
];

function Home() {
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      text: "Сәлем! Я гид MK Family. Напишите, чего хочется: кухню, сколько вас и бюджет — подберу ресторан и блюда.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    setError("");
    setDraft("");
    const history = messages.slice(-8);
    const next = [...messages, { role: "user" as const, text: message }];
    setMessages(next);
    setBusy(true);
    try {
      const res = await askGuide({ data: { message, history } });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setMessages((prev) => [...prev, { role: "assistant", text: res.text }]);
    } catch {
      setError("Не получилось отправить. Попробуйте ещё раз.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-6 sm:px-6">
      <header className="mb-5 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-ink">
          <UtensilsCrossed className="size-5" strokeWidth={2} />
        </span>
        <div>
          <p className="font-display text-2xl leading-none tracking-tight">MK Family</p>
          <p className="mt-1 text-sm text-muted">Гид по 8 ресторанам Актобе</p>
        </div>
      </header>

      <section className="flex min-h-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-3">
          {messages.map((m, i) => (
            <article
              key={i}
              className={
                m.role === "user"
                  ? "ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-3 text-paper"
                  : "mr-auto max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-bot px-4 py-3 text-ink"
              }
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{m.text}</p>
            </article>
          ))}
          {busy && (
            <p className="mr-auto rounded-2xl border border-line bg-paper px-4 py-3 text-sm text-muted">
              Подбираю из меню…
            </p>
          )}
        </div>

        {messages.length < 3 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {STARTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="rounded-full border border-line bg-paper px-3 py-2 text-left text-sm text-ink"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </section>

      <form
        className="sticky bottom-0 mt-4 flex gap-2 bg-bg pt-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send(draft);
        }}
      >
        <label className="sr-only" htmlFor="msg">
          Сообщение
        </label>
        <input
          id="msg"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Например: донер на двоих, не острое"
          className="min-h-12 flex-1 rounded-2xl border border-line bg-paper px-4 text-base text-ink outline-none"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={busy || !draft.trim()}
          className="flex size-12 items-center justify-center rounded-2xl bg-accent text-accent-ink disabled:opacity-40"
          aria-label="Отправить"
        >
          <Send className="size-5" />
        </button>
      </form>
      {error && <p className="mt-2 text-sm text-accent">{error}</p>}
    </main>
  );
}
