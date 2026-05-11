"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Link2, FileText } from "lucide-react";

const links = [
  { href: "/", label: "Review", icon: <Shield className="w-4 h-4" /> },
  { href: "/contracts", label: "Contracts", icon: <FileText className="w-4 h-4" /> },
  { href: "/pos", label: "POS", icon: <Link2 className="w-4 h-4" /> },
];

export default function Nav() {
  const pathname = usePathname();

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="bg-slate-800 rounded-xl p-1.5">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div className="hidden sm:block">
            <p className="text-sm font-bold text-slate-900 leading-none">Allergen Shield</p>
            <p className="text-xs text-slate-400 leading-none mt-0.5">Culinary Risk Review</p>
          </div>
        </Link>

        <nav className="flex items-center gap-1 flex-1">
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
              >
                {link.icon}
                {link.label}
              </Link>
            );
          })}
        </nav>

        <span className="hidden sm:block text-xs text-slate-400 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200 shrink-0">
          For chefs, caterers &amp; hospitality teams
        </span>
      </div>
    </header>
  );
}
