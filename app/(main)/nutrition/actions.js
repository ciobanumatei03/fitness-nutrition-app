"use server";

import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { generateFullNutritionPlan } from "@/utils/generate-plan-modular";
import { revalidatePath } from "next/cache";

async function getOrCreateFoodItem(food) {
  let item = await prisma.foodItem.findFirst({
    where: { name: { equals: food.name, mode: "insensitive" } },
  });

  if (item) return item;

  return await prisma.foodItem.create({
    data: {
      name: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fats: food.fats,
      fiber: food.fiber,
      sugar: food.sugar,
    },
  });
}

async function savePlanToDatabase(generatedPlan, profileId) {
  const createdPlan = await prisma.customNutritionPlan.create({
    data: {
      name: generatedPlan.name || "Personalized Plan",
      type: "custom",
      imageUrl: generatedPlan.imageUrl || "/images/personalized.png",
      dailyCalories: generatedPlan.dailyCalories,
      dailyProtein: generatedPlan.dailyProtein,
      dailyCarbs: generatedPlan.dailyCarbs,
      dailyFats: generatedPlan.dailyFats,
      dailyFiber: generatedPlan.dailyFiber,
      dailySugar: generatedPlan.dailySugar,
      profileId: profileId,
      meals: {
        create: await Promise.all(
          generatedPlan.meals.flatMap((mealGroup) =>
            mealGroup.options.map(async (mealOption) => ({
              name: mealOption.name, // ex: "Lunch Option 1"
              calories: mealOption.calories,
              protein: mealOption.protein,
              carbs: mealOption.carbs,
              fats: mealOption.fats,
              fiber: mealOption.fiber,
              sugar: mealOption.sugar,
              mealFoods: {
                create: await Promise.all(
                  mealOption.foods.map(async (food) => {
                    const foodItem = await getOrCreateFoodItem(food);
                    return {
                      name: food.name,
                      quantity: food.quantity,
                      unit: food.unit,
                      calories: food.calories,
                      protein: food.protein,
                      carbs: food.carbs,
                      fats: food.fats,
                      fiber: food.fiber,
                      sugar: food.sugar,
                      foodItem: { connect: { id: foodItem.id } },
                    };
                  })
                ),
              },
            }))
          )
        ),
      },
    },
  });

  return createdPlan;
}

export async function generatePersonalizedPlan() {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: { customNutritionPlan: true },
  });

  if (!profile) {
    throw new Error("Please complete your profile first");
  }

  if (profile.customNutritionPlan) {
    throw new Error("You already have a custom nutrition plan");
  }

  const openaiApiKey = process.env.OPENAI_API_KEY;

  if (!openaiApiKey) {
    throw new Error("OpenAI API key not configured");
  }

  console.log(
    "Generating personalized nutrition plan for user:",
    session.user.id
  );

  try {
    const nutritionPlan = await generateFullNutritionPlan(
      profile,
      openaiApiKey
    );

    console.log("AI plan generated successfully");

    const savedPlan = await savePlanToDatabase(nutritionPlan, profile.id);

    console.log("Plan saved to database:", savedPlan.id);

    revalidatePath("/nutrition");
    revalidatePath("/");

    redirect("/nutrition/custom/details");
  } catch (error) {
    if (error.message === "NEXT_REDIRECT") {
      throw error;
    }

    console.error("Error generating nutrition plan:", error);
    throw new Error(`Failed to generate plan: ${error.message}`);
  }
}
