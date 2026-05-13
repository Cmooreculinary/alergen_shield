"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AllergenForm from "@/components/AllergenForm";
import ResultsCard from "@/components/ResultsCard";
import FileUpload from "@/components/FileUpload";
import InvoiceUpload from "@/components/InvoiceUpload";
import POSConnector from "@/components/POSConnector";
import ProductLookup from "@/components/ProductLookup";
import { FormInput, AllergenReviewResult } from "@/types/allergen";
import { ParsedRecipeItem } from "@/types/contract";
import { AlertCircle, ChevronDown, ChevronUp, Cpu, Sparkles } from "lucide-react";

const EMPTY_FORM: FormInput = {
  recipeOrItemName: "",
  ingredientList: "",
  preparationMethod: "",
  servingEnvironment: "",
  knownAllergyConcern: "",
  substitutionRequest: "",
  sharedEquipmentNotes: "",
};

function HomeContent() {
  const searchParams = useSearchParams();
  const [form, setForm] = useState<FormInput>(EMPTY_FORM);
  const [result, setResult] = useState<AllergenReviewResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inputsExpanded, setInputsExpanded] = useState(false);
  const [importedItems, setImportedItems] = useState<ParsedRecipeItem[]>([]);

  // Pre-fill from URL params (e.g. launched from Contracts page)
  useEffect(() => {
    const name = searchParams.get("name");
    const ingredients = searchParams.get("ingredients");
    const prep = searchParams.get("prep");
    const serving = searchParams.get("serving");
    const source = searchParams.get("source");

    if (name) {
      setForm({
        recipeOrItemName: name,
        ingredientList: ingredients || "",
        preparationMethod: prep || "",
        servingEnvironment: serving || "",
        knownAllergyConcern: source ? `From contract: ${source}` : "",
        substitutionRequest: "",
        sharedEquipmentNotes: "",
      });
    }
  }, [searchParams]);

  const handleSubmit = async (input: FormInput) => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    setForm(input);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "An error occurred.");
      setResult(data);
      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  // When a file/invoice/POS gives us a list, show them for selection
  const handleItemsExtracted = (items: ParsedRecipeItem[]) => {
    setImportedItems(items);
    if (items.length === 1) {
      loadItem(items[0]);
    }
  };

  const loadItem = (item: ParsedRecipeItem) => {
    setForm((prev) => ({
      ...prev,
      recipeOrItemName: item.name || prev.recipeOrItemName,
      ingredientList: item.ingredients || prev.ingredientList,
      preparationMethod: item.preparationMethod || prev.preparationMethod,
      servingEnvironment: item.servingNotes || prev.servingEnvironment,
    }));
    setImportedItems([]);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <p className="text-amber-900 text-sm leading-relaxed">
          <strong>Allergen Shield</strong> is a culinary risk review assistant. It does not provide medical
          advice and cannot guarantee food is safe for someone with allergies. Final decisions require human
          review, label verification, and appropriate food-safety procedures.
        </p>
      </div>

      {/* Engine mode banner */}
      {!process.env.NEXT_PUBLIC_HAS_API_KEY && (
        <div className="bg-slate-100 border border-slate-300 rounded-2xl px-5 py-3 flex items-center gap-3">
          <Cpu className="w-4 h-4 text-slate-500 shrink-0" />
          <p className="text-slate-600 text-sm flex-1">
            <strong>Rule-Based Mode</strong> — Running without an Anthropic API key. Reviews use the built-in allergen engine. Add an <code className="bg-slate-200 px-1 rounded text-xs">ANTHROPIC_API_KEY</code> to <code className="bg-slate-200 px-1 rounded text-xs">.env.local</code> to unlock Claude AI analysis.
          </p>
          <span className="shrink-0 flex items-center gap-1 text-xs font-semibold text-amber-700 bg-amber-100 px-2 py-1 rounded-full border border-amber-200">
            <Cpu className="w-3 h-3" /> Free
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* Left: Form + input tools */}
        <div className="space-y-4">
          {/* Import inputs panel */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <button
              type="button"
              onClick={() => setInputsExpanded((v) => !v)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-50 transition-colors"
            >
              <div className="text-left">
                <p className="text-sm font-semibold text-slate-800">Import from File, Invoice, or POS</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Upload recipes, invoices, or connect your POS system to pre-fill the form
                </p>
              </div>
              {inputsExpanded ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {inputsExpanded && (
              <div className="px-5 pb-5 space-y-6 border-t border-slate-100 pt-5">
                <ProductLookup onProductSelected={loadItem} />
                <FileUpload onItemsExtracted={handleItemsExtracted} />
                <InvoiceUpload onItemsExtracted={handleItemsExtracted} />
                <POSConnector onMenuImported={(items, sourceName) => {
                  handleItemsExtracted(items);
                }} />
              </div>
            )}
          </div>

          {/* Multi-item picker when many items imported */}
          {importedItems.length > 1 && (
            <div className="bg-blue-50 border border-blue-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-blue-900">
                  {importedItems.length} items ready — select one to review
                </p>
                <button
                  type="button"
                  onClick={() => setImportedItems([])}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  Clear
                </button>
              </div>
              <div className="divide-y divide-blue-100 max-h-48 overflow-y-auto">
                {importedItems.map((item, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => loadItem(item)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-blue-100 text-left"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-blue-900 truncate">{item.name}</p>
                      {item.category && <p className="text-xs text-blue-600">{item.category}</p>}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Main review form */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900">Allergen Review</h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Fill in as much detail as possible for the most accurate risk review.
              </p>
            </div>
            <AllergenForm onSubmit={handleSubmit} isLoading={isLoading} externalForm={form} />
          </div>
        </div>

        {/* Right: Results */}
        <div id="results" className="space-y-4">
          {!result && !isLoading && !error && <EmptyState />}
          {isLoading && <LoadingState />}
          {error && <ErrorState message={error} />}
          {result && !isLoading && <ResultsCard result={result} />}
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="p-8 text-slate-500">Loading…</div>}>
      <HomeContent />
    </Suspense>
  );
}

function EmptyState() {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 flex flex-col items-center text-center">
      <div className="bg-slate-100 rounded-2xl p-4 mb-4">
        <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
      </div>
      <h3 className="font-semibold text-slate-700 mb-1">No review yet</h3>
      <p className="text-sm text-slate-500">
        Fill in the form and click <strong>Run Allergen Review</strong> to see the risk report here.
        Or load a sample case from the form.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-2 text-left w-full max-w-xs">
        {[
          "Declared allergens", "Hidden allergen risks",
          "Cross-contact analysis", "Guest-facing language",
          "Label verification list", "Kitchen action steps",
        ].map((item) => (
          <div key={item} className="flex items-center gap-1.5 text-xs text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-10 flex flex-col items-center text-center">
      <div className="relative mb-4">
        <div className="bg-slate-100 rounded-2xl p-4">
          <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
          </svg>
        </div>
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full animate-ping" />
      </div>
      <h3 className="font-semibold text-slate-700 mb-1">Analyzing allergen risks…</h3>
      <p className="text-sm text-slate-500">Reviewing ingredients, prep method, and cross-contact risks.</p>
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="bg-red-50 border border-red-200 rounded-2xl p-6 flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-red-800 text-sm">Analysis failed</p>
        <p className="text-red-700 text-sm mt-1">{message}</p>
        <p className="text-red-600 text-xs mt-2">
          Make sure your <code className="bg-red-100 px-1 rounded">ANTHROPIC_API_KEY</code> is set in{" "}
          <code className="bg-red-100 px-1 rounded">.env.local</code>.
        </p>
      </div>
    </div>
  );
}
