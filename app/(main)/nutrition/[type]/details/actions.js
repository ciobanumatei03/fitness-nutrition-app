"use server";

import { calculateAge } from "@/utils/generate-nutrition-plan";

export async function convertDatabasePlanToRegenerationFormat(databasePlan) {
  const getOptionNumber = (mealName) => {
    const match = mealName.match(/Option (\d+)/i);
    return match ? parseInt(match[1]) : 0;
  };

  const groupedMeals = {
    breakfast: databasePlan.meals
      .filter(
        (meal) =>
          meal.name.toLowerCase().includes("breakfast") ||
          meal.name.toLowerCase().includes("mic dejun")
      )
      .sort((a, b) => getOptionNumber(a.name) - getOptionNumber(b.name)),
    lunch: databasePlan.meals
      .filter(
        (meal) =>
          meal.name.toLowerCase().includes("lunch") ||
          meal.name.toLowerCase().includes("prânz")
      )
      .sort((a, b) => getOptionNumber(a.name) - getOptionNumber(b.name)),
    dinner: databasePlan.meals
      .filter(
        (meal) =>
          meal.name.toLowerCase().includes("dinner") ||
          meal.name.toLowerCase().includes("cină")
      )
      .sort((a, b) => getOptionNumber(a.name) - getOptionNumber(b.name)),
    snacks: databasePlan.meals
      .filter(
        (meal) =>
          meal.name.toLowerCase().includes("snack") ||
          meal.name.toLowerCase().includes("gustări")
      )
      .sort((a, b) => getOptionNumber(a.name) - getOptionNumber(b.name)),
  };

  const meals = [];

  if (groupedMeals.breakfast.length > 0) {
    meals.push({
      type: "Breakfast",
      options: groupedMeals.breakfast.map((meal) => ({
        name: meal.name,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fats: meal.fats,
        fiber: meal.fiber,
        sugar: meal.sugar,
        foods: meal.mealFoods.map((mealFood) => ({
          name: mealFood.name,
          quantity: mealFood.quantity,
          unit: mealFood.unit,
          calories: mealFood.calories,
          protein: mealFood.protein,
          carbs: mealFood.carbs,
          fats: mealFood.fats,
          fiber: mealFood.fiber,
          sugar: mealFood.sugar,
          ingredients: mealFood.ingredients || [],
        })),
      })),
    });
  }

  if (groupedMeals.lunch.length > 0) {
    meals.push({
      type: "Lunch",
      options: groupedMeals.lunch.map((meal) => ({
        name: meal.name,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fats: meal.fats,
        fiber: meal.fiber,
        sugar: meal.sugar,
        foods: meal.mealFoods.map((mealFood) => ({
          name: mealFood.name,
          quantity: mealFood.quantity,
          unit: mealFood.unit,
          calories: mealFood.calories,
          protein: mealFood.protein,
          carbs: mealFood.carbs,
          fats: mealFood.fats,
          fiber: mealFood.fiber,
          sugar: mealFood.sugar,
          ingredients: mealFood.ingredients || [],
        })),
      })),
    });
  }

  if (groupedMeals.dinner.length > 0) {
    meals.push({
      type: "Dinner",
      options: groupedMeals.dinner.map((meal) => ({
        name: meal.name,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fats: meal.fats,
        fiber: meal.fiber,
        sugar: meal.sugar,
        foods: meal.mealFoods.map((mealFood) => ({
          name: mealFood.name,
          quantity: mealFood.quantity,
          unit: mealFood.unit,
          calories: mealFood.calories,
          protein: mealFood.protein,
          carbs: mealFood.carbs,
          fats: mealFood.fats,
          fiber: mealFood.fiber,
          sugar: mealFood.sugar,
          ingredients: mealFood.ingredients || [],
        })),
      })),
    });
  }

  if (groupedMeals.snacks.length > 0) {
    meals.push({
      type: "Snack",
      options: groupedMeals.snacks.map((meal) => ({
        name: meal.name,
        calories: meal.calories,
        protein: meal.protein,
        carbs: meal.carbs,
        fats: meal.fats,
        fiber: meal.fiber,
        sugar: meal.sugar,
        foods: meal.mealFoods.map((mealFood) => ({
          name: mealFood.name,
          quantity: mealFood.quantity,
          unit: mealFood.unit,
          calories: mealFood.calories,
          protein: mealFood.protein,
          carbs: mealFood.carbs,
          fats: mealFood.fats,
          fiber: mealFood.fiber,
          sugar: mealFood.sugar,
          ingredients: mealFood.ingredients || [],
        })),
      })),
    });
  }

  return {
    name: databasePlan.name,
    type: databasePlan.type,
    dailyCalories: databasePlan.dailyCalories,
    dailyProtein: databasePlan.dailyProtein,
    dailyCarbs: databasePlan.dailyCarbs,
    dailyFats: databasePlan.dailyFats,
    dailyFiber: databasePlan.dailyFiber,
    dailySugar: databasePlan.dailySugar,
    meals,
  };
}

