import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Nav from "@/components/Nav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Allergen Shield — Culinary Risk Review Agent",
  description:
    "A professional allergen risk review tool for chefs, caterers, restaurants, schools, and hospitality teams. Not a substitute for medical advice.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-slate-50">
        <Nav />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-slate-200 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6">
            <p className="text-xs text-slate-400 text-center leading-relaxed">
              Allergen Shield helps food-service teams slow down, verify, and communicate clearly before
              serving guests with allergy concerns. It is not a replacement for trained staff, medical
              advice, label review, or professional food-safety procedures.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
