"use client";

import { useState } from "react";
import { Link2, Info, ExternalLink, RefreshCw, Download, CheckCircle2 } from "lucide-react";
import { POS_SYSTEMS, POSSystem, POSSystemMeta } from "@/types/pos";
import { POSMenuImport } from "@/types/pos";
import { ParsedRecipeItem } from "@/types/contract";
import { addContract, generateContractId } from "@/lib/contractManager";
import { ContractMenu } from "@/types/contract";
import { useRouter } from "next/navigation";

interface ConnectionState {
  connected: boolean;
  accessToken?: string;
  locationId?: string;
  locationName?: string;
  lastSynced?: string;
  importing?: boolean;
  lastImport?: POSMenuImport;
  error?: string;
}

export default function POSPage() {
  const router = useRouter();
  const [connections, setConnections] = useState<Record<POSSystem, ConnectionState>>({
    toast: { connected: false },
    square: { connected: false },
    clover: { connected: false },
    lightspeed: { connected: false },
    touchbistro: { connected: false },
  });
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const connect = (sys: POSSystemMeta) => {
    setConnections((prev) => ({
      ...prev,
      [sys.id]: {
        connected: true,
        accessToken: "demo_token",
        locationId: "demo_loc_1",
        locationName: `${sys.displayName} — Demo Location`,
        error: undefined,
      },
    }));
  };

  const disconnect = (id: POSSystem) => {
    setConnections((prev) => ({ ...prev, [id]: { connected: false } }));
  };

  const importMenu = async (sys: POSSystemMeta) => {
    const conn = connections[sys.id];
    if (!conn.connected) return;

    setConnections((prev) => ({ ...prev, [sys.id]: { ...prev[sys.id], importing: true, error: undefined } }));

    try {
      const res = await fetch("/api/pos/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ system: sys.id, accessToken: conn.accessToken, locationId: conn.locationId }),
      });
      const data: POSMenuImport = await res.json();
      if (!res.ok) throw new Error((data as unknown as { error: string }).error);

      setConnections((prev) => ({
        ...prev,
        [sys.id]: { ...prev[sys.id], importing: false, lastSynced: new Date().toLocaleString(), lastImport: data },
      }));
    } catch (err) {
      setConnections((prev) => ({
        ...prev,
        [sys.id]: { ...prev[sys.id], importing: false, error: err instanceof Error ? err.message : "Import failed." },
      }));
    }
  };

  const lockAsContract = (sys: POSSystemMeta) => {
    const conn = connections[sys.id];
    if (!conn.lastImport) return;

    const contract: ContractMenu = {
      id: generateContractId(),
      contractName: `${sys.displayName} Menu — ${new Date().toLocaleDateString()}`,
      clientName: conn.locationName || sys.displayName,
      signedAt: new Date().toISOString(),
      lockedAt: new Date().toISOString(),
      source: "pos_import",
      posSystem: sys.id,
      items: conn.lastImport.items.map((item, i) => ({
        id: item.id || `pos-item-${i}`,
        name: item.name,
        ingredients: item.description || "",
        category: item.category || "",
      })),
      status: "active",
    };

    addContract(contract);
    setSavedMessage(`Menu locked as contract: "${contract.contractName}"`);
    setTimeout(() => setSavedMessage(null), 4000);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Hero */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Link2 className="w-6 h-6" /> POS Integrations
        </h1>
        <p className="text-slate-500 mt-1 text-sm">
          Connect your POS system to import menu items directly into Allergen Shield. When a catering
          contract is signed, lock the current menu as a snapshot for allergen review.
        </p>
      </div>

      {savedMessage && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <p className="text-emerald-800 text-sm font-medium">{savedMessage}</p>
          <button
            type="button"
            onClick={() => router.push("/contracts")}
            className="ml-auto text-xs text-emerald-700 underline"
          >
            View Contracts →
          </button>
        </div>
      )}

      {/* Webhook endpoint notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl px-5 py-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-blue-900 text-sm font-semibold">Webhook Endpoint</p>
          <p className="text-blue-800 text-sm mt-0.5">
            Register <code className="bg-blue-100 px-1 rounded text-xs">POST /api/pos/webhook?system=&#123;system&#125;</code> in
            each POS developer portal to receive real-time menu change notifications. Toast, Square,
            Clover, and Lightspeed all support webhooks.
          </p>
        </div>
      </div>

      {/* POS cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {POS_SYSTEMS.map((sys) => {
          const conn = connections[sys.id];
          return (
            <div
              key={sys.id}
              className={`border rounded-2xl overflow-hidden shadow-sm ${
                conn.connected ? "border-emerald-200" : "border-slate-200 bg-white"
              }`}
            >
              {/* Card header */}
              <div
                className="px-5 py-4 flex items-center gap-3"
                style={{ backgroundColor: conn.connected ? "#f0fdf4" : "#f8fafc" }}
              >
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0"
                  style={{ backgroundColor: sys.logoColor }}
                >
                  {sys.displayName.charAt(0)}
                </span>
                <div className="flex-1">
                  <p className="font-bold text-slate-900">{sys.displayName}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {conn.connected ? conn.locationName : sys.description}
                  </p>
                </div>
                {conn.connected ? (
                  <span className="flex items-center gap-1 text-xs text-emerald-700 font-medium bg-emerald-100 px-2 py-1 rounded-full">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Connected
                  </span>
                ) : (
                  <span className="text-xs text-slate-400 bg-slate-200 px-2 py-1 rounded-full">
                    Not connected
                  </span>
                )}
              </div>

              {/* Card body */}
              <div className="px-5 py-4 space-y-3">
                {/* OAuth scopes */}
                <div className="flex flex-wrap gap-1">
                  {sys.scopes.map((scope) => (
                    <span key={scope} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono">
                      {scope}
                    </span>
                  ))}
                  {sys.supportsWebhooks && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                      Webhooks
                    </span>
                  )}
                </div>

                {/* Last sync */}
                {conn.lastSynced && (
                  <p className="text-xs text-slate-500">Last synced: {conn.lastSynced}</p>
                )}

                {/* Imported items preview */}
                {conn.lastImport && (
                  <div className="bg-white border border-slate-200 rounded-lg p-3">
                    <p className="text-xs font-semibold text-slate-700 mb-1.5">
                      {conn.lastImport.itemCount} items imported
                    </p>
                    <div className="space-y-1">
                      {conn.lastImport.items.slice(0, 3).map((item) => (
                        <p key={item.id} className="text-xs text-slate-600 truncate">• {item.name}</p>
                      ))}
                      {conn.lastImport.items.length > 3 && (
                        <p className="text-xs text-slate-400">…and {conn.lastImport.items.length - 3} more</p>
                      )}
                    </div>
                  </div>
                )}

                {conn.error && (
                  <p className="text-xs text-red-600">{conn.error}</p>
                )}

                {/* Actions */}
                <div className="flex gap-2 flex-wrap">
                  {conn.connected ? (
                    <>
                      <button
                        type="button"
                        onClick={() => importMenu(sys)}
                        disabled={conn.importing}
                        className="flex items-center gap-1.5 text-sm px-4 py-2 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-700 disabled:opacity-50"
                      >
                        {conn.importing ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Download className="w-3.5 h-3.5" />
                        )}
                        {conn.importing ? "Importing…" : "Import Menu"}
                      </button>
                      {conn.lastImport && (
                        <button
                          type="button"
                          onClick={() => lockAsContract(sys)}
                          className="flex items-center gap-1.5 text-sm px-4 py-2 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-700"
                        >
                          Lock as Contract
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => disconnect(sys.id)}
                        className="text-sm px-3 py-2 border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50"
                      >
                        Disconnect
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => connect(sys)}
                        className="flex items-center gap-1.5 text-sm px-4 py-2 bg-slate-800 text-white rounded-lg font-medium hover:bg-slate-700"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        Connect
                      </button>
                      <a
                        href={sys.docsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm px-3 py-2 border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Docs
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Setup instructions */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6">
        <h3 className="font-semibold text-slate-800 mb-3">Activating Live POS Connections</h3>
        <ol className="space-y-2 text-sm text-slate-600 list-decimal list-inside">
          <li>Register your app in each POS developer portal (links above).</li>
          <li>Add your client ID and secret to <code className="bg-slate-200 px-1 rounded text-xs">.env.local</code> (see <code className="bg-slate-200 px-1 rounded text-xs">.env.example</code>).</li>
          <li>The Connect button will redirect users through OAuth and return an access token.</li>
          <li>Register the webhook URL to receive real-time menu change alerts.</li>
          <li>Use <em>Lock as Contract</em> to snapshot the live menu at contract signing.</li>
        </ol>
      </div>
    </div>
  );
}
