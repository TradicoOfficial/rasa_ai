"use client";

import { FormEvent, useState } from "react";
import "./globals.css";

type Mode = "chat" | "code" | "image" | "video" | "music" | "edit";
type Message = { role: "user" | "assistant"; text: string };

const modes: { id: Mode; label: string; icon: string; description: string }[] = [
  { id: "chat", label: "چت هوشمند", icon: "✦", description: "پرسش، ایده‌پردازی و نوشتن" },
  { id: "code", label: "برنامه‌نویسی", icon: "⌨", description: "طراحی و پیاده‌سازی پروژه‌ها" },
  { id: "image", label: "تولید تصویر", icon: "◈", description: "ساخت تصویر با ابزارهای تخصصی" },
  { id: "video", label: "تولید ویدیو", icon: "▶", description: "ساخت ویدیو با سرویس‌های تخصصی" },
  { id: "music", label: "تولید آهنگ و صوت", icon: "♪", description: "ساخت موسیقی و صدا" },
  { id: "edit", label: "ویرایش رسانه", icon: "✂", description: "ویرایش عکس، ویدیو و صدا" },
];

const creatorLinks: Record<string, string> = {
  image: process.env.NEXT_PUBLIC_IMAGE_TOOL_URL || "https://firefly.adobe.com/",
  video: process.env.NEXT_PUBLIC_VIDEO_TOOL_URL || "https://runwayml.com/",
  music: process.env.NEXT_PUBLIC_MUSIC_TOOL_URL || "https://suno.com/",
  edit: process.env.NEXT_PUBLIC_EDIT_TOOL_URL || "https://www.canva.com/",
};

function MessageBody({ text }: { text: string }) {
  const chunks = text.split(/(```[\s\S]*?```)/g).filter(Boolean);
  return <div className="message-body">{chunks.map((chunk, index) => {
    if (!chunk.startsWith("```")) return <p key={index}>{chunk}</p>;
    const code = chunk.replace(/^```[\w-]*\n?/, "").replace(/\n?```$/, "");
    return <div className="code-block" key={index}><div className="code-toolbar"><span>کد</span><button type="button" onClick={() => void navigator.clipboard.writeText(code)}>کپی کد</button></div><pre><code>{code}</code></pre></div>;
  })}</div>;
}

export default function Home() {
  const [active, setActive] = useState<Mode>("chat");
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", text: "سلام! من راسا هستم. برای شروع، ایده یا مسئله‌ات را بنویس. در حالت برنامه‌نویسی می‌توانی نیازمندی‌های پروژه را مرحله‌به‌مرحله توضیح بدهی." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const currentMode = modes.find((mode) => mode.id === active)!;
  const mediaMode = ["image", "video", "music", "edit"].includes(active);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    const nextMessages: Message[] = [...messages, { role: "user", text }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: active, messages: nextMessages.map(({ role, text: content }) => ({ role, content })) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "در دریافت پاسخ مشکلی پیش آمد.");
      setMessages((old) => [...old, { role: "assistant", text: data.reply }]);
    } catch (error) {
      setMessages((old) => [...old, { role: "assistant", text: error instanceof Error ? error.message : "ارتباط با سرویس ممکن نشد." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><div className="logo">R</div><div><strong>RASAA</strong><span>استودیو هوش مصنوعی</span></div></div>
        <div className="nav-caption">ابزارها</div>
        <nav aria-label="ابزارهای راسا">
          {modes.map((mode) => <button key={mode.id} className={active === mode.id ? "mode active" : "mode"} onClick={() => setActive(mode.id)}><span>{mode.icon}</span>{mode.label}</button>)}
        </nav>
        <div className="plan"><span>دسترسی آزمایشی</span><strong>اشتراک و سهمیه هنوز فعال نیست</strong><p>برای استفاده از ابزارهای بیرونی، ممکن است حساب و پرداخت جداگانه لازم باشد.</p><button onClick={() => alert("درگاه پرداخت راسا هنوز راه‌اندازی نشده است.")}>اشتراک راسا — به‌زودی</button></div>
      </aside>

      <section className="workspace">
        <header><div><small>استودیوی راسا / {currentMode.label}</small><h1>{currentMode.label}</h1></div><div className="header-badge"><span className="status-dot" /> نمونهٔ اولیه</div></header>
        <div className="canvas">
          {mediaMode ? <section className="creator-card"><div className="creator-icon">{currentMode.icon}</div><span className="eyebrow">ابزار تخصصی</span><h2>{currentMode.label} با سرویس‌های بیرونی</h2><p>{currentMode.description}. با دکمهٔ زیر به وب‌سایت سرویس منتخب منتقل می‌شوی. ثبت‌نام، اشتراک و پرداخت آن سرویس مستقل از راسا است.</p><a className="send creator-link" href={creatorLinks[active]} target="_blank" rel="noopener noreferrer">رفتن به ابزار {currentMode.label} <span aria-hidden="true">↗</span></a><small className="disclaimer">این لینک فعلاً پیش‌فرض است و مدیر سایت می‌تواند آن را با متغیرهای محیطی تنظیم کند. راسا خرید یا اشتراک سرویس مقصد را انجام نمی‌دهد.</small></section> : <>
            <div className="messages" aria-live="polite">
              {messages.map((message, index) => <article key={index} className={message.role}><MessageBody text={message.text} />{message.role === "assistant" && <button className="copy-answer" onClick={() => void navigator.clipboard.writeText(message.text)}>کپی پاسخ</button>}</article>)}
              {loading && <article className="assistant"><p>راسا در حال آماده‌سازی پاسخ است…</p></article>}
            </div>
            <form className="composer" onSubmit={send}><textarea value={input} onChange={(event) => setInput(event.target.value)} disabled={loading} placeholder={active === "code" ? "هدف پروژه، فناوری‌ها، امکانات و محدودیت‌ها را توضیح بده…" : "پیامت را برای راسا بنویس…"} /><button className="send" disabled={loading || !input.trim()}>ارسال</button></form>
            <p className="fine-print">پاسخ‌های هوش مصنوعی ممکن است اشتباه باشند؛ کد را بررسی و در محیط امن آزمایش کنید.</p>
          </>}
        </div>
        <footer className="site-footer">راسـا — آموزشگاه برنامه‌نویسی، رباتیک و هوش مصنوعی · سازنده: محمد یونس‌پور</footer>
      </section>
    </main>
  );
}
