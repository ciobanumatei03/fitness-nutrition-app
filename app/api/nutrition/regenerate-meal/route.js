import { NextResponse } from "next/server";
import {
  regenerateMealOption,
  convertDatabasePlanToRegenerationFormat,
} from "@/app/(main)/nutrition/[type]/details/actions.js";
import { auth } from "../../../auth.js";
import prisma from "../../../../lib/prisma.js";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { mealType, optionIndex, userFeedback } = await request.json();

    if (!mealType || optionIndex === undefined || !userFeedback) {
      return NextResponse.json(
        {
          error: "All fields are required: mealType, optionIndex, userFeedback",
        },
        { status: 400 }
      );
    }

    const validMealTypes = ["Breakfast", "Lunch", "Dinner", "Snack"];
    if (!validMealTypes.includes(mealType)) {
      return NextResponse.json(
        {
          error:
            "The meal type must be one of: Breakfast, Lunch, Dinner, Snack",
        },
        { status: 400 }
      );
    }

    if (optionIndex < 0 || optionIndex >= 3) {
      return NextResponse.json(
        { error: "The option index must be 0, 1 or 2" },
        { status: 400 }
      );
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "User profile not found" },
        { status: 404 }
      );
    }

    const databasePlan = await prisma.customNutritionPlan.findUnique({
      where: { profileId: profile.id },
      include: {
        meals: {
          include: {
            mealFoods: {
              orderBy: { calories: "desc" },
              include: {
                foodItem: true,
              },
            },
          },
        },
      },
    });

    if (!databasePlan) {
      return NextResponse.json(
        { error: "Custom nutrition plan not found" },
        { status: 404 }
      );
    }

    const regenerationPlan = await convertDatabasePlanToRegenerationFormat(
      databasePlan
    );

    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const mealGroup = regenerationPlan.meals.find(
      (meal) => meal.type === mealType
    );
    if (!mealGroup || !mealGroup.options[optionIndex]) {
      return NextResponse.json(
        {
          error: `Option ${optionIndex} for ${mealType} not found`,
        },
        { status: 404 }
      );
    }

    const getOptionNumber = (mealName) => {
      const match = mealName.match(/Option (\d+)/i);
      return match ? parseInt(match[1]) - 1 : 0;
    };

    const mealTypeMapping = {
      Breakfast: ["breakfast", "mic dejun"],
      Lunch: ["lunch", "prânz"],
      Dinner: ["dinner", "cină"],
      Snack: ["snack", "gustări"],
    };

    const searchTerms = mealTypeMapping[mealType];
    const targetMeal = databasePlan.meals.find((meal) => {
      const isCorrectType = searchTerms.some((term) =>
        meal.name.toLowerCase().includes(term.toLowerCase())
      );
      const mealOptionNumber = getOptionNumber(meal.name);
      return isCorrectType && mealOptionNumber === optionIndex;
    });

    if (!targetMeal) {
      return NextResponse.json(
        {
          error: `Meal for ${mealType} option ${optionIndex} not found in database`,
        },
        { status: 404 }
      );
    }

    const result = await regenerateMealOption(
      profile,
      regenerationPlan,
      mealType,
      optionIndex,
      userFeedback,
      openaiApiKey
    );

    const newOption = result.newOption;

    await prisma.mealFood.deleteMany({
      where: { mealId: targetMeal.id },
    });

    console.log("Regenerating meal with new structure...");

    const newMealFoods = newOption.foods.map((food) => {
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
    });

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

    const calculatedNutrients = calculateMealNutrients(newOption.foods);

    const updatedMeal = await prisma.meal.update({
      where: { id: targetMeal.id },
      data: {
        name: newOption.name,
        calories: Math.round(calculatedNutrients.calories),
        protein: calculatedNutrients.protein,
        carbs: calculatedNutrients.carbs,
        fats: calculatedNutrients.fats,
        fiber: calculatedNutrients.fiber,
        sugar: calculatedNutrients.sugar,
        mealFoods: {
          create: newMealFoods,
        },
      },
      include: {
        mealFoods: {
          include: {
            foodItem: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: `Option ${
        optionIndex + 1
      } for ${mealType} has been regenerated successfully`,
      updatedMeal: updatedMeal,
    });
  } catch (error) {
    console.error("Error regenerating meal:", error);

    if (error.message.includes("OpenAI API error")) {
      return NextResponse.json(
        { error: "Error communicating with OpenAI. Try again." },
        { status: 503 }
      );
    }

    if (error.message.includes("nu este un JSON valid")) {
      return NextResponse.json(
        { error: "The generated response is not valid. Try again." },
        { status: 500 }
      );
    }

    if (error.message.includes("is not valid")) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Internal error regenerating meal" },
      { status: 500 }
    );
  }
}
