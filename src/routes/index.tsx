import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowDown, ArrowUpRight, Check, MapPin, Send, Sparkles, UtensilsCrossed } from "lucide-react";
import { askGuide } from "@/lib/guide";

export const Route = createFileRoute("/")({ component: Home });
type Msg = { role: "user" | "assistant"; text: string };
const STARTERS = ["Ужин на двоих до 7000 ₸", "Хочу казахскую кухню", "Что есть неострогое?", "Завтрак и кофе"];

function Home() {
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", text: "Сәлем! Я гид MK Family. Напишите, чего хочется, сколько вас и какой бюджет — подберу ресторан и блюда из настоящего меню." }]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function send(text: string) {
    const message = text.trim();
    if (!message || busy) return;
    const history = messages.slice(-8);
    setDraft(""); setError(""); setMessages((p) => [...p, { role: "user", text: message }]); setBusy(true);
    try {
      const res = await askGuide({ data: { message, history } });
      if (res.ok) setMessages((p) => [...p, { role: "assistant", text: res.text }]);
      else setError(res.error);
    } catch { setError("Не получилось отправить сообщение. Попробуйте ещё раз."); }
    finally { setBusy(false); }
  }
  return <main className="mk-shell">
    <nav className="mk-nav">
      <a className="mk-brand" href="#"><span className="mk-logo"><UtensilsCrossed size={19}/></span><span>MK <b>FAMILY</b><small>РЕСТОРАННАЯ ГРУППА</small></span></a>
      <div className="mk-links"><a href="#guide">AI-гид</a><a href="#about">О сервисе</a></div>
      <a className="mk-nav-button" href="#guide">Подобрать блюдо <ArrowUpRight size={16}/></a>
    </nav>
    <section className="mk-hero">
      <div>
        <div className="mk-eyebrow"><i/> ВАШ ГАСТРОНОМИЧЕСКИЙ ГИД В АКТОБЕ</div>
        <h1>Вкусное решение<br/><em>за пару сообщений.</em></h1>
        <p className="mk-lead">Расскажите о настроении, компании и бюджете — AI-гид MK Family найдёт подходящие блюда в меню наших ресторанов.</p>
        <a className="mk-primary" href="#guide">Начать подбор <ArrowDown size={17}/></a>
        <div className="mk-proof"><span><Check size={15}/> Реальное меню</span><span><Check size={15}/> Подбор по бюджету</span><span><Check size={15}/> Русский и қазақша</span></div>
      </div>
      <div className="mk-art"><div className="mk-orbit orbit-a"/><div className="mk-orbit orbit-b"/><div className="mk-food"><UtensilsCrossed size={82} strokeWidth={1.1}/></div><div className="mk-sticker">GOOD<br/>FOOD<br/><b>GOOD MOOD</b></div><div className="mk-art-caption"><Sparkles size={16}/> Вкус начинается с выбора</div></div>
    </section>
    <section className="mk-stats" id="about"><div><b>8</b><span>ресторанов<br/>в одной системе</span></div><div><b>AI</b><span>умные<br/>рекомендации</span></div><div><b>₸</b><span>подбор под<br/>ваш бюджет</span></div><div className="mk-note">Быстрый подбор без долгого поиска</div></section>
    <section className="mk-guide" id="guide">
      <div className="mk-heading"><div><div className="mk-eyebrow">MK SMART GUIDE</div><h2>Давайте выберем <em>вкусное.</em></h2></div><p>Напишите обычным сообщением. Гид поймёт предпочтения и предложит варианты из меню.</p></div>
      <div className="mk-layout">
        <aside className="mk-aside"><div className="mk-aside-icon"><Sparkles size={22}/></div><h3>Ваш личный<br/>помощник по меню</h3><p>Учитывает кухню, бюджет, количество гостей и предпочтения по остроте.</p><div className="mk-aside-meta"><MapPin size={16}/> Актобе, Казахстан</div><div className="mk-aside-meta">Можно писать на русском или казахском</div><div className="mk-wa">Ту же логику помощника можно подключить к WhatsApp через 360dialog.</div></aside>
        <div className="mk-chat">
          <header className="mk-chat-head"><div className="mk-avatar"><Sparkles size={18}/></div><div><b>MK Гид</b><small><i/> Онлайн-помощник</small></div><span className="mk-ai">AI ASSISTANT</span></header>
          <div className="mk-messages" aria-live="polite">{messages.map((m,i)=><article key={i} className={m.role==="user"?"mk-msg user":"mk-msg bot"}>{m.role==="assistant"&&<b>MK ГИД</b>}<p>{m.text}</p></article>)}{busy&&<div className="mk-msg bot mk-typing"><i/><i/><i/></div>}{error&&<p className="mk-error">{error}</p>}</div>
          {messages.length<3&&<div className="mk-prompts"><b>ПОПРОБУЙТЕ СПРОСИТЬ</b>{STARTERS.map(s=><button key={s} onClick={()=>void send(s)}>{s}<ArrowUpRight size={14}/></button>)}</div>}
          <form className="mk-input" onSubmit={e=>{e.preventDefault();void send(draft)}}><label className="sr-only" htmlFor="mk-msg">Сообщение</label><input id="mk-msg" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Напишите, что хочется сегодня..." autoComplete="off"/><button disabled={busy||!draft.trim()} aria-label="Отправить"><Send size={18}/></button></form>
          <div className="mk-foot">Ответы формируются на основе меню MK Family</div>
        </div>
      </div>
    </section>
    <footer className="mk-footer"><span>MK <b>FAMILY</b></span><span>Вкусные моменты объединяют.</span><span>© MK Family</span></footer>
  </main>;
}
