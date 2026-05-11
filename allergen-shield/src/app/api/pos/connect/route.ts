import { NextRequest, NextResponse } from "next/server";
import { POS_CLIENTS } from "@/lib/posClients";
import { POSSystem } from "@/types/pos";

/**
 * Returns the OAuth authorization URL for a given POS system.
 * The UI redirects the user there; the POS returns them to /api/pos/callback.
 */
export async function POST(request: NextRequest) {
  try {
    const { system } = await request.json() as { system: POSSystem };

    if (!system || !POS_CLIENTS[system]) {
      return NextResponse.json({ error: "Unknown POS system." }, { status: 400 });
    }

    const origin = request.headers.get("origin") || "http://localhost:3000";
    const redirectUri = `${origin}/api/pos/callback`;
    const state = `${system}:${Date.now()}`;

    const client = POS_CLIENTS[system];
    const authUrl = client.getAuthUrl(redirectUri, state);

    return NextResponse.json({ authUrl, redirectUri, state });
  } catch (error) {
    console.error("POS connect error:", error);
    return NextResponse.json({ error: "Failed to initiate POS connection." }, { status: 500 });
  }
}
