import NutritionDiaryPageClient from "./diary-page-client";
import prisma from "@/lib/prisma";
import { auth } from "@/app/auth";
import { redirect } from "next/navigation";

export default async function NutritionDiaryPage({ searchParams }) {
  const session = await auth();
  const { date } = await searchParams;
  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: {
      nutritionPlan: {
        select: {
          dailyProtein: true,
          dailyCarbs: true,
          dailyFats: true,
          dailyFiber: true,
          dailySugar: true,
        },
      },
    },
  });

  if (!profile?.nutritionPlan) {
    redirect("/nutrition");
  }

  const dailyGoal = {
    protein: profile.nutritionPlan.dailyProtein,
    carbs: profile.nutritionPlan.dailyCarbs,
    fat: profile.nutritionPlan.dailyFats,
    fiber: profile.nutritionPlan.dailyFiber,
    sugar: profile.nutritionPlan.dailySugar,
  };

  const selectedDate = date ? new Date(date) : new Date();
  const daySample = selectedDate.getDate() % 2 === 0;

  const sampleFoods = daySample
    ? {
        Breakfast: [
          {
            name: "Oatmeal with fruits",
            calories: 320,
            protein: 8,
            carbs: 56,
            fat: 6,
            fiber: 8,
            sugar: 12,
          },
          {
            name: "Greek yogurt",
            calories: 150,
            protein: 15,
            carbs: 8,
            fat: 5,
            fiber: 0,
            sugar: 6,
          },
        ],
        Lunch: [
          {
            name: "Grilled chicken salad",
            calories: 450,
            protein: 35,
            carbs: 20,
            fat: 15,
            fiber: 5,
            sugar: 3,
          },
        ],
        Dinner: [
          {
            name: "Salmon with vegetables",
            calories: 520,
            protein: 40,
            carbs: 25,
            fat: 22,
            fiber: 6,
            sugar: 4,
          },
        ],
        Snacks: [
          {
            name: "Apple",
            calories: 95,
            protein: 0,
            carbs: 25,
            fat: 0,
            fiber: 4,
            sugar: 19,
          },
          {
            name: "Mixed nuts",
            calories: 170,
            protein: 5,
            carbs: 7,
            fat: 15,
            fiber: 3,
            sugar: 2,
          },
        ],
      }
    : {
        Breakfast: [],
        Lunch: [],
        Dinner: [],
        Snacks: [],
      };

  const total = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
  };

  Object.values(sampleFoods).forEach((meal) =>
    meal.forEach((food) => {
      total.calories += food.calories;
      total.protein += food.protein;
      total.carbs += food.carbs;
      total.fat += food.fat;
      total.fiber += food.fiber;
      total.sugar += food.sugar;
    })
  );

  return (
    <NutritionDiaryPageClient
      totals={total}
      initialDate={selectedDate}
      initialFoods={sampleFoods}
      dailyGoal={dailyGoal}
    />
  );
}
