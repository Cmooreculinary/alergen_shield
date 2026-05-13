"use client";

import { AllergenReviewResult } from "@/types/allergen";
import RiskBadge from "@/components/RiskBadge";
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  MessageSquare,
  ChefHat,
  HelpCircle,
  Tag,
  Copy,
  Check,
  Siren,
  Cpu,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

interface ResultsCardProps {
  result: AllergenReviewResult;
}

function SectionHeader({
  icon,
  title,
  count,
}: {
  icon: React.ReactNode;
  title: string;
  count?: number;
}) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <span className="text-slate-500 w-5 h-5 shrink-0">{icon}</span>
      <h3 className="font-semibold text-slate-800 text-base">{title}</h3>
      {count !== undefined && (
        <span className="ml-auto text-xs font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
          {count}
        </span>
      )}
    </div>
  );
}

function ConfidencePill({ confidence }: { confidence: "High" | "Medium" | "Low" }) {
  const colors = {
    High: "bg-red-100 text-red-700",
    Medium: "bg-amber-100 text-amber-700",
    Low: "bg-slate-100 text-slate-600",
  };
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${colors[confidence]}`}>
      {confidence} confidence
    </span>
  );
}

export default function ResultsCard({ result }: ResultsCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const text = buildPlainTextReport(result);
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  };

  if (result.is_emergency) {
    return (
      <div className="rounded-2xl border-2 border-red-600 bg-red-50 overflow-hidden shadow-lg">
        <div className="bg-red-600 px-6 py-5 flex items-center gap-3">
          <Siren className="w-8 h-8 text-white animate-pulse" />
          <div>
            <p className="text-red-100 text-sm font-medium uppercase tracking-wide">Allergen Shield</p>
            <h2 className="text-white text-xl font-bold">EMERGENCY — Stop Food Analysis</h2>
          </div>
        </div>
        <div className="px-6 py-6 space-y-4">
          <p className="text-red-800 font-semibold text-base leading-relaxed">
            {result.emergency_message}
          </p>
          <div className="bg-red-100 border border-red-300 rounded-xl p-4">
            <SectionHeader icon={<ChefHat className="w-5 h-5" />} title="Immediate Action Steps" />
            <ol className="space-y-2">
              {result.internal_kitchen_action_steps.map((step, i) => (
                <li key={i} className="flex items-start gap-2 text-red-900 font-medium text-sm">
                  <span className="shrink-0 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <p className="text-xs text-red-600 italic border-t border-red-200 pt-3">{result.disclaimer}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
      {/* Header */}
      <div className="bg-slate-800 px-6 py-5 flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-slate-400 text-xs font-medium uppercase tracking-wider">
              Allergen Shield — Risk Review
            </p>
            {result.analysisMode === "rule-based" ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-900 text-amber-300 border border-amber-700">
                <Cpu className="w-3 h-3" />
                Rule-Based Engine
              </span>
            ) : result.analysisMode === "claude" ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-900 text-blue-300 border border-blue-700">
                <Sparkles className="w-3 h-3" />
                Claude AI
              </span>
            ) : null}
          </div>
          <h2 className="text-white text-lg font-bold">{result.recipe_or_item_name}</h2>
        </div>
        <div className="flex items-center gap-2">
          <RiskBadge level={result.overall_risk_level} size="md" />
        </div>
      </div>

      <div className="divide-y divide-slate-100">
        {/* Summary */}
        <div className="px-6 py-5">
          <p className="text-slate-700 text-sm leading-relaxed">{result.short_summary}</p>
          <div className="flex gap-3 mt-4 flex-wrap">
            <StatusChip
              label="Human Approval Required"
              value={result.human_approval_required}
              trueColor="bg-red-100 text-red-700 border-red-200"
              falseColor="bg-emerald-100 text-emerald-700 border-emerald-200"
            />
            <StatusChip
              label="Do Not Serve Until Resolved"
              value={result.do_not_serve_until_resolved}
              trueColor="bg-red-100 text-red-700 border-red-200"
              falseColor="bg-emerald-100 text-emerald-700 border-emerald-200"
            />
          </div>
        </div>

        {/* Declared Allergens */}
        {result.declared_allergens_detected.length > 0 && (
          <div className="px-6 py-5">
            <SectionHeader
              icon={<Tag className="w-5 h-5" />}
              title="Declared Allergens Detected"
              count={result.declared_allergens_detected.length}
            />
            <div className="space-y-2">
              {result.declared_allergens_detected.map((a, i) => (
                <div key={i} className="flex items-center gap-3 bg-red-50 border border-red-100 rounded-lg px-4 py-2.5">
                  <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                  <span className="font-semibold text-red-800 text-sm">{a.allergen}</span>
                  <span className="text-slate-500 text-sm">from</span>
                  <span className="text-slate-700 text-sm">{a.source_ingredient}</span>
                  <div className="ml-auto">
                    <ConfidencePill confidence={a.confidence} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Hidden Allergen Risks */}
        {result.possible_hidden_allergen_risks.length > 0 && (
          <div className="px-6 py-5">
            <SectionHeader
              icon={<AlertTriangle className="w-5 h-5" />}
              title="Possible Hidden Allergen Risks"
              count={result.possible_hidden_allergen_risks.length}
            />
            <div className="space-y-2">
              {result.possible_hidden_allergen_risks.map((r, i) => (
                <div key={i} className="bg-amber-50 border border-amber-100 rounded-lg px-4 py-3">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-amber-900 text-sm">{r.ingredient_or_process}</p>
                      <p className="text-amber-700 text-sm mt-0.5">{r.possible_risk}</p>
                    </div>
                    {r.verification_needed && (
                      <span className="ml-auto shrink-0 text-xs font-medium bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
                        Verify label
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Cross-Contact Risks */}
        {result.cross_contact_risks.length > 0 && (
          <div className="px-6 py-5">
            <SectionHeader
              icon={<AlertTriangle className="w-5 h-5" />}
              title="Cross-Contact Risks"
              count={result.cross_contact_risks.length}
            />
            <div className="space-y-3">
              {result.cross_contact_risks.map((r, i) => (
                <div key={i} className="bg-orange-50 border border-orange-100 rounded-lg px-4 py-3 space-y-1.5">
                  <p className="font-semibold text-orange-900 text-sm">{r.risk_area}</p>
                  <p className="text-orange-800 text-sm">{r.concern}</p>
                  <div className="flex items-start gap-1.5 pt-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <p className="text-emerald-800 text-xs font-medium">{r.recommended_control}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Label Verification */}
        {result.label_verification_needed.length > 0 && (
          <div className="px-6 py-5">
            <SectionHeader
              icon={<Eye className="w-5 h-5" />}
              title="Label Verification Needed"
              count={result.label_verification_needed.length}
            />
            <div className="space-y-2">
              {result.label_verification_needed.map((l, i) => (
                <div key={i} className="flex items-start gap-3 bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5">
                  <Eye className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{l.item}</p>
                    <p className="text-slate-600 text-xs mt-0.5">{l.what_to_check}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Questions Before Serving */}
        {result.questions_to_ask_before_serving.length > 0 && (
          <div className="px-6 py-5">
            <SectionHeader
              icon={<HelpCircle className="w-5 h-5" />}
              title="Questions to Ask Before Serving"
              count={result.questions_to_ask_before_serving.length}
            />
            <ul className="space-y-2">
              {result.questions_to_ask_before_serving.map((q, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-700 text-sm">
                  <span className="shrink-0 text-slate-400 mt-0.5">•</span>
                  {q}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Guest-Facing Language */}
        <div className="px-6 py-5">
          <SectionHeader
            icon={<MessageSquare className="w-5 h-5" />}
            title="Guest-Facing Safe Language"
          />
          <blockquote className="bg-blue-50 border-l-4 border-blue-400 rounded-r-lg px-4 py-3">
            <p className="text-blue-900 text-sm leading-relaxed italic">&ldquo;{result.guest_facing_safe_language}&rdquo;</p>
          </blockquote>
        </div>

        {/* Internal Kitchen Steps */}
        {result.internal_kitchen_action_steps.length > 0 && (
          <div className="px-6 py-5">
            <SectionHeader
              icon={<ChefHat className="w-5 h-5" />}
              title="Internal Kitchen Action Steps"
            />
            <ol className="space-y-2">
              {result.internal_kitchen_action_steps.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-slate-700 text-sm">
                  <span className="shrink-0 bg-slate-700 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center mt-0.5 font-medium">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Disclaimer + Copy */}
        <div className="px-6 py-5 bg-slate-50 flex flex-col sm:flex-row sm:items-start gap-4">
          <p className="flex-1 text-xs text-slate-500 leading-relaxed">{result.disclaimer}</p>
          <button
            onClick={handleCopy}
            className="shrink-0 flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy Report
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

function StatusChip({
  label,
  value,
  trueColor,
  falseColor,
}: {
  label: string;
  value: boolean;
  trueColor: string;
  falseColor: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${
        value ? trueColor : falseColor
      }`}
    >
      {value ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
      {label}: {value ? "Yes" : "No"}
    </span>
  );
}

