"use client";

import { useState, useRef, useEffect } from "react";
import {
  Search, ScanBarcode, Loader2, CheckCircle2, XCircle,
  Package, ChevronDown, ChevronUp, ShieldCheck, ExternalLink,
} from "lucide-react";
import { ProductResult, DistributorId, DISTRIBUTORS } from "@/types/product";
import { ParsedRecipeItem } from "@/types/contract";

interface ProductLookupProps {
  onProductSelected: (item: ParsedRecipeItem) => void;
}

export default function ProductLookup({ onProductSelected }: ProductLookupProps) {
  const [query, setQuery] = useState("");
  const [barcode, setBarcode] = useState("");
  const [mode, setMode] = useState<"name" | "barcode">("name");
  const [results, setResults] = useState<ProductResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(true);
  const [selectedSources, setSelectedSources] = useState<DistributorId[]>(["open_food_facts"]);
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const search = async () => {
    if (mode === "name" && query.trim().length < 2) return;
    if (mode === "barcode" && barcode.trim().length < 4) return;

    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/product-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "barcode"
            ? { barcode: barcode.trim() }
            : { query: query.trim(), distributors: selectedSources }
        ),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Search failed.");
      setResults(data.results ?? []);
      if (data.results?.length === 0) setError("No products found. Try different keywords.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Search failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const useProduct = (product: ProductResult) => {
    onProductSelected({
      name: product.name + (product.brand ? ` (${product.brand})` : ""),
      ingredients: product.ingredients ?? "",
      preparationMethod: "",
      servingNotes: "",
      category: product.distributorName,
    });
  };

  const toggleSource = (id: DistributorId) => {
    setSelectedSources((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  // Barcode scanning via camera
  const startScan = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setScanning(true);
    } catch {
      setError("Camera access denied. Enter the barcode number manually instead.");
    }
  };

  const stopScan = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  };

  useEffect(() => () => { streamRef.current?.getTracks().forEach((t) => t.stop()); }, []);

  const confidenceColor: Record<ProductResult["confidence"], string> = {
    High: "text-emerald-700 bg-emerald-100",
    Medium: "text-amber-700 bg-amber-100",
    Low: "text-slate-500 bg-slate-100",
  };

  const distributorColor: Record<DistributorId, string> = {
    open_food_facts: "#e8560c",
    sysco: "#003087",
    usfoods: "#cc0000",
    gfs: "#003366",
    pfg: "#c8102e",
    restaurant_depot: "#ff6600",
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Product &amp; Ingredient Lookup
        </p>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-slate-400 hover:text-slate-600"
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {expanded && (
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          {/* Mode tabs */}
          <div className="flex border-b border-slate-200">
            {([
              { id: "name", label: "Search by Name", icon: <Search className="w-3.5 h-3.5" /> },
              { id: "barcode", label: "Scan / Enter Barcode", icon: <ScanBarcode className="w-3.5 h-3.5" /> },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMode(tab.id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-semibold transition-colors ${
                  mode === tab.id
                    ? "bg-slate-800 text-white"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-4 space-y-4">
            {/* Name search */}
            {mode === "name" && (
              <>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && search()}
                    placeholder="e.g. ranch dressing, cream of mushroom, panko bread crumbs"
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={search}
                    disabled={isLoading || query.trim().length < 2}
                    className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-800 text-white rounded-xl text-sm font-semibold hover:bg-slate-700 disabled:opacity-40"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    Search
                  </button>
                </div>

                {/* Source selector */}
                <div>
                  <p className="text-xs text-slate-400 font-medium mb-1.5">Search sources:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {DISTRIBUTORS.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleSource(d.id)}
                        title={d.apiStatus === "demo" ? `${d.displayName} — Demo mode. Connect account for real data.` : d.description}
                        className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border font-medium transition-colors ${
                          selectedSources.includes(d.id)
                            ? "text-white border-transparent"
                            : "bg-white text-slate-500 border-slate-200 hover:bg-slate-50"
                        }`}
                        style={
                          selectedSources.includes(d.id)
                            ? { backgroundColor: distributorColor[d.id], borderColor: distributorColor[d.id] }
                            : {}
                        }
                      >
                        {d.displayName}
                        {d.apiStatus === "demo" && (
                          <span className="text-[9px] opacity-75 ml-0.5">(demo)</span>
                        )}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1.5">
                    Open Food Facts searches millions of real products instantly — free, no account needed.
                    Distributor integrations require connecting your account on the{" "}
                    <a href="/pos" className="underline">POS page</a>.
                  </p>
                </div>
              </>
            )}

            {/* Barcode mode */}
            {mode === "barcode" && (
              <div className="space-y-3">
                {scanning && (
                  <div className="relative rounded-xl overflow-hidden bg-black">
                    <video ref={videoRef} className="w-full h-48 object-cover" playsInline muted />
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="border-2 border-[#c9a227] w-48 h-24 rounded-lg opacity-80" />
                    </div>
                    <button
                      type="button"
                      onClick={stopScan}
                      className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded-lg"
                    >
                      Close Camera
                    </button>
                    <p className="absolute bottom-2 left-0 right-0 text-center text-white text-xs opacity-80">
                      Point camera at barcode
                    </p>
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={barcode}
                    onChange={(e) => setBarcode(e.target.value.replace(/\D/g, ""))}
                    onKeyDown={(e) => e.key === "Enter" && search()}
                    placeholder="Enter barcode number (UPC / EAN)"
                    className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                    inputMode="numeric"
                  />
                  <button
                    type="button"
                    onClick={search}
                    disabled={isLoading || barcode.trim().length < 4}
                    className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-800 text-white rounded-xl text-sm font-semibold hover:bg-slate-700 disabled:opacity-40"
                  >
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                    Look Up
                  </button>
                </div>

                {!scanning && (
                  <button
                    type="button"
                    onClick={startScan}
                    className="w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-slate-300 rounded-xl text-sm text-slate-500 hover:bg-slate-50 hover:border-slate-400 transition-colors"
                  >
                    <ScanBarcode className="w-4 h-4" />
                    Open Camera to Scan Label
                  </button>
                )}
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* Results */}
            {results.length > 0 && (
              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto rounded-xl border border-slate-200">
                {results.map((product) => (
                  <div key={product.id} className="p-3 hover:bg-slate-50">
                    <div className="flex items-start gap-3">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover shrink-0 border border-slate-200"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                          <Package className="w-5 h-5 text-slate-400" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start gap-2 flex-wrap">
                          <p className="text-sm font-semibold text-slate-800 leading-snug flex-1 min-w-0">
                            {product.name}
                          </p>
                          <span
                            className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white shrink-0"
                            style={{ backgroundColor: distributorColor[product.distributor] }}
                          >
                            {product.distributorName}
                          </span>
                        </div>
                        {product.brand && (
                          <p className="text-xs text-slate-500 mt-0.5">{product.brand}</p>
                        )}
                        {product.allergens && product.allergens.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {product.allergens.slice(0, 6).map((a) => (
                              <span key={a} className="text-[10px] bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-medium capitalize">
                                {a}
                              </span>
                            ))}
                          </div>
                        )}
                        {product.ingredients && (
                          <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                            {product.ingredients.slice(0, 120)}{product.ingredients.length > 120 ? "…" : ""}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-2.5">
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${confidenceColor[product.confidence]}`}>
                        {product.confidence} confidence
                      </span>
                      <div className="flex gap-1.5 ml-auto">
                        <button
                          type="button"
                          onClick={() => useProduct(product)}
                          className="flex items-center gap-1.5 text-xs px-3 py-1.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 font-semibold"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Use for Review
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
