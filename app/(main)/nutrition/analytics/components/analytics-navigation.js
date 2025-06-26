"use client";
import { BarChart3, TrendingUp, UtensilsCrossed, Brain } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const tabs = [
  {
    id: "overview",
    label: "Overview",
    icon: BarChart3,
    href: "/nutrition/analytics/overview",
  },
  {
    id: "trends",
    label: "Trends",
    icon: TrendingUp,
    href: "/nutrition/analytics/trends",
  },
  {
    id: "foods",
    label: "Food Analysis",
    icon: UtensilsCrossed,
    href: "/nutrition/analytics/foods",
  },
  {
    id: "ai-insights",
    label: "AI Insights",
    icon: Brain,
    href: "/nutrition/analytics/ai-insights",
  },
];

export default function AnalyticsNavigation() {
  const path = usePathname();
  const searchParams = useSearchParams();

  // Preserve current period parameters when navigating
  const getTabHref = (tabHref) => {
    const params = new URLSearchParams(searchParams);
    const queryString = params.toString();
    return queryString ? `${tabHref}?${queryString}` : tabHref;
  };

  return (
    <div className="flex gap-2 bg-white/80 backdrop-blur-sm rounded-xl p-2 shadow-lg border border-white/20 overflow-x-auto">
      {tabs.map((tab) => {
        const isActive = path === tab.href;
        return (
          <Link
            key={tab.id}
            href={getTabHref(tab.href)}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold transition-all whitespace-nowrap ${
              isActive
                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <tab.icon className="w-5 h-5" />
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
