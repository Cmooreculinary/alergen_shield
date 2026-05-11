"use client";

import { useState } from "react";
import { Link2, Link2Off, RefreshCw, Download, ChevronDown, ChevronUp, ExternalLink } from "lucide-react";
import { POSSystemMeta, POS_SYSTEMS, POSSystem } from "@/types/pos";
import { POSMenuImport } from "@/types/pos";
import { ParsedRecipeItem } from "@/types/contract";

interface POSConnectorProps {
  onMenuImported: (items: ParsedRecipeItem[], sourceName: string) => void;
}

interface ConnectionState {
  connected: boolean;
  accessToken?: string;
  locationId?: string;
  locationName?: string;
  lastSynced?: string;
  importing?: boolean;
  error?: string;
}

const DEMO_TOKEN = "demo_token";
const DEMO_LOCATION = "demo_location_1";

export default function POSConnector({ onMenuImported }: POSConnectorProps) {
  const [connections, setConnections] = useState<Record<POSSystem, ConnectionState>>({
    toast: { connected: false },
    square: { connected: false },
    clover: { connected: false },
    lightspeed: { connected: false },
    touchbistro: { connected: false },
  });
  const [expanded, setExpanded] = useState(false);

  const connect = async (system: POSSystemMeta) => {
    // In production: call /api/pos/connect, get authUrl, redirect user for OAuth
    // For prototype: simulate a successful connection with demo credentials
    setConnections((prev) => ({
      ...prev,
      [system.id]: {
        connected: true,
        accessToken: DEMO_TOKEN,
        locationId: DEMO_LOCATION,
        locationName: `${system.displayName} Demo Location`,
        lastSynced: undefined,
        error: undefined,
      },
    }));
  };

  const disconnect = (systemId: POSSystem) => {
    setConnections((prev) => ({
      ...prev,
      [systemId]: { connected: false },
    }));
  };

  const importMenu = async (system: POSSystemMeta) => {
    const conn = connections[system.id];
    if (!conn.connected || !conn.accessToken) return;

    setConnections((prev) => ({
      ...prev,
      [system.id]: { ...prev[system.id], importing: true, error: undefined },
    }));

    try {
      const res = await fetch("/api/pos/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system: system.id,
          accessToken: conn.accessToken,
          locationId: conn.locationId,
        }),
      });
      const data: POSMenuImport = await res.json();

      if (!res.ok) throw new Error((data as unknown as { error: string }).error);

      const items: ParsedRecipeItem[] = data.items.map((item) => ({
        name: item.name,
        ingredients: item.description || "",
        preparationMethod: "",
        servingNotes: item.category || "",
        category: item.category || "",
      }));

      onMenuImported(items, `${system.displayName} — ${data.locationName}`);

      setConnections((prev) => ({
        ...prev,
        [system.id]: {
          ...prev[system.id],
          importing: false,
          lastSynced: new Date().toLocaleString(),
        },
      }));
    } catch (err) {
      setConnections((prev) => ({
        ...prev,
        [system.id]: {
          ...prev[system.id],
          importing: false,
          error: err instanceof Error ? err.message : "Import failed.",
        },
      }));
    }
  };

  const connectedCount = Object.values(connections).filter((c) => c.connected).length;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          POS Integrations
        </p>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700"
        >
          {connectedCount > 0 && (
            <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full text-xs font-medium">
              {connectedCount} connected
            </span>
          )}
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {!expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-dashed border-slate-200 rounded-xl text-sm text-slate-500 hover:bg-slate-50 hover:border-slate-300 transition-colors"
        >
          <Link2 className="w-4 h-4" />
          Connect a POS system to import your menu
        </button>
      )}

      {expanded && (
        <div className="grid grid-cols-1 gap-2">
          {POS_SYSTEMS.map((sys) => {
            const conn = connections[sys.id];
            return (
              <div
                key={sys.id}
                className={`border rounded-xl px-4 py-3 transition-colors ${
                  conn.connected ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white"
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Color dot as logo stand-in */}
                  <span
                    className="w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: sys.logoColor }}
                  >
                    {sys.displayName.charAt(0)}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800">{sys.displayName}</p>
                    {conn.connected ? (
                      <p className="text-xs text-emerald-700">
                        {conn.locationName}
                        {conn.lastSynced ? ` · Synced ${conn.lastSynced}` : ""}
                      </p>
                    ) : (
                      <p className="text-xs text-slate-400 truncate">{sys.description}</p>
                    )}
                  </div>

                  {conn.connected ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => importMenu(sys)}
                        disabled={conn.importing}
                        className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 font-medium"
                      >
                        {conn.importing ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : (
                          <Download className="w-3 h-3" />
                        )}
                        Import Menu
                      </button>
                      <button
                        type="button"
                        onClick={() => disconnect(sys.id)}
                        className="text-slate-400 hover:text-red-500"
                        title="Disconnect"
                      >
                        <Link2Off className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => connect(sys)}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 font-medium"
                    >
                      <ExternalLink className="w-3 h-3" />
                      Connect
                    </button>
                  )}
                </div>

                {conn.error && (
                  <p className="text-xs text-red-600 mt-2">{conn.error}</p>
                )}
              </div>
            );
          })}
          <p className="text-xs text-slate-400 text-center pt-1">
            Demo mode — POS connections simulate OAuth. Add client IDs to .env.local for live integration.
          </p>
        </div>
      )}
    </div>
  );
}
