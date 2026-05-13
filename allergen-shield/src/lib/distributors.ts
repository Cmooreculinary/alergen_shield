/**
 * Distributor Integration Layer
 *
 * Open Food Facts: live, free, no key required.
 * Sysco / US Foods / GFS / PFG / Restaurant Depot: OAuth stubs.
 *   — Replace stub functions with real API calls after getting distributor credentials.
 *   — Add client IDs to .env.local (see .env.example).
 */

import { ProductResult, DistributorId } from "@/types/product";

// ---------------------------------------------------------------------------
// Open Food Facts  (live — no API key)
// ---------------------------------------------------------------------------

interface OFFProduct {
  id?: string;
  code?: string;
  product_name?: string;
  brands?: string;
  ingredients_text?: string;
  allergens_tags?: string[];
  image_front_url?: string;
  generic_name?: string;
}

interface OFFSearchResponse {
  products?: OFFProduct[];
  count?: number;
}

export async function searchOpenFoodFacts(query: string): Promise<ProductResult[]> {
  try {
    const params = new URLSearchParams({
      search_terms: query,
      search_simple: "1",
      action: "process",
      json: "1",
      page_size: "8",
      fields: "id,code,product_name,brands,ingredients_text,allergens_tags,image_front_url,generic_name",
    });

    const res = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?${params}`,
      { next: { revalidate: 300 } }
    );

    if (!res.ok) return [];

    const data: OFFSearchResponse = await res.json();
    const products = data.products ?? [];

    return products
      .filter((p) => p.product_name)
      .map((p) => ({
        id: p.id ?? p.code ?? Math.random().toString(36).slice(2),
        name: p.product_name ?? "Unknown Product",
        brand: p.brands,
        description: p.generic_name,
        ingredients: p.ingredients_text,
        allergens: (p.allergens_tags ?? [])
          .map((t) => t.replace(/^en:/, "").replace(/-/g, " "))
          .filter(Boolean),
        imageUrl: p.image_front_url,
        barcode: p.code,
        distributor: "open_food_facts" as DistributorId,
        distributorName: "Open Food Facts",
        confidence: "High" as const,
      }));
  } catch {
    return [];
  }
}

export async function lookupBarcodeOpenFoodFacts(barcode: string): Promise<ProductResult | null> {
  try {
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v0/product/${barcode}.json`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (data.status !== 1 || !data.product) return null;

    const p: OFFProduct = data.product;
    return {
      id: barcode,
      name: p.product_name ?? "Unknown Product",
      brand: p.brands,
      description: p.generic_name,
      ingredients: p.ingredients_text,
      allergens: (p.allergens_tags ?? [])
        .map((t: string) => t.replace(/^en:/, "").replace(/-/g, " "))
        .filter(Boolean),
      imageUrl: p.image_front_url,
      barcode,
      distributor: "open_food_facts",
      distributorName: "Open Food Facts",
      confidence: "High",
    };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Sysco  (demo — replace with real API after registration)
// ---------------------------------------------------------------------------

export async function searchSysco(query: string, accessToken?: string): Promise<ProductResult[]> {
  if (!accessToken) return [];

  // Real: GET https://api.sysco.com/v1/products/search?q={query}
  // Headers: Authorization: Bearer {accessToken}
  console.log("Sysco: search", { query, accessToken });

  // Demo stub
  return buildDemoResults(query, "sysco", "Sysco");
}

// ---------------------------------------------------------------------------
// US Foods  (demo)
// ---------------------------------------------------------------------------

export async function searchUSFoods(query: string, accessToken?: string): Promise<ProductResult[]> {
  if (!accessToken) return [];

  // Real: GET https://api.usfoods.com/v2/catalog/search?keyword={query}
  // Headers: Authorization: Bearer {accessToken}
  console.log("US Foods: search", { query, accessToken });

  return buildDemoResults(query, "usfoods", "US Foods");
}

// ---------------------------------------------------------------------------
// Gordon Food Service  (demo)
// ---------------------------------------------------------------------------

export async function searchGFS(query: string, accessToken?: string): Promise<ProductResult[]> {
  if (!accessToken) return [];

  // Real: GET https://api.gfs.com/v1/items/search?q={query}
  // Headers: Authorization: Bearer {accessToken}
  console.log("GFS: search", { query, accessToken });

  return buildDemoResults(query, "gfs", "Gordon Food Service");
}

// ---------------------------------------------------------------------------
// Performance Food Group  (demo)
// ---------------------------------------------------------------------------

export async function searchPFG(query: string, accessToken?: string): Promise<ProductResult[]> {
  if (!accessToken) return [];

  // Real: GET https://api.pfgc.com/products/search?term={query}
  // Headers: Authorization: Bearer {accessToken}
  console.log("PFG: search", { query, accessToken });

  return buildDemoResults(query, "pfg", "Performance Food Group");
}

// ---------------------------------------------------------------------------
// Restaurant Depot  (demo — no public API yet)
// ---------------------------------------------------------------------------

export async function searchRestaurantDepot(query: string): Promise<ProductResult[]> {
  // Restaurant Depot does not currently offer a public API.
  // Workaround: scrape product pages or use barcode lookup via Open Food Facts.
  console.log("Restaurant Depot: no API available, falling back to Open Food Facts");
  return searchOpenFoodFacts(query);
}

// ---------------------------------------------------------------------------
// Demo result builder
// ---------------------------------------------------------------------------

function buildDemoResults(
  query: string,
  distributorId: DistributorId,
  distributorName: string
): ProductResult[] {
  return [
    {
      id: `${distributorId}-demo-1`,
      name: `${distributorName} — ${query} (Demo)`,
      brand: distributorName,
      description: `Demo result for "${query}". Connect your ${distributorName} account to see real products.`,
      ingredients: "Demo mode — connect your distributor account to see real ingredient data.",
      allergens: [],
      distributor: distributorId,
      distributorName,
      productCode: "DEMO-001",
      confidence: "Low",
    },
  ];
}
