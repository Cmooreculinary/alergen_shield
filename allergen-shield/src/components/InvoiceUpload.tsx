"use client";

import { useState, useRef, DragEvent } from "react";
import { FileText, Loader2, CheckCircle2, XCircle, ChevronDown, ChevronUp, Package } from "lucide-react";
import { InvoiceExtraction } from "@/types/contract";
import { ParsedRecipeItem } from "@/types/contract";

interface InvoiceUploadProps {
  onItemsExtracted: (items: ParsedRecipeItem[]) => void;
}

export default function InvoiceUpload({ onItemsExtracted }: InvoiceUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<InvoiceExtraction | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/invoice", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invoice processing failed.");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invoice processing failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const convertToRecipeItems = (): ParsedRecipeItem[] => {
    if (!result) return [];
    return result.lineItems.map((item, i) => ({
      name: item.description,
      ingredients: item.description,
      preparationMethod: "",
      servingNotes: [item.quantity, item.unit].filter(Boolean).join(" "),
      category: "Vendor Ingredient",
    }));
  };

  const confidenceColor = {
    High: "text-emerald-700 bg-emerald-100",
    Medium: "text-amber-700 bg-amber-100",
    Low: "text-red-700 bg-red-100",
  };

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
        Process a Vendor Invoice
      </p>

      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => !isLoading && inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-5 flex flex-col items-center text-center cursor-pointer transition-colors ${
          isDragging ? "border-blue-400 bg-blue-50" : "border-slate-200 hover:border-slate-400 bg-white"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.jpg,.jpeg,.png"
          className="sr-only"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        />
        {isLoading ? (
          <Loader2 className="w-7 h-7 text-blue-500 animate-spin mb-2" />
        ) : (
          <FileText className="w-7 h-7 text-slate-400 mb-2" />
        )}
        <p className="text-sm font-medium text-slate-700">
          {isLoading ? "Extracting invoice data…" : "Drop an invoice PDF or image"}
        </p>
        <p className="text-xs text-slate-400 mt-0.5">PDF, JPG, PNG — Claude will extract food line items</p>
      </div>

      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
          <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {result && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          {/* Header */}
          <div className="flex items-center gap-2 px-4 py-3 bg-slate-50 border-b border-slate-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-slate-800">
                {result.vendor || "Invoice"} — {result.lineItems.length} line items
              </p>
              {result.invoiceDate && (
                <p className="text-xs text-slate-500">Date: {result.invoiceDate}</p>
              )}
            </div>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${confidenceColor[result.confidence]}`}>
              {result.confidence} confidence
            </span>
            <button
              type="button"
              onClick={() => onItemsExtracted(convertToRecipeItems())}
              className="text-xs px-3 py-1 bg-slate-700 text-white rounded-full font-medium hover:bg-slate-800"
            >
              Use All
            </button>
            <button type="button" onClick={() => setExpanded((v) => !v)} className="text-slate-400 hover:text-slate-600">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>

          {expanded && (
            <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto">
              {result.lineItems.map((item, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-2.5">
                  <Package className="w-4 h-4 text-slate-300 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-800 truncate">{item.description}</p>
                    {(item.quantity || item.unit) && (
                      <p className="text-xs text-slate-500">
                        {[item.quantity, item.unit].filter(Boolean).join(" ")}
                        {item.notes ? ` · ${item.notes}` : ""}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
