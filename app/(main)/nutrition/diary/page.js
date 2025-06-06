import NutritionDiaryPageClient from "./diary-page-client";
import prisma from "@/lib/prisma";
import { auth } from "@/app/auth";
import { redirect } from "next/navigation";

export default async function NutritionDiaryPage({ searchParams }) {
  const session = await auth();
  const { date } = await searchParams;

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: {
      nutritionPlan: {
        select: {
          dailyCalories: true,
          dailyProtein: true,
          dailyCarbs: true,
          dailyFats: true,
          dailyFiber: true,
          dailySugar: true,
        },
      },
      mealLogs: {
        where: {
          date: {
            gte: date
              ? new Date(new Date(date).setHours(0, 0, 0, 0))
              : new Date(new Date().setHours(0, 0, 0, 0)),
            lt: date
              ? new Date(new Date(date).setHours(23, 59, 59, 999))
              : new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
        include: {
          foodLogs: true,
        },
      },
    },
  });

  if (!profile?.nutritionPlan) {
    redirect("/nutrition");
  }

  const dailyGoal = {
    calories: profile.nutritionPlan.dailyCalories,
    protein: profile.nutritionPlan.dailyProtein,
    carbs: profile.nutritionPlan.dailyCarbs,
    fat: profile.nutritionPlan.dailyFats,
    fiber: profile.nutritionPlan.dailyFiber,
    sugar: profile.nutritionPlan.dailySugar,
  };

  const selectedDate = date ? new Date(date) : new Date();

  // Organize foods by meal type
  const organizedFoods = {
    Breakfast: [],
    Lunch: [],
    Dinner: [],
    Snacks: [],
  };

  profile.mealLogs.forEach((mealLog) => {
    if (organizedFoods[mealLog.mealType]) {
      organizedFoods[mealLog.mealType] = mealLog.foodLogs.map((foodLog) => ({
        name: foodLog.name,
        calories: foodLog.calories,
        protein: foodLog.protein,
        carbs: foodLog.carbs,
        fat: foodLog.fats,
        fiber: foodLog.fiber,
        sugar: foodLog.sugar,
        quantity: foodLog.quantity,
        unit: foodLog.unit,
      }));
    }
  });

  // Calculate totals
  const total = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
  };

  profile.mealLogs.forEach((mealLog) => {
    mealLog.foodLogs.forEach((foodLog) => {
      total.calories += foodLog.calories;
      total.protein += foodLog.protein;
      total.carbs += foodLog.carbs;
      total.fat += foodLog.fats;
      total.fiber += foodLog.fiber;
      total.sugar += foodLog.sugar;
    });
  });

  return (
    <NutritionDiaryPageClient
      totals={total}
      initialDate={selectedDate}
      initialFoods={organizedFoods}
      dailyGoal={dailyGoal}
    />
  );
}
