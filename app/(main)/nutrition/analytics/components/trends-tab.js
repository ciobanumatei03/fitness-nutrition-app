import {
  Line,
  LineChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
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

export default function TrendsTab({ data }) {
  return (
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
                                    {entry.name}: {Math.round(entry.value)}
                                    {entry.name === "Calories" ? " kcal" : "g"}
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
            <div className="space-y-4">
              {Object.entries(data.consistencyRatings).map(
                ([nutrient, rating]) => {
                  let consistencyScore = 0;
                  let consistencyLevel = "";
                  let progressColor = "";

                  if (rating === "Very Consistent") {
                    consistencyScore = 90;
                    consistencyLevel = "Excellent";
                    progressColor =
                      "bg-gradient-to-r from-green-600 to-green-700";
                  } else if (rating === "Moderately consistent") {
                    consistencyScore = 60;
                    consistencyLevel = "Good";
                    progressColor =
                      "bg-gradient-to-r from-yellow-600 to-yellow-700";
                  } else {
                    consistencyScore = 25;
                    consistencyLevel = "Poor";
                    progressColor = "bg-gradient-to-r from-red-600 to-red-700";
                  }

                  if (nutrient === "sugar") {
                    if (rating === "Very Consistent") {
                      consistencyScore = 90;
                      consistencyLevel = "Excellent";
                      progressColor =
                        "bg-gradient-to-r from-green-600 to-green-700";
                    } else if (rating === "Moderately consistent") {
                      consistencyScore = 60;
                      consistencyLevel = "Good";
                      progressColor =
                        "bg-gradient-to-r from-yellow-600 to-yellow-700";
                    } else {
                      consistencyScore = 25;
                      consistencyLevel = "Poor";
                      progressColor =
                        "bg-gradient-to-r from-red-600 to-red-700";
                    }
                  }

                  return (
                    <div key={nutrient} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium capitalize text-gray-700">
                          {nutrient}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-500">
                            {consistencyLevel}
                          </span>
                          <span className="text-sm font-bold text-gray-800">
                            {consistencyScore}%
                          </span>
                        </div>
                      </div>
                      <div className="relative w-full bg-gray-200 h-3 rounded-full overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-full flex opacity-40">
                          <div className="w-1/4 h-full bg-red-200 border-r border-red-400"></div>
                          <div className="w-1/4 h-full bg-orange-200 border-r border-orange-400"></div>
                          <div className="w-1/4 h-full bg-yellow-200 border-r border-yellow-400"></div>
                          <div className="w-1/4 h-full bg-green-200"></div>
                        </div>

                        <div
                          className={`h-3 rounded-full transition-all duration-500 ${progressColor} shadow-md relative z-10 border border-white/20`}
                          style={{ width: `${consistencyScore}%` }}
                        ></div>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-xs">
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                          <span className="text-red-600">Poor</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                          <span className="text-orange-600">Fair</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                          <span className="text-yellow-600">Good</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-green-600">Excellent</span>
                        </div>
                      </div>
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

        <Card>
          <CardHeader>
            <CardTitle>Meal Frequency Trend</CardTitle>
            <CardDescription>
              Track how many meals you log per day over time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                mealsLogged: { label: "Meals Logged", color: "#8b5cf6" },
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
                              {label}: {payload[0].value} meals
                            </div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="mealsLogged"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    dot={{ fill: "#8b5cf6", r: 3 }}
                    name="Meals Logged"
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
