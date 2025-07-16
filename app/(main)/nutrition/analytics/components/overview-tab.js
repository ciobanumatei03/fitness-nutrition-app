import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ChartContainer, ChartTooltip } from "@/components/ui/chart";
import PeriodSummaryChart from "./period-summary-chart";
import { Flame } from "lucide-react";

export default function OverviewTab({ data }) {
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

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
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
                    <span className="text-sm font-medium">{macro.value}%</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {macro.name} (% of calories)
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" />
              Calories Burned
            </CardTitle>
            <CardDescription>
              Total calories burned during this period
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-4xl font-bold text-orange-600 mb-2">
              {data.caloriesBurned || 0}
            </div>
            <div className="text-sm text-muted-foreground">kcal burned</div>
            {data.caloriesBurned > 0 && (
              <div className="mt-4 p-3 bg-orange-50 rounded-lg">
                <div className="text-sm font-medium text-orange-700">
                  Average per day:{" "}
                  {Math.round(data.caloriesBurned / data.periodInfo.totalDays)}{" "}
                  kcal
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="p-5 lg:col-span-3">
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
                <p className="text-sm text-muted-foreground">Avg Protein</p>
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
                        width: `${Math.min(100, parseFloat(percentage))}%`,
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
  );
}
