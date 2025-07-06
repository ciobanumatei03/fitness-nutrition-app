"use client";

import { useState, useEffect, Suspense } from "react";
import {
  CalendarDays,
  TrendingUp,
  Target,
  Activity,
  Brain,
  RefreshCw,
} from "lucide-react";
import {
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Bar,
  BarChart,
  Legend,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { calculateAge } from "@/utils/generate-plan-modular";
import PeriodSummaryChart from "../components/period-summary-chart";
import Loading from "@/app/(main)/loading";

export default function NutritionAnalyticsClient({
  data,
  goals,
  profile,
  activeTab,
}) {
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
            activityLevel: profile.activityLevel,
          },
          analyticsData: data,
          goals: goals,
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

  const macroData =
    data.averages.calories > 0
      ? [
          {
            name: "Carbohydrates",
            value: Math.round(
              ((data.averages.carbs * 4) / data.averages.calories) * 100
            ),
            color: "#eab308",
          },
          {
            name: "Protein",
            value: Math.round(
              ((data.averages.protein * 4) / data.averages.calories) * 100
            ),
            color: "#ef4444",
          },
          {
            name: "Fat",
            value: Math.round(
              ((data.averages.fats * 9) / data.averages.calories) * 100
            ),
            color: "#22c55e",
          },
          {
            name: "Fiber",
            value: Math.round(
              ((data.averages.fiber * 2) / data.averages.calories) * 100
            ),
            color: "#8b5cf6",
          },
          {
            name: "Sugar",
            value: Math.round(
              ((data.averages.sugar * 4) / data.averages.calories) * 100
            ),
            color: "#f97316",
          },
        ]
      : [];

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

  const periodLabel =
    data.periodInfo.period === "custom"
      ? `${new Date(
          data.periodInfo.startDate
        ).toLocaleDateString()} - ${new Date(
          data.periodInfo.endDate
        ).toLocaleDateString()}`
      : `Last ${data.periodInfo.totalDays} days`;

  return (
    <div className="space-y-6 p-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Average Calories
            </CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(data.averages.calories)}
            </div>
            <p className="text-xs text-muted-foreground">
              {data.goalAchievement.calories}% of daily goal
            </p>
            <Progress
              value={Math.min(100, parseFloat(data.goalAchievement.calories))}
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Participation Rate
            </CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.participationRate}%</div>
            <p className="text-xs text-muted-foreground">
              {data.activeDays} of {data.totalPeriodDays} days active
            </p>
            <Progress
              value={parseFloat(data.participationRate)}
              className="mt-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Consistency Score
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.consistencyScore}%</div>
            <p className="text-xs text-muted-foreground">
              days with 3+ meals logged
            </p>
            <Progress value={data.consistencyScore} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Meals/Day</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {data.averages.mealsLogged.toFixed(1)}
            </div>
            <p className="text-xs text-muted-foreground">
              meals per active day
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Analysis Period: {periodLabel}</CardTitle>
          <CardDescription>
            {data.activeDays > 0
              ? `Data from ${data.activeDays} active days in the selected period`
              : "No nutrition data found for the selected period"}
          </CardDescription>
        </CardHeader>
      </Card>

      <Suspense fallback={<Loading />}>
        {activeTab === "overview" && data.averages.calories > 0 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Macronutrient Distribution</CardTitle>
                  <CardDescription>
                    Percentage of total calories from each macronutrient
                  </CardDescription>
                </CardHeader>
                <CardContent className="w-full">
                  <ChartContainer
                    config={{
                      carbohydrates: {
                        label: "Carbohydrates",
                        color: "#eab308",
                      },
                      protein: { label: "Protein", color: "#ef4444" },
                      fat: { label: "Fat", color: "#22c55e" },
                      fiber: { label: "Fiber", color: "#8b5cf6" },
                      sugar: { label: "Sugar", color: "#f97316" },
                    }}
                    className="h-[300px] max-w-full overflow-hidden flex justify-center items-center"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={macroData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={120}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {macroData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <ChartTooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              const data = payload[0].payload;
                              return (
                                <div className="rounded-lg border bg-background p-2 shadow-sm">
                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="flex flex-col">
                                      <span className="text-[0.70rem] uppercase text-muted-foreground">
                                        {data.name}
                                      </span>
                                      <span className="font-bold text-muted-foreground">
                                        {data.value}%
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                  <div className="grid grid-cols-3 gap-4 mt-4">
                    {macroData.map((macro, index) => (
                      <div key={index} className="text-center">
                        <div className="flex items-center justify-center space-x-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: macro.color }}
                          ></div>
                          <span className="text-sm font-medium">
                            {macro.value}%
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">
                          {macro.name} (% of calories)
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="p-5">
                <CardHeader>
                  <CardTitle>Goal Achievement Summary</CardTitle>
                  <CardDescription>
                    How well you&apos;re meeting your daily nutrition targets
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    <div className="text-center p-4 bg-red-50 rounded-lg">
                      <p className="text-2xl font-bold text-red-600">
                        {Math.round(data.averages.protein)}g
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Avg Protein
                      </p>
                      <p className="text-xs text-red-600">
                        {data.goalAchievement.protein}% of daily goal
                      </p>
                    </div>
                    <div className="text-center p-4 bg-yellow-50 rounded-lg">
                      <p className="text-2xl font-bold text-yellow-600">
                        {Math.round(data.averages.carbs)}g
                      </p>
                      <p className="text-sm text-muted-foreground">Avg Carbs</p>
                      <p className="text-xs text-yellow-600">
                        {data.goalAchievement.carbs}% of daily goal
                      </p>
                    </div>
                    <div className="text-center p-4 bg-green-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">
                        {Math.round(data.averages.fats)}g
                      </p>
                      <p className="text-sm text-muted-foreground">Avg Fats</p>
                      <p className="text-xs text-green-600">
                        {data.goalAchievement.fats}% of daily goal
                      </p>
                    </div>
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <p className="text-2xl font-bold text-purple-600">
                        {Math.round(data.averages.fiber)}g
                      </p>
                      <p className="text-sm text-muted-foreground">Avg Fiber</p>
                      <p className="text-xs text-purple-600">
                        {data.goalAchievement.fiber}% of daily goal
                      </p>
                    </div>
                    <div className="text-center p-4 bg-orange-50 rounded-lg">
                      <p className="text-2xl font-bold text-orange-600">
                        {Math.round(data.averages.sugar)}g
                      </p>
                      <p className="text-sm text-muted-foreground">Avg Sugar</p>
                      <p className="text-xs text-orange-600">
                        {data.goalAchievement.sugar}% of daily goal
                      </p>
                    </div>
                  </div>
                </CardContent>
                <PeriodSummaryChart data={data} />
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Goal Achievement Analysis</CardTitle>
                <CardDescription>
                  How well you&apos;re meeting your nutrition targets on average
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(data.goalAchievement).map(
                    ([nutrient, percentage]) => (
                      <div key={nutrient}>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-gray-700 capitalize">
                            {nutrient}
                          </span>
                          <span className="text-sm font-bold text-gray-800">
                            {percentage}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 h-2 rounded-full">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${
                              parseFloat(percentage) >= 90 &&
                              parseFloat(percentage) <= 110
                                ? "bg-gradient-to-r from-green-500 to-green-600"
                                : parseFloat(percentage) < 90
                                ? "bg-gradient-to-r from-yellow-500 to-yellow-600"
                                : "bg-gradient-to-r from-red-500 to-red-600"
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                parseFloat(percentage)
                              )}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "trends" && data.averages.calories > 0 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Daily Nutrition Trends</CardTitle>
                  <CardDescription>
                    Track your nutrition patterns over the selected period
                  </CardDescription>
                </CardHeader>
                <CardContent className="overflow-hidden">
                  <ChartContainer
                    config={{
                      calories: { label: "Calories", color: "#3b82f6" },
                      protein: { label: "Protein", color: "#ef4444" },
                      carbs: { label: "Carbs", color: "#eab308" },
                      fats: { label: "Fats", color: "#22c55e" },
                      sugar: { label: "Sugar", color: "#f97316" },
                    }}
                    className="h-[400px] w-full"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={data.dailyTrends}
                        margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis
                          dataKey="date"
                          tickLine={false}
                          axisLine={false}
                          className="text-xs"
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          className="text-xs"
                        />
                        <ChartTooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border bg-background p-2 shadow-sm">
                                  <div className="grid gap-2">
                                    <div className="flex flex-col">
                                      <span className="text-[0.70rem] uppercase text-muted-foreground">
                                        {label}
                                      </span>
                                      {payload.map((entry, index) => (
                                        <span
                                          key={index}
                                          className="font-bold text-muted-foreground"
                                        >
                                          {entry.name}:{" "}
                                          {Math.round(entry.value)}
                                          {entry.name === "Calories"
                                            ? " kcal"
                                            : "g"}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="calories"
                          stroke="#3b82f6"
                          strokeWidth={2}
                          dot={{ fill: "#3b82f6", strokeWidth: 2, r: 3 }}
                          name="Calories"
                        />
                        <Line
                          type="monotone"
                          dataKey="protein"
                          stroke="#ef4444"
                          strokeWidth={2}
                          dot={{ fill: "#ef4444", strokeWidth: 2, r: 3 }}
                          name="Protein"
                        />
                        <Line
                          type="monotone"
                          dataKey="carbs"
                          stroke="#eab308"
                          strokeWidth={2}
                          dot={{ fill: "#eab308", strokeWidth: 2, r: 3 }}
                          name="Carbs"
                        />
                        <Line
                          type="monotone"
                          dataKey="fats"
                          stroke="#22c55e"
                          strokeWidth={2}
                          dot={{ fill: "#22c55e", strokeWidth: 2, r: 3 }}
                          name="Fats"
                        />
                        <Line
                          type="monotone"
                          dataKey="sugar"
                          stroke="#f97316"
                          strokeWidth={2}
                          dot={{ fill: "#f97316", strokeWidth: 2, r: 3 }}
                          name="Sugar"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Nutrient Consistency</CardTitle>
                  <CardDescription>
                    How stable your nutrient intake is across days
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(data.consistencyRatings).map(
                      ([nutrient, rating]) => {
                        const color =
                          rating === "Very consistent"
                            ? "text-green-600 bg-green-100"
                            : rating === "Moderately consistent"
                            ? "text-yellow-600 bg-yellow-100"
                            : "text-red-600 bg-red-100";

                        return (
                          <div
                            key={nutrient}
                            className={`rounded-lg p-4 text-center ${color}`}
                          >
                            <p className="text-sm font-medium capitalize text-gray-800">
                              {nutrient}
                            </p>
                            <p className="text-lg font-bold">{rating}</p>
                          </div>
                        );
                      }
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Hydration Trends</CardTitle>
                  <CardDescription>
                    Track your water intake (ml) over the selected period
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer
                    config={{
                      hydration: { label: "Hydration", color: "#0ea5e9" },
                    }}
                    className="h-[300px]"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.dailyTrends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" className="text-xs" />
                        <YAxis className="text-xs" />
                        <ChartTooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="rounded-lg border bg-background p-2 shadow-sm">
                                  <div className="text-xs font-medium">
                                    {label}: {payload[0].value} ml
                                  </div>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="hydration"
                          stroke="#0ea5e9"
                          strokeWidth={2}
                          dot={{ fill: "#0ea5e9", r: 3 }}
                          name="Hydration"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === "foods" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Most Frequent Foods</CardTitle>
                  <CardDescription>
                    Foods you&apos;ve logged most often in this period
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.topFoods.slice(0, 8).map((food, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between"
                      >
                        <span className="text-sm font-medium truncate">
                          {food.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {food.count} times ({food.percentage}%)
                          </span>
                          <div className="w-16 bg-gray-200 h-2 rounded-full">
                            <div
                              className="bg-blue-500 h-2 rounded-full"
                              style={{
                                width: `${Math.min(
                                  100,
                                  parseFloat(food.percentage) * 2
                                )}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Meal Patterns</CardTitle>
                  <CardDescription>
                    Which meals you log most consistently
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {data.mealPatterns.map((pattern, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between"
                      >
                        <span className="text-sm font-medium capitalize">
                          {pattern.mealType}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {pattern.count} times ({pattern.percentage}%)
                          </span>
                          <div className="w-16 bg-gray-200 h-2 rounded-full">
                            <div
                              className="bg-green-500 h-2 rounded-full"
                              style={{
                                width: `${Math.min(
                                  100,
                                  parseFloat(pattern.percentage)
                                )}%`,
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === "ai-insights" && (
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
                    disabled={
                      isGeneratingReport || data.averages.calories === 0
                    }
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
                      No nutrition data available for AI analysis in the
                      selected period.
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
        )}

        {data.averages.calories === 0 && activeTab !== "ai-insights" && (
          <Card>
            <CardContent className="text-center py-12">
              <div className="text-muted-foreground">
                <CalendarDays className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="text-lg font-semibold mb-2">
                  No Data Available
                </h3>
                <p>No nutrition data found for the selected period.</p>
                <p className="text-sm mt-2">
                  Try selecting a different time period or start logging your
                  meals.
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </Suspense>
    </div>
  );
}
