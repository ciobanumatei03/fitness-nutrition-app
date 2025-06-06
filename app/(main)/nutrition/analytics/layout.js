import { Suspense } from "react";
import AnalyticsActions from "./components/analytics-actions";
import AnalyticsNavigation from "./components/analytics-navigation";

export default async function NutritionAnalyticsLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-100 to-indigo-100 pt-[128px]">
      <div className="max-w-7xl mx-auto p-4 md:p-6">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0 mb-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              Nutrition Analytics
            </h1>
            <p className="text-gray-600 text-muted-foreground">
              Comprehensive insights into your nutrition journey
            </p>
          </div>
        </div>
        <AnalyticsActions />
      </div>
      <AnalyticsNavigation />

      <div className="mt-6">
        <Suspense>{children}</Suspense>
      </div>
    </div>
  );
}
