import { NextRequest, NextResponse } from "next/server";

/**
 * Unified webhook receiver for POS menu-change events.
 *
 * Each POS system posts to this endpoint when menus change.
 * In production: validate HMAC signatures per system, persist to database,
 * and trigger re-analysis of any locked contract menus that reference
 * changed items.
 *
 * Systems that support webhooks:
 *   Toast   → menu.updated, item.86d, item.available
 *   Square  → catalog.version.updated
 *   Clover  → INVENTORY
 *   Lightspeed → item.update, recipe.update
 */
export async function POST(request: NextRequest) {
  try {
    const system = request.nextUrl.searchParams.get("system") || "unknown";
    const body = await request.json();

    console.log(`[Webhook] POS=${system}`, JSON.stringify(body, null, 2));

    // TODO (production):
    // 1. Validate HMAC signature from request headers
    // 2. Parse event type and affected item IDs
    // 3. Re-fetch updated menu items from POS
    // 4. Flag any active contract menus that include the changed items
    // 5. Notify kitchen team of menu changes affecting allergen reviews

    return NextResponse.json({ received: true, system });
  } catch (error) {
    console.error("Webhook error:", error);
    return NextResponse.json({ error: "Webhook processing failed." }, { status: 500 });
  }
}