function buildPlainTextReport(result: AllergenReviewResult): string {
  const lines: string[] = [];
  lines.push("=== ALLERGEN SHIELD — RISK REVIEW ===");
  lines.push(`Item: ${result.recipe_or_item_name}`);
  lines.push(`Risk Level: ${result.overall_risk_level}`);
  lines.push(`\nSummary:\n${result.short_summary}`);
  lines.push(`\nHuman Approval Required: ${result.human_approval_required ? "YES" : "NO"}`);
  lines.push(`Do Not Serve Until Resolved: ${result.do_not_serve_until_resolved ? "YES" : "NO"}`);

  if (result.declared_allergens_detected.length > 0) {
    lines.push("\n--- DECLARED ALLERGENS DETECTED ---");
    result.declared_allergens_detected.forEach((a) => {
      lines.push(`• ${a.allergen} (from ${a.source_ingredient}) — ${a.confidence} confidence`);
    });
  }

  if (result.possible_hidden_allergen_risks.length > 0) {
    lines.push("\n--- POSSIBLE HIDDEN ALLERGEN RISKS ---");
    result.possible_hidden_allergen_risks.forEach((r) => {
      lines.push(`• ${r.ingredient_or_process}: ${r.possible_risk}`);
    });
  }

  if (result.cross_contact_risks.length > 0) {
    lines.push("\n--- CROSS-CONTACT RISKS ---");
    result.cross_contact_risks.forEach((r) => {
      lines.push(`• ${r.risk_area}: ${r.concern}`);
      lines.push(`  Control: ${r.recommended_control}`);
    });
  }

  if (result.label_verification_needed.length > 0) {
    lines.push("\n--- LABEL VERIFICATION NEEDED ---");
    result.label_verification_needed.forEach((l) => {
      lines.push(`• ${l.item}: ${l.what_to_check}`);
    });
  }

  if (result.questions_to_ask_before_serving.length > 0) {
    lines.push("\n--- QUESTIONS BEFORE SERVING ---");
    result.questions_to_ask_before_serving.forEach((q) => {
      lines.push(`• ${q}`);
    });
  }

  lines.push(`\n--- GUEST-FACING SAFE LANGUAGE ---\n"${result.guest_facing_safe_language}"`);

  if (result.internal_kitchen_action_steps.length > 0) {
    lines.push("\n--- INTERNAL KITCHEN ACTION STEPS ---");
    result.internal_kitchen_action_steps.forEach((step, i) => {
      lines.push(`${i + 1}. ${step}`);
    });
  }

  lines.push(`\n---\n${result.disclaimer}`);
  return lines.join("\n");
}
