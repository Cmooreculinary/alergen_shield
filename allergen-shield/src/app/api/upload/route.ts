import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import Papa from "papaparse";
import { FileParseResult, ParsedRecipeItem } from "@/types/contract";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_BYTES = 20 * 1024 * 1024; // 20 MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File exceeds 20 MB limit." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const mimeType = file.type;

    // Images and PDFs → Claude vision
    if (IMAGE_TYPES.includes(mimeType) || mimeType === "application/pdf") {
      return NextResponse.json(await parseWithVision(buffer, mimeType, file.name));
    }

    // CSV
    if (mimeType === "text/csv" || file.name.endsWith(".csv")) {
      return NextResponse.json(parseCSV(buffer.toString("utf-8"), file.name));
    }

    // Excel
    if (
      mimeType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      mimeType === "application/vnd.ms-excel" ||
      file.name.endsWith(".xlsx") ||
      file.name.endsWith(".xls")
    ) {
      return NextResponse.json(parseExcel(buffer, file.name));
    }

    // Plain text / markdown
    if (mimeType === "text/plain" || file.name.endsWith(".txt") || file.name.endsWith(".md")) {
      return NextResponse.json(await parseTextWithClaude(buffer.toString("utf-8"), file.name));
    }

    // Word documents → extract text, send to Claude
    if (
      mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      file.name.endsWith(".docx")
    ) {
      const mammoth = await import("mammoth");
      const { value: text } = await mammoth.extractRawText({ buffer });
      return NextResponse.json(await parseTextWithClaude(text, file.name));
    }

    return NextResponse.json({ error: "Unsupported file type." }, { status: 400 });
  } catch (error) {
    console.error("File upload error:", error);
    return NextResponse.json({ error: "Failed to process file." }, { status: 500 });
  }
}

async function parseWithVision(
  buffer: Buffer,
  mimeType: string,
  filename: string
): Promise<FileParseResult> {
  const base64 = buffer.toString("base64");
  const mediaType = mimeType as "image/jpeg" | "image/png" | "image/gif" | "image/webp" | "application/pdf";

  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "document" in Anthropic ? ("image" as const) : ("image" as const),
            source: {
              type: "base64",
              media_type: mediaType === "application/pdf" ? "image/jpeg" : mediaType as "image/jpeg" | "image/png" | "image/gif" | "image/webp",
              data: base64,
            },
          } as Anthropic.ImageBlockParam,
          {
            type: "text",
            text: `You are extracting recipe and menu data from this file: "${filename}".

Extract all menu items, recipes, or dishes. For each item return:
- name: the dish or item name
- ingredients: comma-separated ingredient list if visible
- preparationMethod: any prep or cooking notes if visible
- servingNotes: serving size, temperature, or presentation notes if visible
- category: category/course if visible (appetizer, entree, dessert, etc.)

Return ONLY valid JSON in this exact format:
{
  "type": "recipe_list" | "single_recipe" | "menu" | "ingredient_list" | "unknown",
  "items": [
    {
      "name": "string",
      "ingredients": "string or empty",
      "preparationMethod": "string or empty",
      "servingNotes": "string or empty",
      "category": "string or empty"
    }
  ],
  "warnings": ["string - note anything unclear or partially visible"]
}`,
          },
        ],
      },
    ],
  });

  const text = response.content[0].type === "text" ? response.content[0].text : "";
  return safeParseJSON(text, filename);
}

async function parseTextWithClaude(text: string, filename: string): Promise<FileParseResult> {
  const response = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: `You are extracting recipe and menu data from a text file named "${filename}".

Content:
${text.slice(0, 12000)}

Extract all menu items, recipes, or dishes and return ONLY valid JSON:
{
  "type": "recipe_list" | "single_recipe" | "menu" | "ingredient_list" | "unknown",
  "items": [
    {
      "name": "string",
      "ingredients": "string - comma separated",
      "preparationMethod": "string",
      "servingNotes": "string",
      "category": "string"
    }
  ],
  "warnings": ["string"]
}`,
      },
    ],
  });

  const responseText = response.content[0].type === "text" ? response.content[0].text : "";
  return safeParseJSON(responseText, filename);
}

function parseCSV(csvText: string, filename: string): FileParseResult {
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });

  const items: ParsedRecipeItem[] = parsed.data.map((row) => ({
    name:
      row["name"] || row["Name"] || row["item"] || row["Item"] || row["recipe"] || row["Recipe"] || "Unnamed Item",
    ingredients:
      row["ingredients"] || row["Ingredients"] || row["ingredient_list"] || row["IngredientList"] || "",
    preparationMethod:
      row["preparation"] || row["Preparation"] || row["method"] || row["Method"] || row["prep"] || "",
    servingNotes:
      row["serving"] || row["Serving"] || row["notes"] || row["Notes"] || row["serving_notes"] || "",
    category: row["category"] || row["Category"] || row["course"] || row["Course"] || "",
  }));

  return {
    type: items.length > 1 ? "recipe_list" : "single_recipe",
    items,
    warnings: parsed.errors.length > 0 ? parsed.errors.map((e: { message: string }) => e.message) : undefined,
  };
}

function parseExcel(buffer: Buffer, filename: string): FileParseResult {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, string>>(sheet);

  if (rows.length === 0) {
    return { type: "unknown", items: [], warnings: ["Spreadsheet appears empty or unreadable."] };
  }

  const items: ParsedRecipeItem[] = rows.map((row) => ({
    name:
      String(row["name"] || row["Name"] || row["item"] || row["Item"] || row["recipe"] || row["Recipe"] || "Unnamed Item"),
    ingredients: String(row["ingredients"] || row["Ingredients"] || row["ingredient_list"] || ""),
    preparationMethod: String(row["preparation"] || row["Preparation"] || row["method"] || row["Method"] || ""),
    servingNotes: String(row["serving"] || row["Serving"] || row["notes"] || row["Notes"] || ""),
    category: String(row["category"] || row["Category"] || row["course"] || row["Course"] || ""),
  }));

  return {
    type: items.length > 1 ? "recipe_list" : "single_recipe",
    items,
  };
}

function safeParseJSON(text: string, filename: string): FileParseResult {
  try {
    const match = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, text];
    return JSON.parse(match[1] || text);
  } catch {
    return {
      type: "unknown",
      items: [],
      warnings: [`Could not parse structured data from "${filename}". Try a CSV or Excel format.`],
    };
  }
}
