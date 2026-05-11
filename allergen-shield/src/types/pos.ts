export type POSSystem = "toast" | "square" | "clover" | "lightspeed" | "touchbistro";

export interface POSConnection {
  system: POSSystem;
  connected: boolean;
  locationId?: string;
  locationName?: string;
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: number;
  lastSyncedAt?: number;
  error?: string;
}

export interface POSMenuItem {
  id: string;
  name: string;
  description?: string;
  category?: string;
  modifiers?: string[];
  price?: number;
  posSystem: POSSystem;
  rawData?: Record<string, unknown>;
}

export interface POSMenuImport {
  system: POSSystem;
  locationName: string;
  importedAt: string;
  itemCount: number;
  items: POSMenuItem[];
}

export interface POSSystemMeta {
  id: POSSystem;
  displayName: string;
  logoColor: string;
  description: string;
  authUrl: string;
  scopes: string[];
  docsUrl: string;
  supportsWebhooks: boolean;
  webhookEvents: string[];
}

export const POS_SYSTEMS: POSSystemMeta[] = [
  {
    id: "toast",
    displayName: "Toast POS",
    logoColor: "#FF4500",
    description: "Restaurant-focused POS. Sync menus, modifiers, and 86'd items in real time.",
    authUrl: "https://www.toasttab.com/oauth/authorize",
    scopes: ["menus.read", "restaurants.read"],
    docsUrl: "https://doc.toasttab.com/doc/devguide/",
    supportsWebhooks: true,
    webhookEvents: ["menu.updated", "item.86d", "item.available"],
  },
  {
    id: "square",
    displayName: "Square",
    logoColor: "#000000",
    description: "Broad POS platform. Pull catalog items, modifiers, and ingredient notes.",
    authUrl: "https://connect.squareup.com/oauth2/authorize",
    scopes: ["ITEMS_READ", "MERCHANT_PROFILE_READ"],
    docsUrl: "https://developer.squareup.com/docs",
    supportsWebhooks: true,
    webhookEvents: ["catalog.version.updated"],
  },
  {
    id: "clover",
    displayName: "Clover",
    logoColor: "#1DA462",
    description: "Flexible POS for restaurants and retail. Import items and categories.",
    authUrl: "https://sandbox.dev.clover.com/oauth/v2/authorize",
    scopes: ["INVENTORY_R"],
    docsUrl: "https://docs.clover.com/docs",
    supportsWebhooks: true,
    webhookEvents: ["INVENTORY"],
  },
  {
    id: "lightspeed",
    displayName: "Lightspeed Restaurant",
    logoColor: "#FF6B00",
    description: "Full-service restaurant POS. Sync recipes, courses, and modifier groups.",
    authUrl: "https://cloud.lightspeedapp.com/oauth/V2/authorize",
    scopes: ["employee:inventory:read"],
    docsUrl: "https://developers.lightspeedhq.com/restaurant/introduction/",
    supportsWebhooks: true,
    webhookEvents: ["item.update", "recipe.update"],
  },
  {
    id: "touchbistro",
    displayName: "TouchBistro",
    logoColor: "#4A90E2",
    description: "iPad-based restaurant POS. Import menu items and course structure.",
    authUrl: "https://api.touchbistro.com/v2/oauth/authorize",
    scopes: ["menus:read"],
    docsUrl: "https://docs.touchbistro.com/",
    supportsWebhooks: false,
    webhookEvents: [],
  },
];
