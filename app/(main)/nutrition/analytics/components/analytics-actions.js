"use client";

import { useState } from "react";
import {
  Brain,
  Download,
  RefreshCw,
  Calendar,
  ChevronDown,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

export default function AnalyticsActions() {
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

  const currentPeriod = searchParams.get("period") || "7d";
  const currentStartDate = searchParams.get("startDate");
  const currentEndDate = searchParams.get("endDate");

  const predefinedPeriods = [
    { value: "7d", label: "Last 7 days" },
    { value: "14d", label: "Last 2 weeks" },
    { value: "21d", label: "Last 3 weeks" },
    { value: "30d", label: "Last month" },
    { value: "custom", label: "Custom range" },
  ];

  const handlePeriodChange = (period) => {
    const params = new URLSearchParams(searchParams);

    if (period !== "custom") {
      params.set("period", period);
      params.delete("startDate");
      params.delete("endDate");
    } else {
      params.set("period", "custom");
      // Set default custom range to last 7 days
      const endDate = new Date();
      const startDate = new Date(endDate);
      startDate.setDate(startDate.getDate() - 7);

      params.set("startDate", startDate.toISOString().split("T")[0]);
      params.set("endDate", endDate.toISOString().split("T")[0]);
    }

    router.push(`?${params.toString()}`);
    setIsOpen(false);
  };

  const handleCustomDateChange = (type, value) => {
    const params = new URLSearchParams(searchParams);
    params.set("period", "custom");
    params.set(type, value);

    // Validate that start date is not more than 30 days from end date
    const startDate = new Date(
      type === "startDate" ? value : currentStartDate || value
    );
    const endDate = new Date(
      type === "endDate" ? value : currentEndDate || value
    );

    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > 30) {
      alert("Maximum period is 30 days");
      return;
    }

    router.push(`?${params.toString()}`);
  };

  const getCurrentPeriodLabel = () => {
    if (currentPeriod === "custom" && currentStartDate && currentEndDate) {
      const start = new Date(currentStartDate).toLocaleDateString();
      const end = new Date(currentEndDate).toLocaleDateString();
      return `${start} - ${end}`;
    }
    return (
      predefinedPeriods.find((p) => p.value === currentPeriod)?.label ||
      "Last 7 days"
    );
  };

  const generateAIReport = async () => {
    setIsGeneratingReport(true);
    try {
      const response = await fetch("/api/nutrition/ai-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // Note: You'll need to pass the actual data here
          // This is a simplified version - you might want to fetch the data or pass it differently
        }),
      });

      if (response.ok) {
        const report = await response.json();
        localStorage.setItem("aiNutritionReport", JSON.stringify(report));
        router.push("/nutrition/analytics/ai-insights");
      }
    } catch (error) {
      console.error("Error generating AI report:", error);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleExport = () => {
    // Implement export functionality
    console.log("Export functionality to be implemented");
  };

  return (
    <div className="flex items-center gap-4 mb-6">
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg border border-gray-200 shadow-sm hover:bg-gray-50 transition-colors"
        >
          <Calendar className="w-4 h-4" />
          <span className="text-sm font-medium">{getCurrentPeriodLabel()}</span>
          <ChevronDown
            className={`w-4 h-4 transition-transform ${
              isOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {isOpen && (
          <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10 min-w-[200px]">
            <div className="p-2">
              {predefinedPeriods.map((period) => (
                <button
                  key={period.value}
                  onClick={() => handlePeriodChange(period.value)}
                  className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${
                    currentPeriod === period.value
                      ? "bg-blue-50 text-blue-700"
                      : "hover:bg-gray-50"
                  }`}
                >
                  {period.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {currentPeriod === "custom" && (
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={currentStartDate || ""}
            onChange={(e) =>
              handleCustomDateChange("startDate", e.target.value)
            }
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
            max={new Date().toISOString().split("T")[0]}
          />
          <span className="text-gray-400">to</span>
          <input
            type="date"
            value={currentEndDate || ""}
            onChange={(e) => handleCustomDateChange("endDate", e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm"
            max={new Date().toISOString().split("T")[0]}
            min={currentStartDate}
          />
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={generateAIReport}
          disabled={isGeneratingReport}
          className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-md"
        >
          {isGeneratingReport ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <Brain className="h-4 w-4" />
          )}
          {isGeneratingReport ? "Generating..." : "AI Report"}
        </button>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 bg-white text-black px-4 py-2 rounded-md"
        >
          <Download className="h-4 w-4" />
          Export
        </button>
      </div>
    </div>
  );
}
