/**
 * POS Integration Clients
 *
 * Each client implements the same interface so the rest of the app
 * treats all five systems identically. OAuth tokens are stored in
 * localStorage for this prototype; a production build would use a
 * server-side token store with encryption at rest.
 *
 * To activate a real integration:
 *   1. Register your app in the POS developer portal
 *   2. Add the client ID / secret to .env.local
 *   3. Replace the DEMO_MENU_* stubs below with real API calls
 */

import { POSMenuItem, POSMenuImport, POSSystem } from "@/types/pos";

export interface POSClient {
  system: POSSystem;
  getAuthUrl(redirectUri: string, state: string): string;
  exchangeCode(code: string, redirectUri: string): Promise<POSTokenResponse>;
  fetchMenu(accessToken: string, locationId: string): Promise<POSMenuImport>;
  listLocations(accessToken: string): Promise<POSLocation[]>;
}

export interface POSTokenResponse {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
  locationId?: string;
}

export interface POSLocation {
  id: string;
  name: string;
  address?: string;
}

// ---------------------------------------------------------------------------
// Demo menu stubs — replace with real API calls after OAuth registration
// ---------------------------------------------------------------------------

function demoMenu(system: POSSystem, locationName: string): POSMenuImport {
  const items: POSMenuItem[] = [
    { id: "1", name: "Grilled Chicken Sandwich", category: "Entrees", posSystem: system, description: "Grilled chicken breast, brioche bun, lettuce, tomato, mayo" },
    { id: "2", name: "Caesar Salad", category: "Salads", posSystem: system, description: "Romaine, parmesan, croutons, caesar dressing" },
    { id: "3", name: "Mac and Cheese", category: "Sides", posSystem: system, description: "Elbow pasta, cheddar sauce, bread crumb topping" },
    { id: "4", name: "Chocolate Lava Cake", category: "Desserts", posSystem: system, description: "Dark chocolate, eggs, butter, flour, powdered sugar" },
    { id: "5", name: "French Fries", category: "Sides", posSystem: system, description: "Potato, vegetable oil, salt" },
  ];
  return {
    system,
    locationName,
    importedAt: new Date().toISOString(),
    itemCount: items.length,
    items,
  };
}

// ---------------------------------------------------------------------------
// Toast POS
// ---------------------------------------------------------------------------

export const toastClient: POSClient = {
  system: "toast",

  getAuthUrl(redirectUri, state) {
    const params = new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_TOAST_CLIENT_ID || "TOAST_CLIENT_ID",
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "menus.read restaurants.read",
      state,
    });
    return `https://www.toasttab.com/oauth/authorize?${params}`;
  },

  async exchangeCode(code, redirectUri) {
    // POST https://ws-sandbox.toasttab.com/authentication/v1/authentication/login
    // Real: exchange code for bearer token
    console.log("Toast: exchange code", { code, redirectUri });
    return { accessToken: "demo_toast_token", expiresIn: 3600 };
  },

  async fetchMenu(accessToken, locationId) {
    // Real: GET https://ws-api.toasttab.com/menus/v2/menus?restaurantGuid={locationId}
    console.log("Toast: fetch menu", { accessToken, locationId });
    return demoMenu("toast", "Toast Demo Location");
  },

  async listLocations(accessToken) {
    // Real: GET https://ws-api.toasttab.com/restaurants/v1/groups
    console.log("Toast: list locations", { accessToken });
    return [{ id: "toast-loc-1", name: "Toast Demo Location", address: "123 Main St" }];
  },
};

// ---------------------------------------------------------------------------
// Square
// ---------------------------------------------------------------------------

export const squareClient: POSClient = {
  system: "square",

  getAuthUrl(redirectUri, state) {
    const params = new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_SQUARE_APP_ID || "SQUARE_APP_ID",
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "ITEMS_READ MERCHANT_PROFILE_READ",
      state,
      session: "false",
    });
    return `https://connect.squareup.com/oauth2/authorize?${params}`;
  },

  async exchangeCode(code, redirectUri) {
    // Real: POST https://connect.squareup.com/oauth2/token
    console.log("Square: exchange code", { code, redirectUri });
    return { accessToken: "demo_square_token", expiresIn: 2592000 };
  },

  async fetchMenu(accessToken, locationId) {
    // Real: GET https://connect.squareup.com/v2/catalog/list?types=ITEM
    console.log("Square: fetch catalog", { accessToken, locationId });
    return demoMenu("square", "Square Demo Location");
  },

  async listLocations(accessToken) {
    // Real: GET https://connect.squareup.com/v2/locations
    console.log("Square: list locations", { accessToken });
    return [{ id: "sq-loc-1", name: "Square Demo Location", address: "456 Commerce Ave" }];
  },
};

