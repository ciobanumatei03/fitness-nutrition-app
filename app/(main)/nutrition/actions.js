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

// Funcție pentru calcularea valorilor nutritive pe baza alimentelor
function calculateMealNutrients(foods) {
  return foods.reduce(
    (total, food) => ({
      calories: Math.round((total.calories + food.calories) * 100) / 100,
      protein: Math.round((total.protein + food.protein) * 100) / 100,
      carbs: Math.round((total.carbs + food.carbs) * 100) / 100,
      fats: Math.round((total.fats + food.fats) * 100) / 100,
      fiber: Math.round((total.fiber + food.fiber) * 100) / 100,
      sugar: Math.round((total.sugar + food.sugar) * 100) / 100,
    }),
    { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0, sugar: 0 }
  );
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
            mealGroup.options.map(async (mealOption) => {
              // Calculez eu valorile nutritive pe baza alimentelor
              const calculatedNutrients = calculateMealNutrients(
                mealOption.foods
              );

              console.log(`📊 ${mealOption.name}:`);
              console.log(
                `  OpenAI: ${mealOption.calories} kcal, ${mealOption.protein}g P, ${mealOption.carbs}g C, ${mealOption.fats}g F`
              );
              console.log(
                `  Calculat: ${calculatedNutrients.calories} kcal, ${calculatedNutrients.protein}g P, ${calculatedNutrients.carbs}g C, ${calculatedNutrients.fats}g F`
              );

              return {
                name: mealOption.name, // ex: "Lunch Option 1"
                // Folosesc valorile CALCULATE, nu pe cele de la OpenAI
                calories: Math.round(calculatedNutrients.calories),
                protein: calculatedNutrients.protein,
                carbs: calculatedNutrients.carbs,
                fats: calculatedNutrients.fats,
                fiber: calculatedNutrients.fiber,
                sugar: calculatedNutrients.sugar,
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
              };
            })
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

    return { success: true };
  } catch (error) {
    console.error("Error logging meal:", error);
    return { success: false, error: "Failed to log meal" };
  }
}
