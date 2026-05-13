export type DistributorId = "sysco" | "usfoods" | "gfs" | "pfg" | "restaurant_depot" | "open_food_facts";

export interface ProductResult {
  id: string;
  name: string;
  brand?: string;
  description?: string;
  ingredients?: string;
  allergens?: string[];
  imageUrl?: string;
  barcode?: string;
  distributor: DistributorId;
  distributorName: string;
  productCode?: string;
  confidence: "High" | "Medium" | "Low";
}

export interface ProductSearchResponse {
  results: ProductResult[];
  query: string;
  source: DistributorId[];
  totalFound: number;
}

export interface DistributorMeta {
  id: DistributorId;
  displayName: string;
  color: string;
  description: string;
  apiStatus: "live" | "demo" | "coming_soon";
  docsUrl?: string;
}

export const DISTRIBUTORS: DistributorMeta[] = [
  {
    id: "open_food_facts",
    displayName: "Open Food Facts",
    color: "#e8560c",
    description: "Free public database — millions of packaged food products with full ingredient and allergen data.",
    apiStatus: "live",
    docsUrl: "https://world.openfoodfacts.org/data",
  },
  {
    id: "sysco",
    displayName: "Sysco",
    color: "#003087",
    description: "Largest US food distributor. Connect your Sysco account to search your order catalog.",
    apiStatus: "demo",
    docsUrl: "https://developer.sysco.com",
  },
  {
    id: "usfoods",
    displayName: "US Foods",
    color: "#cc0000",
    description: "Second largest US distributor. Search products from your US Foods account.",
    apiStatus: "demo",
    docsUrl: "https://www.usfoods.com/our-services/business-tools/usf-api.html",
  },
  {
    id: "gfs",
    displayName: "Gordon Food Service",
    color: "#003366",
    description: "Strong in Midwest and Southeast. Connect GFS account for product search.",
    apiStatus: "demo",
    docsUrl: "https://www.gfs.com/en-us/business-solutions",
  },
  {
    id: "pfg",
    displayName: "Performance Food Group",
    color: "#c8102e",
    description: "Restaurant and hospitality focused. Search PFG product catalog.",
    apiStatus: "demo",
    docsUrl: "https://www.pfgc.com",
  },
  {
    id: "restaurant_depot",
    displayName: "Restaurant Depot",
    color: "#ff6600",
    description: "Cash-and-carry warehouse. Search by product name or UPC.",
    apiStatus: "demo",
  },
];
