import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const { person_name, amount, context } = await request.json();
  const emojis = ["🍕", "🍔", "🍝", "🥗", "🍣", "🌮", "🍜", "🥘", "🍗", "☕"];
  const emoji = emojis[Math.floor(Math.random() * emojis.length)];
  const msg = `Hey ${person_name}! Your share${context ? ` from ${context}` : ""} is $${amount.toFixed(2)}. No rush! ${emoji}`;
  return NextResponse.json({ message: msg });
}
