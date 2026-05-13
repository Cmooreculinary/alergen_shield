import { NextRequest, NextResponse } from "next/server";
import {
  searchOpenFoodFacts,
  lookupBarcodeOpenFoodFacts,
  searchSysco,
  searchUSFoods,
  searchGFS,
  searchPFG,
  searchRestaurantDepot,
} from "@/lib/distributors";
import { ProductResult, DistributorId } from "@/types/product";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      query?: string;
      barcode?: string;
      distributors?: DistributorId[];
      tokens?: Record<string, string>;
    };

    const { query, barcode, distributors, tokens = {} } = body;

    // Barcode lookup — fastest path
    if (barcode) {
      const result = await lookupBarcodeOpenFoodFacts(barcode.trim());
      if (result) {
        return NextResponse.json({ results: [result], query: barcode, totalFound: 1 });
      }
      return NextResponse.json({ results: [], query: barcode, totalFound: 0 });
    }

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ error: "Please enter at least 2 characters to search." }, { status: 400 });
    }

    const q = query.trim();
    const sources: DistributorId[] = distributors?.length
      ? distributors
      : ["open_food_facts"];

    // Fan out searches in parallel
    const searches: Promise<ProductResult[]>[] = sources.map((src) => {
      switch (src) {
        case "open_food_facts": return searchOpenFoodFacts(q);
        case "sysco":           return searchSysco(q, tokens.sysco);
        case "usfoods":         return searchUSFoods(q, tokens.usfoods);
        case "gfs":             return searchGFS(q, tokens.gfs);
        case "pfg":             return searchPFG(q, tokens.pfg);
        case "restaurant_depot": return searchRestaurantDepot(q);
        default:                return Promise.resolve([]);
      }
    });

    const settled = await Promise.allSettled(searches);
    const results: ProductResult[] = settled
      .filter((r): r is PromiseFulfilledResult<ProductResult[]> => r.status === "fulfilled")
      .flatMap((r) => r.value)
      .slice(0, 20);

    return NextResponse.json({ results, query: q, totalFound: results.length });
  } catch (error) {
    console.error("Product lookup error:", error);
    return NextResponse.json({ error: "Product search failed." }, { status: 500 });
  }
}
