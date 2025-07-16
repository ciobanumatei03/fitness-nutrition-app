"use server";

export async function calculateAge(dob) {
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

export async function generatePersonalizedFoodList(
  userProfile,
  openaiApiKey,
  nutritionPlan = null,
  currentFoodList = null
) {
  const age = await calculateAge(userProfile.dob);
  const dietPreferences = userProfile.preferences?.diet?.preferences || [];
  const dietAllergies = userProfile.preferences?.diet?.allergies || [];

  const currentFoodNames = currentFoodList
    ? {
        breakfast:
          currentFoodList.breakfastFoods?.map((food) => food.name) || [],
        lunch: currentFoodList.lunchFoods?.map((food) => food.name) || [],
        dinner: currentFoodList.dinnerFoods?.map((food) => food.name) || [],
        snack: currentFoodList.snackFoods?.map((food) => food.name) || [],
      }
    : null;

  const prompt = `
    You are an AI nutritionist. Generate a personalized list of allowed foods for a user, organized by meal types, in strict JSON format, without explanations.
    
    ## User Data:
    - Sex: ${userProfile.sex}
    - Age: ${age}
    - Country: ${userProfile.countryOfResidence}
    - Height: ${userProfile.height} cm
    - Weight: ${userProfile.weight} kg
    - Target Weight: ${userProfile.goalWeight} kg
    - Activity Level: ${userProfile.activityLevel}
    - Goals: ${JSON.stringify(userProfile.goals || [])}
    - Preferences and Allergies: ${JSON.stringify({
      Diet_Preferences: dietPreferences,
      Allergies: dietAllergies,
    })}
    - Medical Conditions: ${JSON.stringify(userProfile.medicalConditions || [])}
    
    ${
      currentFoodNames
        ? `## CURRENT FOOD LIST (AVOID THESE FOODS):
    - Breakfast foods to avoid: ${currentFoodNames.breakfast.join(", ")}
    - Lunch foods to avoid: ${currentFoodNames.lunch.join(", ")}
    - Dinner foods to avoid: ${currentFoodNames.dinner.join(", ")}
    - Snack foods to avoid: ${currentFoodNames.snack.join(", ")}
    
    CRITICAL: Generate COMPLETELY DIFFERENT foods. DO NOT repeat any foods from the current list above.`
        : ""
    }
    
    ${
      nutritionPlan
        ? `## Current Nutrition Plan Context:
    - Plan Name: ${nutritionPlan.name}
    - Plan Type: ${nutritionPlan.type}
    - Daily Calories: ${nutritionPlan.dailyCalories} kcal
    - Daily Protein: ${nutritionPlan.dailyProtein}g
    - Daily Carbs: ${nutritionPlan.dailyCarbs}g
    - Daily Fats: ${nutritionPlan.dailyFats}g
    - Daily Fiber: ${nutritionPlan.dailyFiber}g
    - Daily Sugar: ${nutritionPlan.dailySugar}g
    
    IMPORTANT: Foods in the list must perfectly match this nutrition plan. Consider calorie values and macronutrient distribution when choosing foods.`
        : ""
    }
    
    ## Instructions:
    - Generate lists of allowed foods for: Breakfast, Lunch, Dinner, Snack
    - Each list should contain 15-20 EXTREMELY VARIED and nutritious foods
    - MANDATORY: Choose DIVERSE and NON-REPETITIVE foods - avoid monotony
    - CRITICAL: If a current food list is provided, generate COMPLETELY DIFFERENT foods
    - Strictly respect allergies and dietary preferences
    - DO NOT INCLUDE foods that could aggravate medical conditions
    - Foods should be available in ${userProfile.countryOfResidence}
    - Food names in English
    - Include nutritional information for standard quantity (per 100g)
    - Organize foods into logical categories for each meal type
    - Combine different textures, colors, and nutritional sources for maximum diversity
    - Use both common and less known foods for variety
    - Focus on regional and seasonal foods from ${
      userProfile.countryOfResidence
    }
    - Include traditional and modern food options
    
    ## CRITICAL NUTRITIONAL ACCURACY RULES:
    - Use REALISTIC and ACCURATE nutritional values per 100g
    - Calories MUST be calculated correctly
    - Common food examples with correct values:
    - NEVER provide unrealistic values
    - Ensure all values are scientifically accurate and consistent
    ${
      nutritionPlan
        ? `- ESSENTIAL: Choose foods that match the current nutrition but add variety plan (${nutritionPlan.dailyCalories} kcal, ${nutritionPlan.dailyProtein}g protein)
    - For weight loss plans: prioritize low-calorie density and satiating foods
    - For muscle gain plans: include more calorie-dense and protein-rich foods
    - Respect the macronutrient distribution from the current plan`
        : ""
    }
    
    ## Response Format:
    {
      "breakfastFoods": [
        {
          "name": string,
          "category": string, 
          "calories": number, 
          "protein": number,
          "carbs": number,
          "fats": number,
          "fiber": number,
          "sugar": number,
          "servingSize": number, 
          "benefits": string 
        }
      ],
      "lunchFoods": [
        {
          "name": string,
          "category": string, 
          "calories": number,
          "protein": number,
          "carbs": number,
          "fats": number,
          "fiber": number,
          "sugar": number,
          "servingSize": number,
          "benefits": string
        }
      ],
      "dinnerFoods": [
        {
          "name": string,
          "category": string,
          "calories": number,
          "protein": number,
          "carbs": number,
          "fats": number,
          "fiber": number,
          "sugar": number,
          "servingSize": number,
          "benefits": string
        }
      ],
      "snackFoods": [
        {
          "name": string,
          "category": string, 
          "calories": number,
          "protein": number,
          "carbs": number,
          "fats": number,
          "fiber": number,
          "sugar": number,
          "servingSize": number,
          "benefits": string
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
            "You are an AI nutritionist. Generate personalized lists of allowed foods in strict and valid JSON format, without explanations, without comments. Strictly respect user allergies and preferences.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 8000,
      response_format: { type: "json_object" },
    }),
  });
  console.log("prompt trimis ai", prompt);
  if (!response.ok) {
    throw new Error(
      `OpenAI API error: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}
