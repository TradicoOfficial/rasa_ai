import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const text = typeof body.text === "string" ? body.text.slice(0, 4000) : "";

  if (!text) {
    return NextResponse.json({ error: "متن درخواست الزامی است" }, { status: 400 });
  }

  return NextResponse.json({
    message: "API آماده اتصال به ارائه‌دهندهٔ مدل است",
    text,
  });
}
