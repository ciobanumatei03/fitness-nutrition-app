"use client";

import { useState, useEffect } from "react";
import { Brain, RefreshCw } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { calculateAge } from "@/utils/generate-nutrition-plan";

export default function AiInsightsTab({ data, goals, profile, periodLabel }) {
  const [aiReport, setAiReport] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const generateAIReport = async () => {
    setIsGeneratingReport(true);
    try {
      const response = await fetch("/api/nutrition/ai-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userProfile: {
            name: profile.user?.firstName,
            sex: profile.sex,
            age: calculateAge(profile.dob),
            country: profile.countryOfResidence,
            height: profile.height,
            weight: profile.weight,
            goalWeight: profile.goalWeight,
            activityLevel: profile.activityLevel,
            goals: profile.goals,
            preferences: profile.preferences,
            medicalConditions: profile.medicalConditions,
            dailyWaterGoal: profile.dailyWaterGoal,
          },
          analyticsData: data,
          goals: goals,
          periodLabel: periodLabel,
        }),
      });

      if (response.ok) {
        const report = await response.json();
        setAiReport(report);
      }
    } catch (error) {
      console.error("Error generating AI report:", error);
    } finally {
      setIsGeneratingReport(false);
    }
  };

  useEffect(() => {
    const savedReport = localStorage.getItem("aiNutritionReport");
    if (savedReport && !aiReport) {
      try {
        setAiReport(JSON.parse(savedReport));
      } catch (e) {
        console.error("Error parsing saved AI report:", e);
      }
    }
  }, [aiReport]);

  useEffect(() => {
    if (aiReport) {
      localStorage.setItem("aiNutritionReport", JSON.stringify(aiReport));
    }
  }, [aiReport]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI-Powered Nutrition Insights</CardTitle>
          <CardDescription>
            Get personalized recommendations based on your{" "}
            {periodLabel.toLowerCase()} data
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Button
              onClick={generateAIReport}
              disabled={isGeneratingReport || data.averages.calories === 0}
              className="w-full"
            >
              {isGeneratingReport ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing your data...
                </>
              ) : (
                <>
                  <Brain className="mr-2 h-4 w-4" />
                  Generate AI Nutrition Report
                </>
              )}
            </Button>

            {data.averages.calories === 0 && (
              <p className="text-sm text-muted-foreground text-center">
                No nutrition data available for AI analysis in the selected
                period.
              </p>
            )}

            {aiReport && (
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold mb-2">AI Analysis</h3>
                <div className="prose text-sm max-w-none whitespace-pre-wrap">
                  {aiReport.report && <div>{aiReport.report}</div>}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