export async function regenerateMealOption(
  userProfile,
  currentPlan,
  mealType,
  optionIndex,
  userFeedback,
  openaiApiKey
) {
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

  const age = calculateAge(userProfile.dob);
  const dietPreferences = userProfile.preferences?.diet?.preferences || [];
  const allergies = userProfile.preferences?.allergies || [];

  const allAllergies = [...new Set([...allergies])];

  const currentMeal = currentPlan.meals.find((meal) => meal.type === mealType);
  if (!currentMeal) {
    throw new Error(`Masa de tip ${mealType} nu a fost găsită în plan`);
  }

  const currentOption = currentMeal.options[optionIndex];
  if (!currentOption) {
    throw new Error(
      `Opțiunea ${optionIndex} nu există pentru masa ${mealType}`
    );
  }

  const prompt = `
    You are an AI nutritionist. Regenerate a meal option from the personalized nutrition plan based on user feedback.
    
    ## User data:
    - Sex: ${userProfile.sex}
    - Age: ${age}
    - Country: ${userProfile.countryOfResidence}
    - Height: ${userProfile.height} cm
    - Weight: ${userProfile.weight} kg
    - Target: ${userProfile.goalWeight} kg
    - Activity level: ${userProfile.activityLevel}
    - Goals: ${JSON.stringify(userProfile.goals || [])}
    - Preferences and allergies:
      -diet: ${JSON.stringify(dietPreferences)}
      -allergies: ${JSON.stringify(allAllergies)}
    - Medical conditions: ${JSON.stringify(userProfile.medicalConditions || [])}
    
    ## Current plan (for context):
    Daily calories: ${currentPlan.dailyCalories}
    Daily protein: ${currentPlan.dailyProtein}g
    Daily carbs: ${currentPlan.dailyCarbs}g
    Daily fats: ${currentPlan.dailyFats}g
    
    ## Meal to regenerate:
    Meal type: ${mealType}
    Current option: ${JSON.stringify(currentOption)}
    
    ## User feedback:
    ${userFeedback}
    
    ## FOOD STRUCTURE RULES:
    - Each food item should be a simple, individual ingredient or prepared food
    - For complex dishes (like salads, omelettes, smoothies), break them down into individual ingredients
    - Example: Instead of "Caesar Salad", use separate items: "Romaine lettuce", "Chicken breast", "Croutons", "Caesar dressing"
    - Each food item must have accurate nutritional values for the specified quantity
    - Use realistic quantities and nutritional values per 100g/ml
    - For complex foods, you can include an "ingredients" array with detailed breakdown
    - Ingredients are for reference only and don't affect meal-level calculations
    
    ## General instructions:
    - Generate ONLY a new option for meal type "${mealType}" to replace the current option
    - Consider user feedback and avoid mentioned issues
    - Strictly respect user profile, allergies and preferences
    - ABSOLUTELY FORBIDDEN: Do not include any food containing allergens from the allergy list
    - MANDATORY: The option name must remain EXACTLY "${
      currentOption.name
    }" (keep the original name)
    - Nutritional values must be balanced for the meal type
    - DO NOT recommend anything related to allergies or that would aggravate medical conditions
    - Foods should be in English

    ## MEAL TYPE SPECIFIC GUIDELINES:
    ${
      mealType === "Breakfast"
        ? `
    - BREAKFAST: Focus on energizing foods like cereals, bread, eggs, dairy, fruits, nuts
    - Avoid heavy proteins like large meat portions
    - Include fiber-rich foods and healthy carbs
    - Typical breakfast foods: oatmeal, yogurt, eggs, toast, fruits, nuts, smoothies`
        : ""
    }
    
    ${
      mealType === "Lunch"
        ? `
    - LUNCH: Main meal with balanced proteins, carbs, and vegetables
    - Include lean proteins (chicken, fish, legumes), complex carbs, and vegetables
    - Moderate portion sizes
    - Typical lunch foods: salads, sandwiches, soups, grilled meats, rice/pasta dishes`
        : ""
    }
    
    ${
      mealType === "Dinner"
        ? `
    - DINNER: Lighter meal, focus on proteins and vegetables
    - Avoid heavy carbs and large portions
    - Include lean proteins and non-starchy vegetables
    - Typical dinner foods: grilled fish, chicken, salads, vegetable dishes, light soups`
        : ""
    }
    
    ${
      mealType === "Snack"
        ? `
    - SNACK: Light, quick, and nutritious between meals
    - Focus on small portions, easy to eat foods
    - Avoid heavy proteins like large meat portions or complex dishes
    - Typical snack foods: fruits, nuts, yogurt, smoothies, protein bars, small portions of cheese, hummus with vegetables
    - Keep it simple and snack-appropriate`
        : ""
    }
    
    ## CRITICAL ALLERGIES - CHECK EVERY FOOD:
    User allergies: ${JSON.stringify(allAllergies)}
    - Check EVERY food that it does NOT contain any of these allergens
    - If you have doubts about a food, DO NOT include it
    - Use safe alternatives for all mentioned allergies
    
    ## IMPORTANT - Food selection:
    - Use simple, individual food items (proteins, cereals, vegetables, fruits, dairy, nuts)
    - For complex dishes, break them down into individual ingredients
    - Example: Instead of "Caesar Salad", use: "Romaine lettuce", "Chicken breast", "Croutons", "Caesar dressing"
    - MANDATORY: Choose VARIED and DIVERSE foods - avoid repeating the same foods
    - Consider user feedback to diversify options
    - Use foods specific to ${userProfile.countryOfResidence}
    - Combine different textures, colors and nutritional sources
    ${
      mealType === "Snack"
        ? `
    - SNACK-SPECIFIC: Choose light, quick foods suitable for between meals
    - Avoid heavy proteins like large meat portions, complex dishes, or full meals
    - Focus on: fruits, nuts, yogurt, protein bars, small cheese portions, hummus, smoothies
    - Keep portions small and snack-appropriate`
        : ""
    }
    
    ## Response format (ONLY for one option):
    {
      "name": "${currentOption.name}",
      "foods": [
        {
          "name": string,
          "quantity": number,
          "unit": string,
          "calories": number,
          "protein": number,
          "carbs": number,
          "fats": number,
          "fiber": number,
          "sugar": number,
          "ingredients": [
            {
              "name": string,
              "quantity": number,
              "unit": string,
              "calories": number,
              "protein": number,
              "carbs": number,
              "fats": number,
              "fiber": number,
              "sugar": number
            }
          ]
        }
      ]
    }`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${openaiApiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content:
            "Ești un nutriționist AI. Generează o opțiune de masă personalizată în format JSON strict și valid, fără explicații, fără comentarii. Respectă cu strictețe profilul utilizatorului și feedback-ul primit.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.85,
      max_tokens: 2000,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    throw new Error(
      `OpenAI API error: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();
  let newOption;

  try {
    newOption = JSON.parse(data.choices[0].message.content);
  } catch (error) {
    throw new Error("Răspunsul OpenAI nu este un JSON valid");
  }

  const calculatedNutrients = calculateMealNutrients(newOption.foods);

  newOption.calories = Math.round(calculatedNutrients.calories);
  newOption.protein = calculatedNutrients.protein;
  newOption.carbs = calculatedNutrients.carbs;
  newOption.fats = calculatedNutrients.fats;
  newOption.fiber = calculatedNutrients.fiber;
  newOption.sugar = calculatedNutrients.sugar;

  const updatedPlan = { ...currentPlan };
  const mealIndex = updatedPlan.meals.findIndex(
    (meal) => meal.type === mealType
  );
  updatedPlan.meals[mealIndex].options[optionIndex] = newOption;

  return {
    success: true,
    updatedPlan,
    newOption,
    message: `Opțiunea ${
      optionIndex + 1
    } pentru ${mealType} a fost regenerată cu succes`,
  };
}
