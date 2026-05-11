import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { ContractMenuItem } from "@/types/contract";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

/**
 * Accepts a contract document (PDF or image) and extracts the menu section.
 * Returns a list of menu items suitable for locking as a contract worksheet.
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No contract file provided." }, { status: 400 });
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
              source: { type: "base64", media_type: mediaType, data: base64 },
            },
            {
              type: "text",
              text: `You are extracting the menu or food items section from a catering contract document.

Identify and extract every food item, dish, or menu item listed. For each item extract:
- name: the dish name
- ingredients: any ingredients listed (may be blank)
- preparationNotes: any cooking or prep notes
- servingNotes: serving size, temperature, portioning
- category: course or category if mentioned

Also extract:
- contractName: event or contract title if visible
- clientName: client/customer name if visible
- eventDate: event date if mentioned

Return ONLY valid JSON:
{
  "contractName": "string",
  "clientName": "string",
  "eventDate": "string",
  "items": [
    {
      "id": "generated-uuid-string",
      "name": "string",
      "ingredients": "string",
      "preparationNotes": "string",
      "servingNotes": "string",
      "category": "string"
    }
  ]
}`,
            },
          ],
        },
      ],
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "";

    try {
      const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, text];
      const result = JSON.parse(match[1] || text);

      // Ensure each item has a generated ID
      result.items = (result.items as ContractMenuItem[]).map((item, i) => ({
        ...item,
        id: item.id || `contract-item-${Date.now()}-${i}`,
      }));

      return NextResponse.json(result);
    } catch {
      return NextResponse.json(
        { error: "Could not extract menu from contract. Ensure the file is clear and legible." },
        { status: 422 }
      );
    }
  } catch (error) {
    console.error("Contract processing error:", error);
    return NextResponse.json({ error: "Failed to process contract." }, { status: 500 });
  }
}
