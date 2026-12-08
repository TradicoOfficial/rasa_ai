"use client";

import { useState } from "react";
import "./globals.css";

const modes = [
  { id: "chat", label: "چت", icon: "✦" },
  { id: "code", label: "برنامه‌نویسی", icon: "⌨" },
  { id: "image", label: "تولید تصویر", icon: "◈" },
  { id: "video", label: "تولید ویدیو", icon: "▶" },
  { id: "music", label: "تولید آهنگ", icon: "♪" },
  { id: "edit", label: "ویرایشگر", icon: "✂" },
];

export default function Home() {
  const [active, setActive] = useState("chat");
  const [messages, setMessages] = useState([
    { role: "assistant", text: "سلام محمد جان. من راسا هستم؛ آماده‌ام ایدهٔ شما را به پروژهٔ واقعی تبدیل کنم." },
  ]);
  const [input, setInput] = useState("");

  function send() {
    const value = input.trim();
    if (!value) return;
    setMessages((old) => [...old, { role: "user", text: value }, { role: "assistant", text: "این نسخهٔ نمایشی رابط کاربری است. بعد از اتصال سرویس هوش مصنوعی، پاسخ دقیق و قابل اجرای پروژه‌ها در اینجا نمایش داده می‌شود." }]);
    setInput("");
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand"><div className="logo">R</div><div><strong>RASAA</strong><span>هوش مصنوعی سازنده</span></div></div>
        <nav>
          {modes.map((m) => <button key={m.id} className={active === m.id ? "mode active" : "mode"} onClick={() => setActive(m.id)}><span>{m.icon}</span>{m.label}</button>)}
        </nav>
        <div className="plan">
          <span>پلن رایگان</span><strong>۰ / ۴ تولید امروز</strong>
          <button onClick={() => alert("اتصال به درگاه پرداخت پس از دریافت اطلاعات پذیرنده بانکی فعال می‌شود")}>خرید اشتراک — ۲۰۰ هزار تومان</button>
        </div>
      </aside>

      <section className="workspace">
        <header><div><small>مسیر کاری</small><h1>{modes.find((m) => m.id === active)?.label}</h1></div><button className="profile">MY</button></header>
        <div className="canvas">
          <div className="messages">
            {messages.map((m, i) => (
              <article key={i} className={m.role}><p>{m.text}</p>{m.role === "assistant" && <button onClick={() => navigator.clipboard.writeText(m.text)}>کپی پاسخ</button>}</article>
            ))}
          </div>
          <div className="composer">
            <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="به راسا توضیح بده چه چیزی بسازیم…" />
            <button className="send" onClick={send}>ارسال</button>
          </div>
        </div>
      </section>
    </main>
  );
}
