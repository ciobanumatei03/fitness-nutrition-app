"use server";

import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { generateFullNutritionPlan } from "@/utils/generate-nutrition-plan";
import { revalidatePath } from "next/cache";

async function savePlanToDatabase(generatedPlan, profileId) {
  function calculateMealNutrients(foods) {
    return foods.reduce(
      (acc, food) => ({
        calories: acc.calories + (food.calories || 0),
        protein: acc.protein + (food.protein || 0),
        carbs: acc.carbs + (food.carbs || 0),
        fats: acc.fats + (food.fats || 0),
        fiber: acc.fiber + (food.fiber || 0),
        sugar: acc.sugar + (food.sugar || 0),
      }),
      { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0, sugar: 0 }
    );
  }

  console.log("Saving nutrition plan to database...");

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
        create: generatedPlan.meals.flatMap((mealGroup) =>
          mealGroup.options.map((mealOption) => {
            const calculatedNutrients = calculateMealNutrients(
              mealOption.foods
            );

            return {
              name: mealOption.name,
              calories: Math.round(calculatedNutrients.calories),
              protein: calculatedNutrients.protein,
              carbs: calculatedNutrients.carbs,
              fats: calculatedNutrients.fats,
              fiber: calculatedNutrients.fiber,
              sugar: calculatedNutrients.sugar,
              mealFoods: {
                create: mealOption.foods.map((food) => {
                  return {
                    name: food.name,
                    quantity: food.quantity,
                    unit: food.unit,
                    calories: food.calories || 0,
                    protein: food.protein || 0,
                    carbs: food.carbs || 0,
                    fats: food.fats || 0,
                    fiber: food.fiber || 0,
                    sugar: food.sugar || 0,

                    ingredients: food.ingredients || [],
                  };
                }),
              },
            };
          })
        ),
      },
    },
  });

  console.log("Plan saved successfully:", createdPlan.id);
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

export async function logMealAction(formData, date) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Not authenticated" };
  }

  try {
    const mealType = formData.get("mealType");
    const foodsJson = formData.get("foods");

    if (!mealType || !foodsJson) {
      return { success: false, error: "Invalid meal data" };
    }

    const foods = JSON.parse(foodsJson);

    if (!foods || foods.length === 0) {
      return { success: false, error: "No foods selected" };
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return { success: false, error: "Profile not found" };
    }

    const today = date ? new Date(date) : new Date();
    today.setHours(0, 0, 0, 0);

    let mealLog = await prisma.mealLog.findFirst({
      where: {
        profileId: profile.id,
        date: today,
        mealType: mealType,
      },
    });

    if (!mealLog) {
      mealLog = await prisma.mealLog.create({
        data: {
          profileId: profile.id,
          date: today,
          mealType: mealType,
        },
      });
    }

    const foodLogs = foods.map((food) => ({
      mealLogId: mealLog.id,
      foodItemId: food.isCustom && food.foodId ? String(food.foodId) : null,
      name: food.name,
      quantity: parseFloat(food.servingSize),
      unit: food.servingUnit,
      calories: parseFloat(food.calories),
      protein: parseFloat(food.protein),
      carbs: parseFloat(food.carbs),
      fats: parseFloat(food.fats),
      fiber: parseFloat(food.fiber || 0),
      sugar: parseFloat(food.sugar || 0),
    }));

    await prisma.foodLog.createMany({
      data: foodLogs,
    });

    revalidatePath("/nutrition/diary");
    revalidatePath("/nutrition/analytics");

    return { success: true };
  } catch (error) {
    console.error("Error logging meal:", error);
    return { success: false, error: "Failed to log meal" };
  }
}
