"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Link2, FileText, HelpCircle, ShieldCheck, ChefHat } from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: <Shield className="w-4 h-4" />, exact: true },
  { href: "/how-it-works", label: "How It Works", icon: <HelpCircle className="w-4 h-4" />, exact: false },
  { href: "/review", label: "Review", icon: <ShieldCheck className="w-4 h-4" />, exact: false },
  { href: "/kitchen", label: "Kitchen", icon: <ChefHat className="w-4 h-4" />, exact: false },
  { href: "/contracts", label: "Contracts", icon: <FileText className="w-4 h-4" />, exact: false },
  { href: "/pos", label: "POS", icon: <Link2 className="w-4 h-4" />, exact: false },
];

export default function Nav() {
  const pathname = usePathname();

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <header className="bg-[#0d2440] border-b border-[#1a3a5c] sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 mr-2">
          <div className="bg-[#c9a227] rounded-xl p-1.5">
            <Shield className="w-5 h-5 text-[#0d2440]" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-extrabold text-white leading-none tracking-wide">
              Allergen Shield
            </p>
            <p className="text-[10px] text-[#c9a227] leading-none mt-0.5 font-semibold uppercase tracking-widest">
              Risk Review. Real Safety.
            </p>
          </div>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-1 flex-1 overflow-x-auto">
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href, link.exact);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-[#c9a227] text-[#0d2440]"
                    : "text-slate-300 hover:text-white hover:bg-[#1a3a5c]"
                }`}
              >
                {link.icon}
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* CTA */}
        <Link
          href="/review"
          className="shrink-0 hidden md:flex items-center gap-1.5 px-4 py-2 bg-[#c9a227] hover:bg-[#b8920f] text-[#0d2440] font-bold rounded-xl text-sm transition-colors"
        >
          <ShieldCheck className="w-4 h-4" />
          Start Review
        </Link>
      </div>
    </header>
  );
}
