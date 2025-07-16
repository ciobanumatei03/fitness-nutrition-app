"use client";

import { Suspense, lazy } from "react";
import { CalendarDays, TrendingUp, Target, Activity } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import Loading from "@/app/(main)/loading";

const OverviewTab = lazy(() => import("../components/overview-tab"));
const TrendsTab = lazy(() => import("../components/trends-tab"));
const FoodsTab = lazy(() => import("../components/foods-tab"));
const AiInsightsTab = lazy(() => import("../components/ai-insights-tab"));
const NoDataState = lazy(() => import("../components/no-data-state"));

export default function NutritionAnalyticsClient({
  data,
  goals,
  profile,
  activeTab,
}) {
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
          <OverviewTab data={data} />
        )}

        {activeTab === "trends" && data.averages.calories > 0 && (
          <TrendsTab data={data} />
        )}

        {activeTab === "foods" && <FoodsTab data={data} />}

        {activeTab === "ai-insights" && (
          <AiInsightsTab
            data={data}
            goals={goals}
            profile={profile}
            periodLabel={periodLabel}
          />
        )}

        {data.averages.calories === 0 && activeTab !== "ai-insights" && (
          <NoDataState />
        )}
      </Suspense>
    </div>
  );
}
