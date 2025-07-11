"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/app/auth";
import { revalidatePath } from "next/cache";

export async function addHydrationLog(amount) {
  const session = await auth();

  try {
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0 || parsedAmount > 2000) {
      return {
        success: false,
        error: "Invalid amount. Must be between 1-2000ml",
      };
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return { success: false, error: "Profile not found" };
    }

    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const oneMinuteAgo = new Date(now.getTime() - 1 * 60 * 1000);

    const recentLogs = await prisma.hydrationLog.findMany({
      where: {
        profileId: profile.id,
        time: {
          gte: fiveMinutesAgo,
        },
      },
      orderBy: { time: "desc" },
    });

    if (recentLogs.length >= 10) {
      return {
        success: false,
        error: "Too many logs. Please wait a moment before adding more.",
      };
    }

    const logsInLastMinute = recentLogs.filter(
      (log) => log.time >= oneMinuteAgo
    );
    if (logsInLastMinute.length >= 3) {
      return {
        success: false,
        error: "Please wait a moment before adding more water.",
      };
    }

    const twoMinutesAgo = new Date(now.getTime() - 2 * 60 * 1000);
    const duplicateLog = recentLogs.find(
      (log) => log.amount === parsedAmount && log.time >= twoMinutesAgo
    );

    if (duplicateLog) {
      return {
        success: false,
        error:
          "You just logged this amount. Please wait before logging the same amount again.",
      };
    }

    const todayLogs = await prisma.hydrationLog.findMany({
      where: {
        profileId: profile.id,
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      },
    });

    const todayTotal = todayLogs.reduce((sum, log) => sum + log.amount, 0);
    if (todayTotal + parsedAmount > 8000) {
      return {
        success: false,
        error:
          "Daily limit reached. Please consult a healthcare provider if you need to drink more than 8L per day.",
      };
    }

    await prisma.hydrationLog.create({
      data: {
        profileId: profile.id,
        date: today,
        amount: parsedAmount,
        time: now,
      },
    });

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Error adding hydration log:", error);
    return { success: false, error: "Failed to log hydration" };
  }
}

export async function getTodayHydration() {
  const session = await auth();

  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        hydrationLogs: {
          where: {
            date: {
              gte: new Date(new Date().setHours(0, 0, 0, 0)),
              lt: new Date(new Date().setHours(23, 59, 59, 999)),
            },
          },
          orderBy: { time: "desc" },
        },
      },
    });

    if (!profile) {
      return { total: 0, goal: 2000, logs: [] };
    }

    const total = profile.hydrationLogs.reduce(
      (sum, log) => sum + log.amount,
      0
    );

    return {
      total,
      goal: profile.dailyWaterGoal,
      logs: profile.hydrationLogs,
    };
  } catch (error) {
    console.error("Error getting hydration data:", error);
    return { total: 0, goal: 2000, logs: [] };
  }
}

export async function getMealConsistencyData() {
  const session = await auth();

  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return { weeklyData: [], score: 0 };
    }

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const mealLogs = await prisma.mealLog.findMany({
      where: {
        profileId: profile.id,
        date: {
          gte: sevenDaysAgo,
        },
      },
      include: {
        foodLogs: true,
      },
    });

    const dailyMealCounts = {};

    mealLogs.forEach((log) => {
      const dateKey = log.date.toISOString().split("T")[0];
      if (!dailyMealCounts[dateKey]) {
        dailyMealCounts[dateKey] = new Set();
      }
      if (log.foodLogs.length > 0) {
        dailyMealCounts[dateKey].add(log.mealType);
      }
    });

    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split("T")[0];

      const mealsLogged = dailyMealCounts[dateKey]
        ? dailyMealCounts[dateKey].size
        : 0;
      const hasAllMeals = mealsLogged >= 3;

      weeklyData.push({
        date: dateKey,
        mealsLogged,
        hasAllMeals,
        dayName: date.toLocaleDateString("en-US", { weekday: "short" }),
      });
    }

    const daysWithAllMeals = weeklyData.filter((day) => day.hasAllMeals).length;
    const score = Math.round((daysWithAllMeals / 7) * 100);

    return { weeklyData, score };
  } catch (error) {
    console.error("Error getting meal consistency data:", error);
    return { weeklyData: [], score: 0 };
  }
}
