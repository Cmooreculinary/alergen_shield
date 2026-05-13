import Link from "next/link";
import {
  ShieldCheck,
  ChevronRight,
  Check,
  X,
  AlertTriangle,
  Printer,
  Clock,
  Smartphone,
} from "lucide-react";

export default function HowItWorksPage() {
  return (
    <div className="bg-[#111827] min-h-screen text-white">
      {/* ── HEADER ───────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-4 text-center">
        <p className="text-[#c9a227] text-xs font-semibold uppercase tracking-widest mb-3">
          The Full Process
        </p>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4 leading-tight">
          How Allergen Shield Works
        </h1>
        <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
          Four steps that turn every allergy declaration into a verified, documented delivery — and
          a defensible audit trail for your team.
        </p>
      </section>

      {/* ── STEPS ────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-14 space-y-6">

        {/* ── STEP 1: GUEST INPUT ──────────────────────── */}
        <StepCard number={1} title="Guest Input" subtitle="Guest declares allergies — at the table, in the app, or at booking.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Phone mockup */}
            <div className="flex justify-center">
              <div className="bg-[#1a2535] rounded-3xl border border-[#2a3f5a] shadow-xl overflow-hidden w-56">
                <div className="bg-[#0d1f33] px-4 py-3 border-b border-[#2a3f5a]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#c9a227]" />
                    <span className="text-xs font-bold text-white">Guest Allergies</span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-0.5">Select all that apply</p>
                </div>
                <div className="px-4 py-3 space-y-2">
                  {["Peanut", "Shellfish", "Gluten", "Dairy", "Egg", "Soy"].map((a) => (
                    <div key={a} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-300">{a}</span>
                      </div>
                      <div className="w-4 h-4 bg-[#e8560c] rounded flex items-center justify-center">
                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="px-4 pb-4">
                  <div className="bg-[#e8560c] rounded-lg py-2 text-center text-xs font-bold text-white">
                    Confirm
                  </div>
                </div>
              </div>
            </div>

            {/* Explanation */}
            <div className="space-y-4">
              <p className="text-slate-300 leading-relaxed">
                The guest selects their allergens at any touchpoint — tableside device, host stand
                tablet, booking form, or verbal to staff. Every declared allergen is captured before
                the order is placed.
              </p>
              <div className="space-y-2">
                {[
                  "Captures The Big 9 + sulfites, mustard, celery",
                  "Works at table, app, host stand, or phone booking",
                  "Allergen profile travels with the entire order",
                  "Staff cannot skip or override the declaration step",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-sm text-slate-300">
                    <Check className="w-4 h-4 text-[#c9a227] shrink-0 mt-0.5" strokeWidth={2.5} />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </StepCard>

        <StepArrow />

        {/* ── STEP 2: MENU INTELLIGENCE ────────────────── */}
        <StepCard number={2} title="Menu Intelligence" subtitle="Every dish, ingredient, modifier, and shared surface mapped in real time.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Menu match panel */}
            <div className="space-y-2">
              {/* Safe item */}
              <div className="bg-[#0d2b1a] border border-emerald-700 rounded-xl px-4 py-3">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-emerald-300 font-bold text-sm">GRILLED SALMON</p>
                  <div className="w-6 h-6 bg-emerald-600 rounded-full flex items-center justify-center">
                    <Check className="w-4 h-4 text-white" strokeWidth={3} />
                  </div>
                </div>
                <p className="text-emerald-500 text-xs">Salmon, olive oil, lemon, garlic, salt, herbs</p>
                <p className="text-emerald-400 text-xs font-bold mt-1">CLEAR — no declared allergens</p>
              </div>
              {/* Flagged items */}
              {[
                { name: "CREAMY PASTA", ingredients: "Wheat, dairy, parmesan, garlic" },
                { name: "BUFFALO WINGS", ingredients: "Chicken, butter, hot sauce" },
              ].map((item) => (
                <div key={item.name} className="bg-[#2d1010] border border-red-800 rounded-xl px-4 py-3 opacity-75">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-red-300 font-bold text-sm line-through">{item.name}</p>
                    <div className="w-6 h-6 bg-red-700 rounded-full flex items-center justify-center">
                      <X className="w-4 h-4 text-white" strokeWidth={3} />
                    </div>
                  </div>
                  <p className="text-red-400 text-xs">{item.ingredients}</p>
                </div>
              ))}
            </div>

            {/* Allergen surface map */}
            <div className="space-y-3">
              {/* Grid */}
              <div className="bg-[#1a2535] rounded-xl border border-[#2a3f5a] overflow-hidden">
                <div className="bg-[#0d1f33] px-3 py-2 border-b border-[#2a3f5a]">
                  <p className="text-[10px] font-bold text-slate-300 uppercase tracking-wider">
                    Allergen &amp; Surface Map
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-[9px]">
                    <thead>
                      <tr className="border-b border-[#2a3f5a]">
                        <th className="text-left px-3 py-2 text-slate-400 font-semibold"></th>
                        {["PEANUT", "SHELL", "GLUTEN", "DAIRY", "EGG", "SOY"].map((h) => (
                          <th key={h} className="px-1 py-2 text-slate-400 font-semibold text-center">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { name: "GRILLED SALMON", safe: [true, true, true, true, true, true] },
                        { name: "CREAMY PASTA", safe: [false, false, false, false, false, false] },
                        { name: "BUFFALO WINGS", safe: [false, false, false, false, false, false] },
                      ].map((row) => (
                        <tr key={row.name} className="border-b border-[#2a3f5a] last:border-0">
                          <td className="px-3 py-2 text-slate-300 font-medium whitespace-nowrap">
                            {row.name}
                          </td>
                          {row.safe.map((s, i) => (
                            <td key={i} className="px-1 py-2 text-center">
                              {s ? (
                                <Check className="w-3 h-3 text-emerald-500 mx-auto" strokeWidth={3} />
                              ) : (
                                <X className="w-3 h-3 text-red-500 mx-auto" strokeWidth={3} />
                              )}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Shared surface risks */}
              <div className="bg-[#2a1a0a] border border-[#5a3310] rounded-xl px-3 py-3">
                <p className="text-[#e8560c] text-[10px] font-bold uppercase tracking-wider mb-2 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  Shared Surface Risks
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { surface: "Shared Fryer", risks: "Cross-contact: Gluten, Shellfish" },
                    { surface: "Prep Board", risks: "Cross-contact: Peanut, Soy" },
                  ].map((s) => (
                    <div key={s.surface} className="bg-[#1a1005] rounded-lg p-2">
                      <div className="flex items-center gap-1 mb-1">
                        <AlertTriangle className="w-3 h-3 text-[#e8560c]" />
                        <p className="text-white text-[10px] font-bold">{s.surface}</p>
                      </div>
                      <p className="text-[#e8560c] text-[9px]">{s.risks}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </StepCard>

        <StepArrow />

        {/* ── STEP 3: KITCHEN ALERT ────────────────────── */}
        <StepCard number={3} title="Kitchen Alert" subtitle="Tickets flag the allergy. Chef and expediter confirm before plating.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Printer ticket mockup */}
            <div className="flex justify-center">
              <div className="bg-white text-gray-900 rounded-2xl shadow-2xl overflow-hidden w-64 font-mono text-xs">
                {/* Printer header */}
                <div className="bg-[#1a1a1a] px-4 py-2 flex items-center gap-2">
                  <Printer className="w-4 h-4 text-slate-400" />
                  <span className="text-slate-400 text-[10px]">Kitchen Ticket Printer</span>
                </div>
                {/* Ticket paper */}
                <div className="px-4 py-4 space-y-3">
                  {/* Alert header */}
                  <div className="bg-red-600 rounded-lg px-3 py-2 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-white" />
                    <span className="text-white font-black text-sm tracking-wide">ALLERGY ALERT</span>
                  </div>
                  {/* Table / guest */}
                  <div className="flex justify-between text-[11px] font-bold text-gray-800 border-b border-gray-200 pb-2">
                    <span>TABLE 12</span>
                    <span>GUEST: ALEX</span>
                  </div>
                  {/* Allergens */}
                  <div>
                    <p className="text-[10px] text-gray-500 font-bold mb-1">ALLERGENS:</p>
                    <p className="text-red-700 font-black text-[11px] leading-snug">
                      PEANUT, SHELLFISH, GLUTEN,<br />DAIRY, EGG, SOY
                    </p>
                  </div>
                  {/* Dish */}
                  <div className="border-t border-gray-200 pt-2">
                    <p className="text-[10px] text-gray-500 font-bold mb-0.5">DISH:</p>
                    <p className="text-gray-900 font-black">GRILLED SALMON</p>
                  </div>
                  {/* Station protocols */}
                  <div className="border-t border-gray-200 pt-2">
                    <p className="text-[10px] text-gray-500 font-bold mb-2">STATION PROTOCOLS:</p>
                    {[
                      { label: "CLEAN SURFACE", note: "Sanitize station and tools" },
                      { label: "DEDICATED UTENSILS", note: "Use clean, dedicated tools" },
                      { label: "SEALED PICKUP", note: "Cover and seal for pickup" },
                    ].map((p) => (
                      <div key={p.label} className="flex items-start gap-2 mb-1.5">
                        <div className="w-4 h-4 bg-red-100 border-2 border-red-500 rounded shrink-0 mt-0.5 flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-red-600" strokeWidth={3} />
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-gray-800">{p.label}</p>
                          <p className="text-[9px] text-gray-500">{p.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Confirmations */}
                  <div className="flex gap-3 border-t border-gray-200 pt-2">
                    {["CHEF CONFIRMED", "EXPEDITER CONFIRMED"].map((c) => (
                      <div key={c} className="flex items-center gap-1">
                        <div className="w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center">
                          <Check className="w-3 h-3 text-white" strokeWidth={3} />
                        </div>
                        <span className="text-[8px] font-bold text-emerald-700">{c}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Explanation */}
            <div className="space-y-4">
              <p className="text-slate-300 leading-relaxed">
                The kitchen ticket prints (or displays) with a prominent allergy alert. Every
                declared allergen appears in bold. Station protocols are listed explicitly. Both the
                chef and the expediter must confirm before the dish is plated.
              </p>
              <div className="space-y-2">
                {[
                  "Allergy alert appears on every ticket for the table",
                  "Specific station cleaning and utensil protocols printed",
                  "Chef confirmation required before plating",
                  "Expediter confirmation required before pickup",
                  "Cannot bypass — no confirm = no service",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-sm text-slate-300">
                    <Check className="w-4 h-4 text-[#c9a227] shrink-0 mt-0.5" strokeWidth={2.5} />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </StepCard>

        <StepArrow />

        {/* ── STEP 4: VERIFIED DELIVERY ─────────────────── */}
        <StepCard number={4} title="Verified Delivery" subtitle="Every step recorded — a defensible audit trail on every allergy ticket.">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            {/* Audit trail */}
            <div className="space-y-3">
              <div className="bg-[#1a2535] border border-[#2a3f5a] rounded-2xl overflow-hidden">
                <div className="bg-[#0d1f33] px-4 py-3 border-b border-[#2a3f5a]">
                  <p className="text-[#c9a227] text-xs font-bold uppercase tracking-wider">
                    Allergy Ticket Audit Trail
                  </p>
                </div>
                <div className="px-4 py-4">
                  {/* Timeline */}
                  <div className="relative">
                    {/* Connecting line */}
                    <div className="absolute top-5 left-5 right-5 h-0.5 bg-[#2a3f5a]" />
                    <div className="grid grid-cols-4 gap-2 relative">
                      {AUDIT_STEPS.map((step, i) => (
                        <div key={i} className="flex flex-col items-center text-center">
                          <div className="w-10 h-10 rounded-full bg-emerald-600 border-2 border-emerald-400 flex items-center justify-center mb-2 relative z-10">
                            <Check className="w-5 h-5 text-white" strokeWidth={2.5} />
                          </div>
                          <p className="text-emerald-400 text-[10px] font-bold">{step.label}</p>
                          <p className="text-slate-500 text-[9px] mt-0.5">{step.time}</p>
                          <p className="text-slate-500 text-[9px]">{step.initials}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* What's recorded */}
              <div className="bg-[#0f2a1a] border border-emerald-900 rounded-xl px-4 py-3">
                <p className="text-emerald-400 text-xs font-bold mb-2">Every record includes:</p>
                <div className="grid grid-cols-2 gap-1">
                  {[
                    "Timestamp", "Staff initials",
                    "Table & guest", "Allergens declared",
                    "Dish served", "Protocols followed",
                  ].map((item) => (
                    <div key={item} className="flex items-center gap-1.5 text-[11px] text-emerald-300">
                      <Check className="w-3 h-3 shrink-0" strokeWidth={2.5} />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Explanation */}
            <div className="space-y-4">
              <p className="text-slate-300 leading-relaxed">
                Every step is time-stamped and initialed. The trail is complete: declared, alerted,
                confirmed, delivered. If a question ever arises, the record is there — who declared,
                who was alerted, who confirmed, and who delivered.
              </p>
              <div className="space-y-2">
                {[
                  "Immutable record of every allergy interaction",
                  "Time-stamped at each handoff point",
                  "Staff initials captured at every step",
                  "Exportable for compliance or incident review",
                  "Builds a culture of accountability across the team",
                ].map((item) => (
                  <div key={item} className="flex items-start gap-2 text-sm text-slate-300">
                    <Check className="w-4 h-4 text-[#c9a227] shrink-0 mt-0.5" strokeWidth={2.5} />
                    {item}
                  </div>
                ))}
              </div>

              {/* Disclaimer */}
              <div className="bg-[#1a2535] border border-[#2a3f5a] rounded-xl px-4 py-3 mt-2">
                <p className="text-slate-400 text-xs leading-relaxed">
                  <strong className="text-slate-300">Important:</strong> Allergen Shield does not
                  guarantee food safety for any individual. These steps support — and do not replace
                  — trained staff, label verification, and professional food-safety procedures.
                </p>
              </div>
            </div>
          </div>
        </StepCard>
      </section>

      {/* ── CTA ──────────────────────────────────────────── */}
      <section className="bg-[#0d2440] py-16 text-center">
        <div className="max-w-2xl mx-auto px-6">
          <h2 className="text-3xl font-extrabold text-white mb-4">
            Ready to run your first review?
          </h2>
          <p className="text-slate-400 mb-8">
            Paste a recipe, describe your prep environment, and get a structured allergen risk
            report in seconds. No login required.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/review"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#c9a227] hover:bg-[#b8920f] text-[#0d2440] font-bold rounded-xl transition-colors"
            >
              <ShieldCheck className="w-5 h-5" />
              Start a Free Review
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-7 py-3.5 border border-slate-600 hover:border-slate-400 text-slate-300 font-semibold rounded-xl transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

function StepCard({
  number,
  title,
  subtitle,
  children,
}: {
  number: number;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[#1a2535] border border-[#2a3f5a] rounded-2xl overflow-hidden">
      {/* Step header */}
      <div className="bg-[#0d1f33] px-6 py-5 border-b border-[#2a3f5a] flex items-start gap-4">
        <span className="text-[#c9a227] text-5xl font-black leading-none shrink-0">{number}</span>
        <div>
          <h2 className="text-xl font-extrabold text-white">{title}</h2>
          <p className="text-slate-400 text-sm mt-0.5">{subtitle}</p>
        </div>
      </div>
      <div className="px-6 py-6">{children}</div>
    </div>
  );
}

function StepArrow() {
  return (
    <div className="flex justify-center py-1">
      <div className="flex flex-col items-center gap-1">
        <div className="w-0.5 h-4 bg-[#e8560c]" />
        <div
          className="w-0 h-0"
          style={{
            borderLeft: "10px solid transparent",
            borderRight: "10px solid transparent",
            borderTop: "14px solid #e8560c",
          }}
        />
      </div>
    </div>
  );
}

// ── Data ────────────────────────────────────────────────────────────────────

const AUDIT_STEPS = [
  { label: "DECLARED", time: "10:32 AM", initials: "SR" },
  { label: "KITCHEN ALERT", time: "10:33 AM", initials: "KC" },
  { label: "CHEF CONFIRMED", time: "10:34 AM", initials: "JC" },
  { label: "DELIVERED", time: "10:36 AM", initials: "AB" },
];