// ---------------------------------------------------------------------------
// Clover
// ---------------------------------------------------------------------------

export const cloverClient: POSClient = {
  system: "clover",

  getAuthUrl(redirectUri, state) {
    const params = new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_CLOVER_APP_ID || "CLOVER_APP_ID",
      redirect_uri: redirectUri,
      state,
    });
    return `https://sandbox.dev.clover.com/oauth/v2/authorize?${params}`;
  },

  async exchangeCode(code, redirectUri) {
    // Real: POST https://sandbox.dev.clover.com/oauth/v2/token
    console.log("Clover: exchange code", { code, redirectUri });
    return { accessToken: "demo_clover_token" };
  },

  async fetchMenu(accessToken, locationId) {
    // Real: GET https://api.clover.com/v3/merchants/{mId}/items
    console.log("Clover: fetch items", { accessToken, locationId });
    return demoMenu("clover", "Clover Demo Merchant");
  },

  async listLocations(accessToken) {
    // Real: GET https://api.clover.com/v3/merchants/{mId}
    console.log("Clover: list merchants", { accessToken });
    return [{ id: "clover-mid-1", name: "Clover Demo Merchant", address: "789 Merchant Blvd" }];
  },
};

// ---------------------------------------------------------------------------
// Lightspeed Restaurant
// ---------------------------------------------------------------------------

export const lightspeedClient: POSClient = {
  system: "lightspeed",

  getAuthUrl(redirectUri, state) {
    const params = new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_LIGHTSPEED_CLIENT_ID || "LIGHTSPEED_CLIENT_ID",
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "employee:inventory:read",
      state,
    });
    return `https://cloud.lightspeedapp.com/oauth/V2/authorize?${params}`;
  },

  async exchangeCode(code, redirectUri) {
    // Real: POST https://cloud.lightspeedapp.com/oauth/V2/token
    console.log("Lightspeed: exchange code", { code, redirectUri });
    return { accessToken: "demo_lightspeed_token", refreshToken: "demo_ls_refresh", expiresIn: 3600 };
  },

  async fetchMenu(accessToken, locationId) {
    // Real: GET https://api.lightspeedapp.com/API/V3/Account/{accountID}/Item.json
    console.log("Lightspeed: fetch items", { accessToken, locationId });
    return demoMenu("lightspeed", "Lightspeed Demo Restaurant");
  },

  async listLocations(accessToken) {
    // Real: GET https://api.lightspeedapp.com/API/V3/Account/{accountID}/Shop.json
    console.log("Lightspeed: list shops", { accessToken });
    return [{ id: "ls-shop-1", name: "Lightspeed Demo Restaurant", address: "321 Speed St" }];
  },
};

// ---------------------------------------------------------------------------
// TouchBistro
// ---------------------------------------------------------------------------

export const touchbistroClient: POSClient = {
  system: "touchbistro",

  getAuthUrl(redirectUri, state) {
    const params = new URLSearchParams({
      client_id: process.env.NEXT_PUBLIC_TOUCHBISTRO_CLIENT_ID || "TOUCHBISTRO_CLIENT_ID",
      redirect_uri: redirectUri,
      response_type: "code",
      scope: "menus:read",
      state,
    });
    return `https://api.touchbistro.com/v2/oauth/authorize?${params}`;
  },

  async exchangeCode(code, redirectUri) {
    // Real: POST https://api.touchbistro.com/v2/oauth/token
    console.log("TouchBistro: exchange code", { code, redirectUri });
    return { accessToken: "demo_tb_token", expiresIn: 86400 };
  },

  async fetchMenu(accessToken, locationId) {
    // Real: GET https://api.touchbistro.com/v2/menus (with Bearer token)
    console.log("TouchBistro: fetch menus", { accessToken, locationId });
    return demoMenu("touchbistro", "TouchBistro Demo Venue");
  },

  async listLocations(accessToken) {
    // Real: GET https://api.touchbistro.com/v2/restaurants
    console.log("TouchBistro: list restaurants", { accessToken });
    return [{ id: "tb-rest-1", name: "TouchBistro Demo Venue", address: "654 Bistro Lane" }];
  },
};

// ---------------------------------------------------------------------------
// Registry
// ---------------------------------------------------------------------------

export const POS_CLIENTS: Record<POSSystem, POSClient> = {
  toast: toastClient,
  square: squareClient,
  clover: cloverClient,
  lightspeed: lightspeedClient,
  touchbistro: touchbistroClient,
};
