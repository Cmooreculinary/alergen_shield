import Link from "next/link";
import {
  Search,
  AlertTriangle,
  RefreshCw,
  MessageSquare,
  UserCheck,
  ClipboardList,
  ShieldCheck,
  Users,
  FileCheck,
  TrendingUp,
  ChevronRight,
  Utensils,
  Truck,
  BookOpen,
  Building2,
  Church,
  Star,
} from "lucide-react";

export default function LandingPage() {
  return (
    <div className="bg-[#f7f3ec] min-h-screen">
      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="bg-[#0d2440] text-white">
        <div className="max-w-6xl mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left copy */}
          <div>
            {/* Badge */}
            <div className="flex items-center gap-2 mb-6">
              <span className="h-px w-8 bg-[#c9a227]" />
              <span className="text-[#c9a227] text-xs font-semibold uppercase tracking-widest">
                Risk Review. Real Safety.
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-6">
              Catch allergen risk{" "}
              <span className="text-[#c9a227]">before service.</span>
            </h1>

            <p className="text-slate-300 text-lg leading-relaxed mb-8 max-w-lg">
              A smarter allergen risk review tool for chefs, kitchens, caterers, and food-service
              teams. Allergen Shield helps identify declared allergens, hidden ingredient risks,
              cross-contact concerns, supplier changes, and the responses staff should give guests.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/review"
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#c9a227] hover:bg-[#b8920f] text-[#0d2440] font-bold rounded-xl transition-colors text-sm"
              >
                <ShieldCheck className="w-4 h-4" />
                Start a Free Review
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-2 px-7 py-3.5 border border-slate-500 hover:border-[#c9a227] hover:text-[#c9a227] text-slate-300 font-semibold rounded-xl transition-colors text-sm"
              >
                How It Works
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            {/* Social proof */}
            <div className="mt-10 flex items-center gap-3">
              <div className="flex -space-x-2">
                {["Chef", "Mgr", "Dir", "EC"].map((label) => (
                  <div
                    key={label}
                    className="w-8 h-8 rounded-full bg-[#1a3a5c] border-2 border-[#0d2440] flex items-center justify-center text-[9px] text-slate-400 font-bold"
                  >
                    {label}
                  </div>
                ))}
              </div>
              <p className="text-slate-400 text-sm">
                Used by chefs, caterers, schools &amp; hospitality teams
              </p>
            </div>
          </div>

          {/* Right: dashboard mockup */}
          <div className="relative">
            <DashboardMockup />
          </div>
        </div>
      </section>

      {/* ── TAGLINE BAND ─────────────────────────────────── */}
      <section className="bg-[#0a1c30] text-white py-5">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-400 font-medium">
            {["Every Guest.", "Every Time.", "Every Kitchen."].map((t) => (
              <span key={t} className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#c9a227]" />
                {t}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── SIX FEATURES ─────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-[#0d2440] mb-3">
            Everything your team needs to serve with confidence
          </h2>
          <p className="text-slate-600 max-w-xl mx-auto">
            Allergen Shield walks every allergen concern through a complete review — from ingredient
            to guest, from prep to plate.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURES.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS TEASER ──────────────────────────── */}
      <section className="bg-[#0d2440] py-16">
        <div className="max-w-6xl mx-auto px-6 flex flex-col lg:flex-row items-center gap-10">
          <div className="flex-1 text-white">
            <p className="text-[#c9a227] text-xs font-semibold uppercase tracking-widest mb-3">
              The 4-Step Process
            </p>
            <h2 className="text-3xl font-extrabold mb-4 leading-tight">
              Guest declares. Menu maps. Kitchen alerts. Delivery verified.
            </h2>
            <p className="text-slate-300 mb-6 leading-relaxed">
              Every allergen concern is captured at the table, cross-referenced against every
              ingredient and shared surface, flagged on the kitchen ticket, and recorded in a
              defensible audit trail.
            </p>
            <Link
              href="/how-it-works"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#c9a227] hover:bg-[#b8920f] text-[#0d2440] font-bold rounded-xl text-sm transition-colors"
            >
              See How It Works
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-3">
            {HOW_STEPS_TEASER.map((step, i) => (
              <div
                key={i}
                className="bg-[#1a3a5c] rounded-2xl p-5 border border-[#1e4a70]"
              >
                <span className="text-[#c9a227] text-2xl font-black">{i + 1}</span>
                <p className="text-white font-semibold text-sm mt-2">{step.title}</p>
                <p className="text-slate-400 text-xs mt-1 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4 BENEFITS ───────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-[#0d2440] mb-3">
            Built for the real pressures of food service
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BENEFITS.map((b) => (
            <BenefitCard key={b.title} {...b} />
          ))}
        </div>
      </section>

      {/* ── CTA BAND ─────────────────────────────────────── */}
      <section className="bg-[#c9a227] py-14">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-extrabold text-[#0d2440] mb-3">
            Ready to review your first item?
          </h2>
          <p className="text-[#5a3e00] mb-8 text-base">
            No login. No payment. Paste your recipe and get a structured allergen risk report in
            seconds.
          </p>
          <Link
            href="/review"
            className="inline-flex items-center gap-2 px-8 py-4 bg-[#0d2440] hover:bg-[#0a1c30] text-white font-bold rounded-xl text-base transition-colors"
          >
            <ShieldCheck className="w-5 h-5" />
            Start a Free Review
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* ── MARKETS FOOTER ───────────────────────────────── */}
      <section className="bg-[#0d2440] text-white py-10">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-wrap justify-center gap-x-10 gap-y-4 text-sm text-slate-400">
            {MARKETS.map((m) => (
              <span key={m.label} className="flex items-center gap-2 font-medium">
                <m.icon className="w-4 h-4 text-[#c9a227]" />
                {m.label}
              </span>
            ))}
          </div>
          <div className="mt-8 pt-6 border-t border-[#1a3a5c] text-center">
            <p className="text-[#c9a227] font-bold text-sm tracking-wide uppercase mb-1">
              Allergen Shield
            </p>
            <p className="text-slate-500 text-xs">
              Risk review for the real kitchen. Not a substitute for medical advice, trained staff,
              or professional food-safety procedures.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

// ── Dashboard mockup ────────────────────────────────────────────────────────

function DashboardMockup() {
  return (
    <div className="bg-[#0a1c30] rounded-2xl border border-[#1a3a5c] shadow-2xl overflow-hidden text-white text-xs">
      {/* Top bar */}
      <div className="bg-[#071526] px-4 py-3 flex items-center justify-between border-b border-[#1a3a5c]">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#c9a227]" />
          <span className="font-bold text-sm text-[#c9a227]">ALLERGEN SHIELD</span>
        </div>
        <span className="text-slate-500 text-xs">Kitchen Safety Overview</span>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4">
        {/* Allergen Alerts */}
        <div className="bg-[#0f2a42] rounded-xl p-3 border border-[#1e4570]">
          <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] mb-2">
            Allergen Alerts
          </p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-red-300 font-semibold">3 High Risk Alerts</span>
            </div>
            <div className="text-red-400 text-[10px] ml-4">Require Review</div>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-amber-300 font-semibold">5 Medium Risk</span>
            </div>
            <div className="text-amber-500 text-[10px] ml-4">Review Recommended</div>
          </div>
          <div className="mt-3 text-[#c9a227] text-[10px] font-medium">View All Alerts →</div>
        </div>

        {/* Cross-Contact Risks */}
        <div className="bg-[#0f2a42] rounded-xl p-3 border border-[#1e4570]">
          <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] mb-2">
            Cross-Contact Risks
          </p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-amber-300 font-semibold">2 Potential Risks</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-emerald-300 font-semibold">Active Prevention</span>
            </div>
            <div className="text-emerald-500 text-[10px] ml-4">Steps in place</div>
          </div>
          <div className="mt-3 text-[#c9a227] text-[10px] font-medium">View Details →</div>
        </div>

        {/* Recent Reviews */}
        <div className="bg-[#0f2a42] rounded-xl p-3 border border-[#1e4570] col-span-2">
          <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] mb-2">
            Recent Reviews
          </p>
          <div className="space-y-2">
            {[
              { item: "Lemon Herb Chicken", risk: "High Risk", color: "text-red-400", time: "9:12 AM" },
              { item: "Vegan Quinoa Bowl", risk: "Low Risk", color: "text-emerald-400", time: "8:45 AM" },
              { item: "Caesar Dressing", risk: "Medium Risk", color: "text-amber-400", time: "4:22 PM" },
            ].map((r) => (
              <div key={r.item} className="flex items-center justify-between">
                <span className="text-slate-300">{r.item}</span>
                <div className="flex items-center gap-3">
                  <span className={`font-semibold ${r.color}`}>{r.risk}</span>
                  <span className="text-slate-500">{r.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Approved Guest Response */}
        <div className="bg-[#0f2a42] rounded-xl p-3 border border-[#1e4570] col-span-2">
          <p className="text-slate-400 font-semibold uppercase tracking-wider text-[10px] mb-2">
            Approved Staff Response
          </p>
          <p className="text-slate-300 text-[10px] leading-relaxed italic">
            &ldquo;Our goal is your safety. This item contains [allergen]. I can suggest some great
            alternatives for you.&rdquo;
          </p>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-emerald-400 text-[10px] font-semibold">Language Approved</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ──────────────────────────────────────────────────────────

interface FeatureCardProps {
  icon: React.ElementType;
  title: string;
  desc: string;
}

function FeatureCard({ icon: Icon, title, desc }: FeatureCardProps) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-[#e8e0d0] shadow-sm hover:shadow-md transition-shadow">
      <div className="w-10 h-10 bg-[#0d2440] rounded-xl flex items-center justify-center mb-4">
        <Icon className="w-5 h-5 text-[#c9a227]" />
      </div>
      <h3 className="font-bold text-[#0d2440] text-base mb-2">{title}</h3>
      <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

interface BenefitCardProps {
  icon: React.ElementType;
  title: string;
  desc: string;
  accent: string;
}

function BenefitCard({ icon: Icon, title, desc, accent }: BenefitCardProps) {
  return (
    <div className={`rounded-2xl p-6 border ${accent}`}>
      <Icon className="w-7 h-7 mb-3 text-[#0d2440]" />
      <h3 className="font-bold text-[#0d2440] text-sm uppercase tracking-wide mb-2">{title}</h3>
      <p className="text-slate-600 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}

// ── Data ────────────────────────────────────────────────────────────────────

const FEATURES: FeatureCardProps[] = [
  {
    icon: Search,
    title: "Detect declared + hidden allergens",
    desc: "Scan ingredients and recipes for declared and hidden allergen risks — including natural flavors, spice blends, sauces, and vendor mixes.",
  },
  {
    icon: AlertTriangle,
    title: "Flag cross-contact risks",
    desc: "Identify where cross-contact can happen — shared fryers, cutting boards, utensils, buffets, and food truck tight-space workflows.",
  },
  {
    icon: RefreshCw,
    title: "Review substitutions + supplier changes",
    desc: "See how ingredient swaps and supplier changes impact allergen risk before they hit the menu or the plate.",
  },
  {
    icon: MessageSquare,
    title: "Generate staff-safe guest response language",
    desc: "Clear, consistent answers your team can trust — every time. Never promises safety. Always honest.",
  },
  {
    icon: UserCheck,
    title: "Require chef or manager approval",
    desc: "Built-in approvals ensure accountability and safety. No one serves an allergy order without human sign-off.",
  },
  {
    icon: ClipboardList,
    title: "Maintain a clear audit trail",
    desc: "Automatic records show what was reviewed, by whom, and when — defensible documentation for every allergy ticket.",
  },
];

const HOW_STEPS_TEASER = [
  { title: "Guest Input", desc: "Declare allergies at the table, in the app, or at booking." },
  { title: "Menu Intelligence", desc: "Every dish, modifier, and shared surface mapped in real time." },
  { title: "Kitchen Alert", desc: "Ticket flags the allergy. Chef and expediter confirm before plating." },
  { title: "Verified Delivery", desc: "Defensible audit trail on every allergy ticket." },
];

const BENEFITS: BenefitCardProps[] = [
  {
    icon: ShieldCheck,
    title: "Protect Guests",
    desc: "Reduce risk and build guest confidence with every single service.",
    accent: "border-[#c9a227] bg-amber-50",
  },
  {
    icon: Users,
    title: "Empower Your Team",
    desc: "Give staff the tools and language to respond with confidence, not guesswork.",
    accent: "border-[#1a3a5c] bg-blue-50",
  },
  {
    icon: FileCheck,
    title: "Stay Compliant",
    desc: "Document reviews and approvals with a clear, defensible audit trail.",
    accent: "border-emerald-300 bg-emerald-50",
  },
  {
    icon: TrendingUp,
    title: "Run a Better Kitchen",
    desc: "Make smarter decisions and keep service moving — even under pressure.",
    accent: "border-slate-300 bg-slate-50",
  },
];

const MARKETS = [
  { icon: Utensils, label: "Restaurants" },
  { icon: Truck, label: "Food Trucks" },
  { icon: Star, label: "Caterers" },
  { icon: BookOpen, label: "Schools" },
  { icon: Building2, label: "Senior Living" },
  { icon: Church, label: "Church Kitchens" },
];
