import { NextRequest, NextResponse } from "next/server";
import { POS_CLIENTS } from "@/lib/posClients";
import { POSSystem } from "@/types/pos";

export async function POST(request: NextRequest) {
  try {
    const { system, accessToken, locationId } = await request.json() as {
      system: POSSystem;
      accessToken: string;
      locationId: string;
    };

    if (!system || !POS_CLIENTS[system]) {
      return NextResponse.json({ error: "Unknown POS system." }, { status: 400 });
    }

    const client = POS_CLIENTS[system];
    const menu = await client.fetchMenu(accessToken, locationId);

    return NextResponse.json(menu);
  } catch (error) {
    console.error("POS import error:", error);
    return NextResponse.json({ error: "Failed to import menu from POS." }, { status: 500 });
  }
}
