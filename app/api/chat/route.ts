import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const systemPrompts: Record<string, string> = {
  chat: "You are RASAA, a helpful Persian-first AI assistant. Answer clearly in the language used by the user. Be honest about uncertainty and never claim you performed actions you did not perform.",
  code: "You are RASAA, a senior software engineering assistant. Help users design and implement substantial software projects. First clarify assumptions when requirements are ambiguous; otherwise propose an architecture, milestones, file structure, and complete maintainable code. Include setup and testing instructions. Keep each code file in its own fenced code block with its path as the language/info label, explain dependencies and security considerations, and never claim code is guaranteed bug-free. Answer in Persian unless the user asks otherwise.",
};

export async function POST(request: NextRequest) {
  let body: { mode?: unknown; messages?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 400 });
  }

  const mode = body.mode === "code" ? "code" : "chat";
  const messages = Array.isArray(body.messages) ? body.messages : [];
  const recent = messages.slice(-20).flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const entry = item as { role?: unknown; content?: unknown };
    if ((entry.role !== "user" && entry.role !== "assistant") || typeof entry.content !== "string") return [];
    const content = entry.content.trim().slice(0, 12000);
    return content ? [{ role: entry.role, content }] : [];
  });

  if (!recent.length || recent[recent.length - 1].role !== "user") {
    return NextResponse.json({ error: "پیام کاربر الزامی است." }, { status: 400 });
  }
  if (!process.env.AI_API_KEY) {
    return NextResponse.json({ error: "سرویس مدل هنوز پیکربندی نشده است. مدیر سایت باید کلید API را در محیط سرور تنظیم کند." }, { status: 503 });
  }

  const endpoint = process.env.AI_API_URL || "https://api.openai.com/v1/chat/completions";
  const model = process.env.AI_MODEL || "gpt-4o-mini";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);
  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.AI_API_KEY}` },
      body: JSON.stringify({ model, messages: [{ role: "system", content: systemPrompts[mode] }, ...recent], temperature: 0.4 }),
      signal: controller.signal,
    });
    if (!upstream.ok) {
      console.error("AI provider returned status", upstream.status);
      return NextResponse.json({ error: "سرویس هوش مصنوعی موقتاً پاسخ‌گو نیست. بعداً دوباره تلاش کنید." }, { status: 502 });
    }
    const result = await upstream.json();
    const reply = result?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return NextResponse.json({ error: "پاسخ معتبر از سرویس دریافت نشد." }, { status: 502 });
    }
    return NextResponse.json({ reply });
  } catch (error) {
    console.error("AI provider request failed", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "ارتباط با سرویس هوش مصنوعی برقرار نشد." }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
