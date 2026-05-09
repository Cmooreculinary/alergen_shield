"use client";

import { RiskLevel } from "@/types/allergen";
import { AlertTriangle, ShieldCheck, ShieldAlert, ShieldX, HelpCircle, Siren } from "lucide-react";

interface RiskBadgeProps {
  level: RiskLevel;
  size?: "sm" | "md" | "lg";
}

const riskConfig: Record<
  RiskLevel,
  { label: string; bgColor: string; textColor: string; borderColor: string; icon: React.ReactNode }
> = {
  Low: {
    label: "Low Risk",
    bgColor: "bg-emerald-50",
    textColor: "text-emerald-800",
    borderColor: "border-emerald-300",
    icon: <ShieldCheck className="shrink-0" />,
  },
  Medium: {
    label: "Medium Risk",
    bgColor: "bg-amber-50",
    textColor: "text-amber-800",
    borderColor: "border-amber-300",
    icon: <ShieldAlert className="shrink-0" />,
  },
  High: {
    label: "High Risk",
    bgColor: "bg-orange-50",
    textColor: "text-orange-800",
    borderColor: "border-orange-400",
    icon: <AlertTriangle className="shrink-0" />,
  },
  Critical: {
    label: "Critical Risk",
    bgColor: "bg-red-50",
    textColor: "text-red-800",
    borderColor: "border-red-500",
    icon: <ShieldX className="shrink-0" />,
  },
  "Not Enough Information": {
    label: "Not Enough Information",
    bgColor: "bg-slate-50",
    textColor: "text-slate-700",
    borderColor: "border-slate-400",
    icon: <HelpCircle className="shrink-0" />,
  },
  EMERGENCY: {
    label: "EMERGENCY",
    bgColor: "bg-red-600",
    textColor: "text-white",
    borderColor: "border-red-700",
    icon: <Siren className="shrink-0 animate-pulse" />,
  },
};

const sizeClasses = {
  sm: "text-sm px-3 py-1.5 gap-1.5",
  md: "text-base px-4 py-2 gap-2",
  lg: "text-lg px-5 py-3 gap-2.5",
};

const iconSizeClasses = {
  sm: "w-4 h-4",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

export default function RiskBadge({ level, size = "md" }: RiskBadgeProps) {
  const config = riskConfig[level] ?? riskConfig["Not Enough Information"];

  const iconWithSize = (
    <span className={iconSizeClasses[size]}>
      {config.icon}
    </span>
  );

  return (
    <span
      className={`inline-flex items-center font-semibold rounded-full border ${config.bgColor} ${config.textColor} ${config.borderColor} ${sizeClasses[size]}`}
    >
      {iconWithSize}
      {config.label}
    </span>
  );
}
