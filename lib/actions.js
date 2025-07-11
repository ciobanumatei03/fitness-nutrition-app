"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function activateNutritionPlan(planId, planType) {
  const session = await auth();
  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (planType === "custom") {
    await prisma.profile.update({
      where: { id: profile.id },
      data: {
        customNutritionPlanId: planId,
        nutritionPlanId: null,
      },
    });
  } else {
    await prisma.profile.update({
      where: { id: profile.id },
      data: {
        nutritionPlanId: planId,
        customNutritionPlanId: null,
      },
    });
  }

  revalidatePath("/");
  revalidatePath("/nutrition");

  redirect("/");
}

export async function changeDiaryDate(date) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Not authenticated" };
  }

  try {
    const [year, month, day] = date.split("-").map(Number);
    const targetDate = new Date(Date.UTC(year, month - 1, day));
    const start = targetDate;
    const end = new Date(targetDate.getTime() + 24 * 60 * 60 * 1000);

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        mealLogs: {
          where: {
            date: {
              gte: start,
              lt: end,
            },
          },
          include: {
            foodLogs: true,
          },
        },
      },
    });

    if (!profile) {
      return { success: false, error: "Profile not found" };
    }

    const organizedFoods = {
      Breakfast: [],
      Lunch: [],
      Dinner: [],
      Snacks: [],
    };

    profile.mealLogs.forEach((mealLog) => {
      if (organizedFoods[mealLog.mealType]) {
        organizedFoods[mealLog.mealType] = mealLog.foodLogs;
      }
    });

    const totals = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sugar: 0,
    };

    profile.mealLogs.forEach((mealLog) => {
      mealLog.foodLogs.forEach((foodLog) => {
        totals.calories += foodLog.calories;
        totals.protein += foodLog.protein;
        totals.carbs += foodLog.carbs;
        totals.fat += foodLog.fats;
        totals.fiber += foodLog.fiber;
        totals.sugar += foodLog.sugar;
      });
    });

    return {
      success: true,
      date: date,
      foods: organizedFoods,
      totals: totals,
    };
  } catch (error) {
    console.error("Error changing diary date:", error);
    return { success: false, error: "Failed to load diary data" };
  }
}
