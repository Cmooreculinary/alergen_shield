"use client";

import { useState } from "react";
import AllergenForm from "@/components/AllergenForm";
import ResultsCard from "@/components/ResultsCard";
import { FormInput, AllergenReviewResult } from "@/types/allergen";
import { Shield, AlertCircle } from "lucide-react";

export default function Home() {
  const [result, setResult] = useState<AllergenReviewResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (input: FormInput) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "An error occurred during analysis.");
      }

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

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center gap-3">
          <div className="bg-slate-800 rounded-xl p-2">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 leading-none">Allergen Shield</h1>
            <p className="text-xs text-slate-500 leading-none mt-0.5">Culinary Risk Review Agent</p>
          </div>
          <div className="ml-auto hidden sm:block">
            <span className="text-xs text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              For chefs, caterers, schools &amp; hospitality teams
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Disclaimer Banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-amber-900 text-sm leading-relaxed">
            <strong>Allergen Shield</strong> is a culinary risk review assistant. It does not provide medical advice
            and cannot guarantee food is safe for someone with allergies. Final decisions require human review,
            label verification, and appropriate food-safety procedures.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Form Panel */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="mb-6">
              <h2 className="text-lg font-bold text-slate-900">Review a Recipe or Menu Item</h2>
              <p className="text-sm text-slate-500 mt-1">
                Fill in as much detail as possible. More information produces a more accurate risk review.
              </p>
            </div>
            <AllergenForm onSubmit={handleSubmit} isLoading={isLoading} />
          </div>

          {/* Results Panel */}
          <div id="results" className="space-y-4">
            {!result && !isLoading && !error && (
              <EmptyState />
            )}

            {isLoading && (
              <LoadingState />
            )}

            {error && (
              <ErrorState message={error} />
            )}

            {result && !isLoading && (
              <ResultsCard result={result} />
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col sm:flex-row justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="bg-slate-800 rounded-lg p-1.5">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm font-semibold text-slate-800">Allergen Shield</span>
            </div>
            <p className="text-xs text-slate-400 max-w-md leading-relaxed">
              Allergen Shield helps food-service teams slow down, verify, and communicate clearly before
              serving guests with allergy concerns. It is not a replacement for trained staff, medical advice,
              label review, or professional food-safety procedures.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 flex flex-col items-center text-center">
      <div className="bg-slate-100 rounded-2xl p-4 mb-4">
        <Shield className="w-8 h-8 text-slate-400" />
      </div>
      <h3 className="font-semibold text-slate-700 mb-1">No review yet</h3>
      <p className="text-sm text-slate-500">
        Fill in the form and click <strong>Run Allergen Review</strong> to see the structured risk report here.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-2 text-left w-full max-w-xs">
        {[
          "Declared allergens detected",
          "Hidden allergen risks",
          "Cross-contact analysis",
          "Guest-facing safe language",
          "Label verification list",
          "Kitchen action steps",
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
          <Shield className="w-8 h-8 text-slate-600" />
        </div>
        <span className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 rounded-full animate-ping" />
      </div>
      <h3 className="font-semibold text-slate-700 mb-1">Analyzing allergen risks…</h3>
      <p className="text-sm text-slate-500">
        Reviewing ingredients, prep method, and cross-contact risks.
      </p>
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
