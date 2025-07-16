import { calculateBMR, calculateTDEE } from "@/lib/tdee";

export function calculateAge(dob) {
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

export async function generateFullNutritionPlan(userProfile, openaiApiKey) {
  const age = calculateAge(userProfile.dob);
  const dietPreferences = userProfile.preferences?.diet?.preferences || [];

  const allergies = userProfile.preferences.allergies || [];

  const allAllergies = [...new Set([...allergies])];

  const bmr = calculateBMR(
    userProfile.weight,
    userProfile.height,
    age,
    userProfile.sex
  );
  const tdee = calculateTDEE(bmr, userProfile.activityLevel);

  const prompt = `
  You are an expert AI nutritionist. Generate an EXTREMELY PERSONALIZED and DIVERSE nutrition plan in strict JSON format.
  
  ## COMPLETE user data:
  - Sex: ${userProfile.sex} | Age: ${age} years
  - Country: ${userProfile.countryOfResidence} 
  - Physical: ${userProfile.height}cm, current weight: ${
    userProfile.weight
  }kg → goal weight: ${userProfile.goalWeight}kg
  - This is my current activity level: ${userProfile.activityLevel}
  - These are my goals: ${JSON.stringify(userProfile.goals)}
  - These are my dietary preferences: ${JSON.stringify(dietPreferences)}
  - These are my allergies: ${JSON.stringify(allAllergies)}
  - These are my medical conditions: ${JSON.stringify(
    userProfile.medicalConditions
  )}
  
  ## EXACT METABOLIC CALCULATIONS (calculated by system):
  - BMR: ${Math.round(bmr)} kcal (Mifflin-St Jeor formula)
  - TDEE: ${tdee} kcal (with activity factor)
  
  ## INTELLIGENT PERSONALIZATION:
   Analyze ALL user data and decide yourself:
  - Optimal macronutrient distribution
  - Foods suitable for goals
  - Adaptations for dietary preferences
  - Restrictions for allergies
  - Modifications for medical conditions
  - Suitable culinary styles
  
  ## CRITICAL REQUIREMENTS:
   CALCULATE optimal personalized distribution:
  - dailyProtein: number in grams
  - dailyCarbs: number in grams
  - dailyFats: number in grams
  - dailyFiber: number in grams (25-35g)
  - dailySugar: number in grams (<50g)
  - VERY IMPORTANT: The sum of any meal option combinations must be equal or a bit higher than the daily required values
  - The proportions of the nutrients in breakfast lunch and dinner must be balanced and echilibrated
  
  ## MAXIMUM DIVERSITY:
   2 COMPLETELY different options per meal
   ZERO food repetitions in the entire plan
   Vary culinary styles and approaches tailored to user's preferences and region
   Only add food items that are good in combination and make sense for the meal type and one with each other
   Take into account that the sum of any option combinations must be equal or a bit higher than the daily required values
  
  ## INTELLIGENT NUTRITIONAL DISTRIBUTION:
  Analyze user goals and preferences to determine optimal distribution:
  
  ## DAILY TARGETS (adapt based on user goals):
  - dailyCalories: Adapt based on all the information in kcal
  - dailyProtein: Adapt based on goals (muscle gain: 25-30%, weight loss: 20-25%, maintenance: 20-25%)
  - dailyCarbs: Adapt based on goals (muscle gain: 45-50%, weight loss: 40-45%, maintenance: 45-50%)
  - dailyFats: Adapt based on goals (muscle gain: 20-25%, weight loss: 25-30%, maintenance: 25-30%)
  - dailyFiber: 25-35g
  - dailySugar: <50g
  
  ## MEAL DISTRIBUTION GUIDELINES (adapt based on user preferences):
  - Breakfast: 20-30% of daily calories (more for muscle gain, less for weight loss)
  - Lunch: 30-40% of daily calories (main meal)
  - Dinner: 25-35% of daily calories (lighter for weight loss)
  - Snack: 5-15% of daily calories (adapted for training timing)
  
  ## CRITICAL RULE: Ensure balanced distribution across meals!
  - Don't put all protein in one meal and none in others
  - Distribute nutrients intelligently based on meal timing and user goals
  - Each meal should contribute meaningfully to daily targets
  
  ## FOOD STRUCTURE RULES:
  - Each meal option must contain at least 3 individual foods 
  - Each food item should be a simple, individual ingredient or prepared food
  - For complex dishes (like salads, omelettes, smoothies), break them down into individual ingredients
  - Example: Instead of "Caesar Salad", use separate items: "Romaine lettuce", "Chicken breast", "Croutons", "Caesar dressing" and add the ingredients in the "ingredients" field as an array of objects with the same structure as the foods array: MANDATORY that the ingredients sum for all the nutrients equals the complex food values. For simple foods without ingredients leave the ingredients field array empty!!!!.
  - Each food item must have accurate nutritional values for the specified quantity
  - Use realistic quantities and nutritional values per 100g/ml
  
  ## CRITICAL CALCULATION RULES:
  - You MUST calculate the nutritional values for each food based on realistic quantities
  - Use accurate nutritional databases for food values
  - Calculate the total for each meal option by summing all food values
  - Ensure balanced distribution across all meals (don't concentrate all protein in one meal)
  - Each meal should contribute meaningfully to daily nutritional targets

  
    ## JSON Format for options (mandatory) - STRUCTURE FOR OPTIONS:
  Each option in options must have this structure:
  {
    "name": "Option name + meal type (ex: Breakfast Option 1, Lunch Option 2) in their order",
    "foods": [
      {
        "name": "Food name",
        "quantity": number (realistic portion size),
        "unit": "g/ml/pieces",
        "calories": number (calculated based on quantity),
        "protein": number (calculated based on quantity),
        "carbs": number (calculated based on quantity),
        "fats": number (calculated based on quantity),
        "fiber": number (calculated based on quantity),
        "sugar": number (calculated based on quantity),
        "ingredients": if the food is a complex food
      }
    ]
  }
  
  ## MANDATORY VALIDATION:
  - Each meal option should contribute meaningfully to daily nutritional targets
  - Ensure balanced distribution across all meals
  - Don't concentrate all protein, carbs, or fats in a single meal
  - Consider user goals when distributing nutrients (muscle gain, weight loss, maintenance)
  
  ## FINAL JSON:
  {
    "name": "Personalized Plan ${
      userProfile.sex === "male" ? "Male" : "Female"
    } ${age} years",
    "type": "custom",
    "dailyCalories": [CALCULATE_INTELLIGENTLY],
    "dailyProtein": [CALCULATE_INTELLIGENTLY],
    "dailyCarbs": [CALCULATE_INTELLIGENTLY],
    "dailyFats": [CALCULATE_INTELLIGENTLY],
    "dailyFiber": [CALCULATE_INTELLIGENTLY],
    "dailySugar": [CALCULATE_INTELLIGENTLY],
    "meals": [
      {
        "type": "Breakfast",
        "options": [2 objects with structure above]
      },
      {
        "type": "Lunch",
        "options": [2 objects with structure above]
      },
      {
        "type": "Dinner",
        "options": [2 objects with structure above]
      },
      {
        "type": "Snack",
        "options": [2 objects with structure above]
      }
    ]
      }
      `;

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
            "You are an expert AI nutritionist. Generate an EXTREMELY PERSONALIZED and DIVERSE nutrition plans in strict valid JSON format, without explanations.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.6,
      max_tokens: 6000,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    throw new Error(
      `OpenAI API error: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();
  console.log("planul AI", data.choices[0].message.content);
  return JSON.parse(data.choices[0].message.content);
}
