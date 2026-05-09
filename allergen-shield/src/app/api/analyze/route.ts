import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";
import { SYSTEM_PROMPT, buildUserMessage } from "@/lib/agentPrompt";
import { FormInput, AllergenReviewResult } from "@/types/allergen";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body: FormInput = await request.json();

    if (!body.recipeOrItemName && !body.ingredientList && !body.knownAllergyConcern) {
      return NextResponse.json(
        { error: "Please provide at least a recipe name, ingredient list, or allergy concern." },
        { status: 400 }
      );
    }

    const userMessage = buildUserMessage(body);

    const message = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: userMessage,
        },
      ],
    });

    const rawContent = message.content[0];
    if (rawContent.type !== "text") {
      throw new Error("Unexpected response type from Claude API");
    }

    let jsonText = rawContent.text.trim();
    const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
    if (jsonMatch) {
      jsonText = jsonMatch[1];
    }

    const result: AllergenReviewResult = JSON.parse(jsonText);

    return NextResponse.json(result);
  } catch (error) {
    console.error("Allergen analysis error:", error);

    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Failed to parse the allergen review response. Please try again." },
        { status: 500 }
      );
    }

    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        { error: `API error: ${error.message}` },
        { status: error.status || 500 }
      );
    }

    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
