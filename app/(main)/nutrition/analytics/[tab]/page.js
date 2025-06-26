import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import NutritionAnalyticsClient from "./analytics-client";

const validTabs = ["overview", "trends", "foods", "ai-insights"];

export default async function NutritionAnalyticsPage({ params, searchParams }) {
  const { tab } = await params;
  const urlSearchParams = await searchParams;

  if (!validTabs.includes(tab)) {
    redirect("/nutrition/analytics/overview");
  }

  const session = await auth();

  if (!session?.user) {
    redirect("/account/sign-in");
  }

  const period = urlSearchParams.period || "7d";
  const customStartDate = urlSearchParams.startDate;
  const customEndDate = urlSearchParams.endDate;

  const getDateRange = () => {
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);

    let startDate;

    if (period === "custom" && customStartDate && customEndDate) {
      startDate = new Date(customStartDate);
      const calculatedEndDate = new Date(customEndDate);

      const diffTime = Math.abs(calculatedEndDate - startDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 30) {
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 7);
      } else {
        endDate.setTime(calculatedEndDate.getTime());
        endDate.setHours(23, 59, 59, 999);
      }
    } else {
      const days = parseInt(period.replace("d", ""));
      startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
    }

    startDate.setHours(0, 0, 0, 0);
    return { startDate, endDate };
  };

  const { startDate, endDate } = getDateRange();

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: {
      nutritionPlan: true,
      customNutritionPlan: true,
      user: {
        select: {
          firstName: true,
        },
      },
      mealLogs: {
        where: {
          date: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          foodLogs: true,
        },
        orderBy: { date: "desc" },
      },
      hydrationLogs: {
        where: {
          date: {
            gte: startDate,
            lte: endDate,
          },
        },
        orderBy: { date: "desc" },
      },
    },
  });
  const activePlan = profile?.nutritionPlan || profile?.customNutritionPlan;

  if (!activePlan) {
    redirect("/nutrition");
  }

  const analyticsData = processNutritionData(profile, startDate, endDate);

  function processNutritionData(profile, startDate, endDate) {
    const dailyData = {};
    const foodFrequency = {};
    const mealTypeFrequency = {};

    profile.mealLogs.forEach((mealLog) => {
      const dateKey = mealLog.date.toISOString().split("T")[0];

      if (!dailyData[dateKey]) {
        dailyData[dateKey] = {
          date: dateKey,
          calories: 0,
          protein: 0,
          carbs: 0,
          fats: 0,
          fiber: 0,
          sugar: 0,
          mealsLogged: new Set(),
          foods: [],
        };
      }

      dailyData[dateKey].mealsLogged.add(mealLog.mealType);

      mealTypeFrequency[mealLog.mealType] =
        (mealTypeFrequency[mealLog.mealType] || 0) + 1;

      mealLog.foodLogs.forEach((food) => {
        dailyData[dateKey].calories += food.calories;
        dailyData[dateKey].protein += food.protein;
        dailyData[dateKey].carbs += food.carbs;
        dailyData[dateKey].fats += food.fats;
        dailyData[dateKey].fiber += food.fiber;
        dailyData[dateKey].sugar += food.sugar;
        dailyData[dateKey].foods.push({
          name: food.name,
          mealType: mealLog.mealType,
          calories: food.calories,
        });

        foodFrequency[food.name] = (foodFrequency[food.name] || 0) + 1;
      });
    });

    Object.values(dailyData).forEach((day) => {
      day.mealsLogged = day.mealsLogged.size;
    });

    const hydrationData = {};
    profile.hydrationLogs.forEach((log) => {
      const dateKey = log.date.toISOString().split("T")[0];
      hydrationData[dateKey] = (hydrationData[dateKey] || 0) + log.amount;
    });

    const days = Object.values(dailyData);
    const activeDays = days.filter((day) => day.calories > 0);
    const totalPeriodDays = Math.floor(
      (endDate - startDate) / (1000 * 60 * 60 * 24)
    );

    const averages =
      activeDays.length > 0
        ? {
            calories:
              activeDays.reduce((sum, day) => sum + day.calories, 0) /
              activeDays.length,
            protein:
              activeDays.reduce((sum, day) => sum + day.protein, 0) /
              activeDays.length,
            carbs:
              activeDays.reduce((sum, day) => sum + day.carbs, 0) /
              activeDays.length,
            fats:
              activeDays.reduce((sum, day) => sum + day.fats, 0) /
              activeDays.length,
            fiber:
              activeDays.reduce((sum, day) => sum + day.fiber, 0) /
              activeDays.length,
            sugar:
              activeDays.reduce((sum, day) => sum + day.sugar, 0) /
              activeDays.length,
            mealsLogged:
              activeDays.reduce((sum, day) => sum + day.mealsLogged, 0) /
              activeDays.length,
            hydration:
              Object.values(hydrationData).reduce(
                (sum, amount) => sum + amount,
                0
              ) / Math.max(1, Object.keys(hydrationData).length),
          }
        : {
            calories: 0,
            protein: 0,
            carbs: 0,
            fats: 0,
            fiber: 0,
            sugar: 0,
            mealsLogged: 0,
            hydration: 0,
          };

    const calculateConsistency = (valueArray, avg) => {
      const variance =
        valueArray.reduce((sum, value) => sum + Math.pow(value - avg, 2), 0) /
        valueArray.length;
      const stdDev = Math.sqrt(variance);
      const relative = (stdDev / avg) * 100;
      if (relative <= 10) return "Very Consistent";
      if (relative <= 20) return "Moderately consistent";
      return "Inconsistent";
    };

    const consistencyRatings =
      averages.calories > 0
        ? {
            calories: calculateConsistency(
              activeDays.map((d) => d.calories),
              averages.calories
            ),
            protein: calculateConsistency(
              activeDays.map((d) => d.protein),
              averages.protein
            ),
            carbs: calculateConsistency(
              activeDays.map((d) => d.carbs),
              averages.carbs
            ),
            fats: calculateConsistency(
              activeDays.map((d) => d.fats),
              averages.fats
            ),
            fiber: calculateConsistency(
              activeDays.map((d) => d.fiber),
              averages.fiber
            ),
            sugar: calculateConsistency(
              activeDays.map((d) => d.sugar),
              averages.sugar
            ),
          }
        : null;

    const topFoods = Object.entries(foodFrequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({
        name,
        count,
        percentage:
          activeDays.length > 0
            ? ((count / activeDays.length) * 100).toFixed(1)
            : "0",
      }));

    const dailyTrends = days
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((day) => ({
        date: new Date(day.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        calories: day.calories,
        protein: day.protein,
        carbs: day.carbs,
        fats: day.fats,
        meals: day.mealsLogged,
        hydration: hydrationData[day.date] || 0,
      }));

    const goalAchievement =
      averages.calories > 0
        ? {
            calories: (
              (averages.calories / activePlan.dailyCalories) *
              100
            ).toFixed(1),
            protein: (
              (averages.protein / activePlan.dailyProtein) *
              100
            ).toFixed(1),
            carbs: ((averages.carbs / activePlan.dailyCarbs) * 100).toFixed(1),
            fats: ((averages.fats / activePlan.dailyFats) * 100).toFixed(1),
            fiber: (
              (averages.fiber / (activePlan.dailyFiber || 25)) *
              100
            ).toFixed(1),
          }
        : {
            calories: "0",
            protein: "0",
            carbs: "0",
            fats: "0",
            fiber: "0",
          };

    const mealPatterns = Object.entries(mealTypeFrequency)
      .map(([mealType, count]) => ({
        mealType,
        count,
        percentage:
          activeDays.length > 0
            ? ((count / activeDays.length) * 100).toFixed(1)
            : "0",
      }))
      .sort((a, b) => b.count - a.count);

    return {
      dailyData: days.sort((a, b) => new Date(b.date) - new Date(a.date)),
      dailyTrends,
      hydrationData,
      averages,
      topFoods,
      mealPatterns,
      goalAchievement,
      activeDays: activeDays.length,
      totalPeriodDays,
      participationRate: ((activeDays.length / totalPeriodDays) * 100).toFixed(
        1
      ),
      consistencyScore:
        activeDays.length > 0
          ? Math.round(
              (activeDays.filter((day) => day.mealsLogged >= 3).length /
                activeDays.length) *
                100
            )
          : 0,
      periodInfo: {
        startDate: startDate.toISOString().split("T")[0],
        endDate: endDate.toISOString().split("T")[0],
        totalDays: totalPeriodDays,
        period: period,
      },
      consistencyRatings,
    };
  }

  return (
    <NutritionAnalyticsClient
      data={analyticsData}
      goals={activePlan}
      profile={profile}
      activeTab={tab}
    />
  );
}
