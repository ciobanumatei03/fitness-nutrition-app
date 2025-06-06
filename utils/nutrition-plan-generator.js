import { NUTRITION_PLAN_PROMPT_TEMPLATE } from "@/lib/constants";

function calculateAge(dob) {
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
}

function buildNutritionPlanPrompt(userProfile) {
  const age = userProfile.dob ? calculateAge(userProfile.dob) : null;

  // Extrage preferințele dietetice din structura nouă
  const dietPreferences = userProfile.preferences?.diet?.preferences || [];
  const dietAllergies = userProfile.preferences?.diet?.allergies || [];

  // Înlocuiește placeholder-urile cu datele utilizatorului
  let personalizedPrompt = NUTRITION_PLAN_PROMPT_TEMPLATE.replace(
    /\{\{sex\}\}/g,
    userProfile.sex || "Nu a fost specificat"
  )
    .replace(/\{\{age\}\}/g, age || "Nu a fost specificată")
    .replace(
      /\{\{countryOfResidence\}\}/g,
      userProfile.countryOfResidence || "Nu a fost specificată"
    )
    .replace(/\{\{height\}\}/g, userProfile.height || "Nu a fost specificată")
    .replace(/\{\{weight\}\}/g, userProfile.weight || "Nu a fost specificată")
    .replace(
      /\{\{goalWeight\}\}/g,
      userProfile.goalWeight || "Nu a fost specificată"
    )
    .replace(
      /\{\{activityLevel\}\}/g,
      userProfile.activityLevel || "Nu a fost specificat"
    )
    .replace(/\{\{goals\}\}/g, JSON.stringify(userProfile.goals || []))
    .replace(
      /\{\{preferences\}\}/g,
      JSON.stringify({
        dietaryPreferences: dietPreferences,
        allergies: dietAllergies,
      })
    )
    .replace(
      /\{\{medicalConditions\}\}/g,
      JSON.stringify(userProfile.medicalConditions || [])
    )
    .replace(/\{\{dailyWaterGoal\}\}/g, userProfile.dailyWaterGoal || 2000);

  return personalizedPrompt;
}

export async function generateNutritionPlan(userProfile, openaiApiKey) {
  const prompt = buildNutritionPlanPrompt(userProfile);

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiApiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4-turbo-preview",
        messages: [
          {
            role: "system",
            content:
              "Ești un expert nutriționist AI. Generează planuri de nutriție personalizate în format JSON exact conform instrucțiunilor.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 4000,
        response_format: { type: "json_object" },
      }),
    });

    if (!response.ok) {
      throw new Error(
        `OpenAI API error: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();
    const nutritionPlan = JSON.parse(data.choices[0].message.content);

    return nutritionPlan;
  } catch (error) {
    console.error("Error generating nutrition plan:", error);
    throw error;
  }
}

export function parseNutritionPlan(plan) {
  const correctedPlan = {
    ...plan,
    dailyCalories: Math.round(parseFloat(plan.dailyCalories) || 0),
    dailyProtein: parseFloat(plan.dailyProtein) || 0,
    dailyCarbs: parseFloat(plan.dailyCarbs) || 0,
    dailyFats: parseFloat(plan.dailyFats) || 0,
    dailyFiber: parseFloat(plan.dailyFiber) || 0,
    dailySugar: parseFloat(plan.dailySugar) || 0,
    meals: plan.meals.map((meal) => ({
      ...meal,
      calories: Math.round(parseFloat(meal.calories) || 0), // Int pentru Prisma
      protein: parseFloat(meal.protein) || 0,
      carbs: parseFloat(meal.carbs) || 0,
      fats: parseFloat(meal.fats) || 0,
      fiber: parseFloat(meal.fiber) || 0,
      sugar: parseFloat(meal.sugar) || 0,
      foods: meal.foods.map((food) => ({
        ...food,
        quantity: parseFloat(food.quantity) || 0,
        calories: parseFloat(food.calories) || 0,
        protein: parseFloat(food.protein) || 0,
        carbs: parseFloat(food.carbs) || 0,
        fats: parseFloat(food.fats) || 0,
        fiber: parseFloat(food.fiber) || 0,
        sugar: parseFloat(food.sugar) || 0,
      })),
    })),
  };

  return correctedPlan;
}

export function validateNutritionPlan(plan) {
  const requiredFields = [
    "name",
    "type",
    "dailyCalories",
    "dailyProtein",
    "dailyCarbs",
    "dailyFats",
    "dailyFiber",
    "dailySugar",
    "meals",
  ];

  const mealRequiredFields = [
    "name",
    "calories",
    "protein",
    "carbs",
    "fats",
    "fiber",
    "sugar",
    "foods",
  ];

  const foodRequiredFields = [
    "name",
    "quantity",
    "unit",
    "calories",
    "protein",
    "carbs",
    "fats",
    "fiber",
    "sugar",
  ];

  // Verifică câmpurile principale
  for (const field of requiredFields) {
    if (!(field in plan)) {
      throw new Error(`Missing required field: ${field}`);
    }
  }

  // Verifică mesele
  if (!Array.isArray(plan.meals) || plan.meals.length === 0) {
    throw new Error("Meals must be a non-empty array");
  }

  for (const meal of plan.meals) {
    for (const field of mealRequiredFields) {
      if (!(field in meal)) {
        throw new Error(`Missing required meal field: ${field}`);
      }
    }

    // Verifică alimentele din fiecare masă
    if (!Array.isArray(meal.foods) || meal.foods.length === 0) {
      throw new Error("Meal foods must be a non-empty array");
    }

    for (const food of meal.foods) {
      for (const field of foodRequiredFields) {
        if (!(field in food)) {
          throw new Error(`Missing required food field: ${field}`);
        }
      }
    }
  }

  return true;
}

export async function createPersonalizedNutritionPlan(
  userProfile,
  openaiApiKey
) {
  try {
    console.log("Generating personalized nutrition plan...");

    const plan = await generateNutritionPlan(userProfile, openaiApiKey);

    validateNutritionPlan(plan);

    const correctedPlan = parseNutritionPlan(plan);

    console.log("Nutrition plan generated successfully!");
    return correctedPlan;
  } catch (error) {
    console.error("Failed to create personalized nutrition plan:", error);
    throw error;
  }
}
