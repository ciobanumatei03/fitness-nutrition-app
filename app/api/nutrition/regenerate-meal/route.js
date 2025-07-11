import { NextResponse } from "next/server";
import {
  regenerateMealOption,
  convertDatabasePlanToRegenerationFormat,
} from "@/app/(main)/nutrition/[type]/details/actions.js";
import { auth } from "../../../auth.js";
import prisma from "../../../../lib/prisma.js";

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
          error:
            "Toate câmpurile sunt obligatorii: mealType, optionIndex, userFeedback",
        },
        { status: 400 }
      );
    }

    const validMealTypes = ["Breakfast", "Lunch", "Dinner", "Snack"];
    if (!validMealTypes.includes(mealType)) {
      return NextResponse.json(
        {
          error:
            "Tipul de masă trebuie să fie unul dintre: Breakfast, Lunch, Dinner, Snack",
        },
        { status: 400 }
      );
    }

    if (optionIndex < 0 || optionIndex >= 3) {
      return NextResponse.json(
        { error: "Indexul opțiunii trebuie să fie 0, 1 sau 2" },
        { status: 400 }
      );
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Profilul utilizatorului nu a fost găsit" },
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
        { error: "Planul personalizat nu a fost găsit" },
        { status: 404 }
      );
    }

    const regenerationPlan =
      convertDatabasePlanToRegenerationFormat(databasePlan);

    const openaiApiKey = process.env.OPENAI_API_KEY;
    if (!openaiApiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY nu este configurat" },
        { status: 500 }
      );
    }

    const mealGroup = regenerationPlan.meals.find(
      (meal) => meal.type === mealType
    );
    if (!mealGroup || !mealGroup.options[optionIndex]) {
      return NextResponse.json(
        {
          error: `Opțiunea ${optionIndex} pentru ${mealType} nu a fost găsită`,
        },
        { status: 404 }
      );
    }

    const mealTypeMapping = {
      Breakfast: ["breakfast", "mic dejun"],
      Lunch: ["lunch", "prânz"],
      Dinner: ["dinner", "cină"],
      Snack: ["snack", "gustări"],
    };

    const searchTerms = mealTypeMapping[mealType];
    const targetMeal = databasePlan.meals.find((meal, index) => {
      const isCorrectType = searchTerms.some((term) =>
        meal.name.toLowerCase().includes(term.toLowerCase())
      );
      const isCorrectIndex =
        databasePlan.meals
          .filter((m) =>
            searchTerms.some((term) =>
              m.name.toLowerCase().includes(term.toLowerCase())
            )
          )
          .indexOf(meal) === optionIndex;
      return isCorrectType && isCorrectIndex;
    });

    if (!targetMeal) {
      return NextResponse.json(
        {
          error: `Masa pentru ${mealType} opțiunea ${optionIndex} nu a fost găsită în baza de date`,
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

    const newMealFoods = await Promise.all(
      newOption.foods.map(async (food) => {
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
    );

    const calculatedNutrients = newOption.foods.reduce(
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

    console.log(`📊 Regenerare ${newOption.name}:`);
    console.log(
      `  OpenAI: ${newOption.calories} kcal, ${newOption.protein}g P, ${newOption.carbs}g C, ${newOption.fats}g F`
    );
    console.log(
      `  Calculat: ${calculatedNutrients.calories} kcal, ${calculatedNutrients.protein}g P, ${calculatedNutrients.carbs}g C, ${calculatedNutrients.fats}g F`
    );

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
      message: `Opțiunea ${
        optionIndex + 1
      } pentru ${mealType} a fost regenerată cu succes`,
      updatedMeal: updatedMeal,
    });
  } catch (error) {
    console.error("Eroare la regenerarea mesei:", error);

    if (error.message.includes("OpenAI API error")) {
      return NextResponse.json(
        { error: "Eroare la comunicarea cu OpenAI. Încearcă din nou." },
        { status: 503 }
      );
    }

    if (error.message.includes("nu este un JSON valid")) {
      return NextResponse.json(
        { error: "Răspunsul generat nu este valid. Încearcă din nou." },
        { status: 500 }
      );
    }

    if (error.message.includes("nu este validă")) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Eroare internă la regenerarea mesei" },
      { status: 500 }
    );
  }
}
