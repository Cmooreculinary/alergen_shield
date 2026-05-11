import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { InvoiceExtraction } from "@/types/contract";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const ACCEPTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (!ACCEPTED_TYPES.includes(file.type) && !file.name.endsWith(".pdf")) {
      return NextResponse.json(
        { error: "Please upload a PDF, JPG, or PNG of the invoice." },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const mediaType = file.type as "image/jpeg" | "image/png" | "image/gif" | "image/webp";

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: base64,
              },
            },
            {
              type: "text",
              text: `You are extracting food and ingredient data from a catering or food-service invoice for allergen review purposes.

Extract:
1. Vendor/supplier name
2. Invoice number
3. Invoice date
4. All line items that represent food products, ingredients, or menu items

For each line item include:
- description: the full product or item description
- quantity: quantity ordered if visible
- unit: unit of measure (lbs, cases, each, etc.)
- notes: any allergen-relevant detail visible (e.g., "contains wheat", "gluten-free", brand name)

Ignore non-food line items (e.g., paper goods, cleaning supplies, delivery charges) unless they could have allergen relevance.

Return ONLY valid JSON:
{
  "vendor": "string",
  "invoiceNumber": "string",
  "invoiceDate": "string",
  "confidence": "High | Medium | Low",
  "lineItems": [
    {
      "description": "string",
      "quantity": "string",
      "unit": "string",
      "notes": "string"
    }
  ]
}`,
            },
          ],
        },
      ],
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "";

    let result: InvoiceExtraction;
    try {
      const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, text];
      result = JSON.parse(match[1] || text);
    } catch {
      return NextResponse.json(
        { error: "Could not extract structured data from invoice. Try a clearer image." },
        { status: 422 }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error("Invoice processing error:", error);
    return NextResponse.json({ error: "Failed to process invoice." }, { status: 500 });
  }
}
