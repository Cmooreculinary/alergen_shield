import { NextRequest, NextResponse } from "next/server";
import { FormInput, AllergenReviewResult } from "@/types/allergen";
import { runRuleBasedAnalysis } from "@/lib/ruleBasedEngine";

const hasApiKey = !!process.env.ANTHROPIC_API_KEY;

export async function POST(request: NextRequest) {
  try {
    const body: FormInput = await request.json();

    if (!body.recipeOrItemName && !body.ingredientList && !body.knownAllergyConcern) {
      return NextResponse.json(
        { error: "Please provide at least a recipe name, ingredient list, or allergy concern." },
        { status: 400 }
      );
    }

    // Use Claude API if key is present, otherwise fall back to rule-based engine
    if (hasApiKey) {
      return NextResponse.json(await runClaudeAnalysis(body));
    } else {
      const result = runRuleBasedAnalysis(body);
      return NextResponse.json({ ...result, analysisMode: "rule-based" });
    }
  } catch (error) {
    console.error("Allergen analysis error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}

async function runClaudeAnalysis(body: FormInput): Promise<AllergenReviewResult> {
  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const { SYSTEM_PROMPT, buildUserMessage } = await import("@/lib/agentPrompt");

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const userMessage = buildUserMessage(body);

  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: "user", content: userMessage }],
  });

  const rawContent = message.content[0];
  if (rawContent.type !== "text") {
    throw new Error("Unexpected response type from Claude API");
  }

  let jsonText = rawContent.text.trim();
  const jsonMatch = jsonText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (jsonMatch) jsonText = jsonMatch[1];

  const result: AllergenReviewResult = JSON.parse(jsonText);
  return { ...result, analysisMode: "claude" };
}
