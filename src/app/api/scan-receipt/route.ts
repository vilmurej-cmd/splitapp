import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "" });

export async function POST(request: Request) {
  try {
    const { image } = await request.json();
    if (!image) return NextResponse.json({ error: "Image required" }, { status: 400 });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      max_tokens: 1200,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a receipt scanner. Analyze this receipt image and extract every line item precisely. Account for quantities. Be accurate with prices — look carefully at decimal points and dollar signs.

Return JSON:
{
  "restaurant_name": "string or null",
  "date": "string or null",
  "items": [{ "name": "string", "quantity": 1, "unit_price": 12.99, "total_price": 12.99 }],
  "subtotal": number,
  "tax": number,
  "tip": 0,
  "total": number,
  "currency": "USD",
  "confidence": 0.95
}`,
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Scan this receipt and extract all line items with prices." },
            { type: "image_url", image_url: { url: image, detail: "high" } },
          ],
        },
      ],
    });

    const content = completion.choices[0]?.message?.content || "{}";
    let result;
    try { result = JSON.parse(content); } catch {
      result = { restaurant_name: null, date: null, items: [], subtotal: 0, tax: 0, tip: 0, total: 0, currency: "USD", confidence: 0 };
    }
    return NextResponse.json(result);
  } catch (error) {
    console.error("Scan error:", error);
    return NextResponse.json({ error: "Failed to scan receipt" }, { status: 500 });
  }
}
