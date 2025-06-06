import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import NutritionAnalyticsClient from "./analytics-client";

// Define valid tabs
const validTabs = ["overview", "trends", "foods", "ai-insights"];

export default async function NutritionAnalyticsPage({ params, searchParams }) {
  const { tab } = await params;
  const urlSearchParams = await searchParams;

  if (!validTabs.includes(tab)) {
    redirect("/nutrition/analytics/overview");
  }

  const session = await auth();

  if (!session?.user) {
    redirect("/auth/login");
  }

  // Parse time period from URL parameters
  const period = urlSearchParams.period || "7d";
  const customStartDate = urlSearchParams.startDate;
  const customEndDate = urlSearchParams.endDate;

  // Calculate date range based on period
  const getDateRange = () => {
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);

    let startDate;

    if (period === "custom" && customStartDate && customEndDate) {
      startDate = new Date(customStartDate);
      const calculatedEndDate = new Date(customEndDate);

      // Validate custom range is not more than 30 days
      const diffTime = Math.abs(calculatedEndDate - startDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 30) {
        // Fallback to 7 days if custom range is invalid
        startDate = new Date();
        startDate.setDate(startDate.getDate() - 7);
      } else {
        endDate.setTime(calculatedEndDate.getTime());
        endDate.setHours(23, 59, 59, 999);
      }
    } else {
      // Parse predefined periods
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

  if (!profile?.nutritionPlan) {
    redirect("/nutrition");
  }

  const analyticsData = processNutritionData(profile, startDate, endDate);

  function processNutritionData(profile, startDate, endDate) {
    const dailyData = {};
    const foodFrequency = {};
    const mealTypeFrequency = {};

    // Process meal logs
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

      // Track meal type frequency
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

    // Convert meal sets to counts
    Object.values(dailyData).forEach((day) => {
      day.mealsLogged = day.mealsLogged.size;
    });

    // Process hydration data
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

    // Top foods analysis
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

    // Calculate daily trends for the chart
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

    // Goal achievement analysis (average vs goals)
    const goalAchievement =
      averages.calories > 0
        ? {
            calories: (
              (averages.calories / profile.nutritionPlan.dailyCalories) *
              100
            ).toFixed(1),
            protein: (
              (averages.protein / profile.nutritionPlan.dailyProtein) *
              100
            ).toFixed(1),
            carbs: (
              (averages.carbs / profile.nutritionPlan.dailyCarbs) *
              100
            ).toFixed(1),
            fats: (
              (averages.fats / profile.nutritionPlan.dailyFats) *
              100
            ).toFixed(1),
            fiber: (
              (averages.fiber / (profile.nutritionPlan.dailyFiber || 25)) *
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

    // Meal patterns analysis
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
    };
  }

  return (
    <NutritionAnalyticsClient
      data={analyticsData}
      goals={profile.nutritionPlan}
      profile={profile}
      activeTab={tab}
    />
  );
}
