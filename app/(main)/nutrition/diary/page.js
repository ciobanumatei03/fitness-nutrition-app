import NutritionDiaryPageClient from "./diary-page-client";
import prisma from "@/lib/prisma";

export default async function NutritionDiaryPage({ searchParams }) {
  const { id } = await searchParams;
  const profile = await prisma.profile.findUnique({
    where: { id: id },
    select: {
      nutritionPlan: {
        select: {
          dailyProtein: true,
          dailyCarbs: true,
          dailyFats: true,
        },
      },
    },
  });

  const dailyGoal = {
    protein: profile.nutritionPlan.dailyProtein,
    carbs: profile.nutritionPlan.dailyCarbs,
    fat: profile.nutritionPlan.dailyFats,
  };

  const today = new Date();
  const daySample = today.getDate() % 2 == 0;

  const sampleFoods = daySample
    ? {
        Breakfast: [
          {
            name: "Oatmeal with fruits",
            calories: 320,
            protein: 8,
            carbs: 56,
            fat: 6,
          },
          {
            name: "Greek yogurt",
            calories: 150,
            protein: 15,
            carbs: 8,
            fat: 5,
          },
        ],
        Lunch: [
          {
            name: "Grilled chicken salad",
            calories: 450,
            protein: 35,
            carbs: 20,
            fat: 15,
          },
        ],
        Dinner: [
          {
            name: "Salmon with vegetables",
            calories: 520,
            protein: 40,
            carbs: 25,
            fat: 22,
          },
        ],
        Snacks: [
          { name: "Apple", calories: 95, protein: 0, carbs: 25, fat: 0 },
          { name: "Mixed nuts", calories: 170, protein: 5, carbs: 7, fat: 15 },
        ],
      }
    : {
        Breakfast: [],
        Lunch: [],
        Dinner: [],
        Snacks: [],
      };

  const total = { calories: 0, protein: 0, carbs: 0, fat: 0 };

  Object.values(sampleFoods).forEach((meal) =>
    meal.forEach((food) => {
      total.calories += food.calories;
      total.protein += food.protein;
      total.carbs += food.carbs;
      total.fat += food.fat;
    })
  );

  return (
    <NutritionDiaryPageClient
      totals={total}
      initialDate={today}
      initialFoods={sampleFoods}
      dailyGoal={dailyGoal}
    />
  );
}
