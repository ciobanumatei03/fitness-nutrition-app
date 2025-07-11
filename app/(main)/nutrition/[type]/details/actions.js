"use server";

import { calculateAge } from "@/utils/generate-plan-modular";

function validateMealOption(option, userProfile) {
  const dietAllergies = userProfile.preferences?.diet?.allergies || [];
  const medicalConditions = userProfile.medicalConditions || [];

  for (const food of option.foods) {
    const foodName = food.name.toLowerCase();
    for (const allergy of dietAllergies) {
      if (foodName.includes(allergy.toLowerCase())) {
        return { valid: false, reason: `Conține alergenul: ${allergy}` };
      }
    }
  }

  if (medicalConditions.includes("diabet") && option.sugar > 20) {
    return {
      valid: false,
      reason: "Conținut prea ridicat de zahăr pentru diabet",
    };
  }

  if (option.calories < 50 || option.calories > 1500) {
    return { valid: false, reason: "Valorile calorice sunt nerezonabile" };
  }

  const tolerance = 5;

  const totalCalories = option.foods.reduce(
    (sum, food) => sum + (food.calories || 0),
    0
  );
  const totalProtein = option.foods.reduce(
    (sum, food) => sum + (food.protein || 0),
    0
  );
  const totalCarbs = option.foods.reduce(
    (sum, food) => sum + (food.carbs || 0),
    0
  );
  const totalFats = option.foods.reduce(
    (sum, food) => sum + (food.fats || 0),
    0
  );
  const totalFiber = option.foods.reduce(
    (sum, food) => sum + (food.fiber || 0),
    0
  );
  const totalSugar = option.foods.reduce(
    (sum, food) => sum + (food.sugar || 0),
    0
  );

  if (Math.abs(totalCalories - option.calories) > tolerance) {
    return {
      valid: false,
      reason: `Caloriile nu se potrivesc: suma foods=${Math.round(
        totalCalories
      )}, masa=${option.calories}`,
    };
  }

  if (Math.abs(totalProtein - option.protein) > tolerance) {
    return {
      valid: false,
      reason: `Proteinele nu se potrivesc: suma foods=${Math.round(
        totalProtein
      )}g, masa=${option.protein}g`,
    };
  }

  if (Math.abs(totalCarbs - option.carbs) > tolerance) {
    return {
      valid: false,
      reason: `Carbohidrații nu se potrivesc: suma foods=${Math.round(
        totalCarbs
      )}g, masa=${option.carbs}g`,
    };
  }

  if (Math.abs(totalFats - option.fats) > tolerance) {
    return {
      valid: false,
      reason: `Grăsimile nu se potrivesc: suma foods=${Math.round(
        totalFats
      )}g, masa=${option.fats}g`,
    };
  }

  return { valid: true };
}

export function convertDatabasePlanToRegenerationFormat(databasePlan) {
  const groupedMeals = {
    breakfast: databasePlan.meals.filter(
      (meal) =>
        meal.name.toLowerCase().includes("breakfast") ||
        meal.name.toLowerCase().includes("mic dejun")
    ),
    lunch: databasePlan.meals.filter(
      (meal) =>
        meal.name.toLowerCase().includes("lunch") ||
        meal.name.toLowerCase().includes("prânz")
    ),
    dinner: databasePlan.meals.filter(
      (meal) =>
        meal.name.toLowerCase().includes("dinner") ||
        meal.name.toLowerCase().includes("cină")
    ),
    snacks: databasePlan.meals.filter(
      (meal) =>
        meal.name.toLowerCase().includes("snack") ||
        meal.name.toLowerCase().includes("gustări")
    ),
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
    Ești un nutriționist AI. Regenerează o opțiune de masă din planul alimentar personalizat pe baza feedback-ului utilizatorului.
    
    ## Date utilizator:
    - Sex: ${userProfile.sex}
    - Vârstă: ${age}
    - Țară: ${userProfile.countryOfResidence}
    - Înălțime: ${userProfile.height} cm
    - Greutate: ${userProfile.weight} kg
    - Țintă: ${userProfile.goalWeight} kg
    - Nivel activitate: ${userProfile.activityLevel}
    - Obiective: ${JSON.stringify(userProfile.goals || [])}
    - Preferințe și alergii:
      -dieta: ${JSON.stringify(dietPreferences)}
      -alergii: ${JSON.stringify(allAllergies)}
    - Condiții medicale: ${JSON.stringify(userProfile.medicalConditions || [])}
    
    ## Planul actual (pentru context):
    Calorii zilnice: ${currentPlan.dailyCalories}
    Proteine zilnice: ${currentPlan.dailyProtein}g
    Carbohidrați zilnici: ${currentPlan.dailyCarbs}g
    Grăsimi zilnice: ${currentPlan.dailyFats}g
    
    ## Masa de regenerat:
    Tipul mesei: ${mealType}
    Opțiunea curentă: ${JSON.stringify(currentOption)}
    
    ## Feedback utilizator:
    ${userFeedback}
    
    ## Instrucțiuni CRITICE pentru valorile nutritive:
    - SUMA valorilor nutritive din array-ul "foods" TREBUIE să fie EXACT egală cu valorile de la nivelul mesei
    - calories (masa) = suma calories din toate foods
    - protein (masa) = suma protein din toate foods
    - carbs (masa) = suma carbs din toate foods
    - fats (masa) = suma fats din toate foods
    - fiber (masa) = suma fiber din toate foods
    - sugar (masa) = suma sugar din toate foods
    
    ## Instrucțiuni generale:
    - Genereaza DOAR o nouă opțiune pentru masa de tip "${mealType}" care să înlocuiască opțiunea curentă
    - Ține cont de feedback-ul utilizatorului și evită problemele menționate
    - Respectă cu strictețe profilul utilizatorului, alergiile și preferințele
    - ABSOLUT INTERZIS: Nu include niciun aliment care să conțină alergeni din lista de alergii
    - OBLIGATORIU: Numele opțiunii trebuie să rămână EXACT "${
      currentOption.name
    }" (păstrează numele original)
    - Valorile nutritive trebuie să fie echilibrate pentru tipul de masă
    - Pentru ${mealType}: caloriile să fie într-un interval rezonabil pentru acest tip de masă
    - NU RECOMANDA nimic care să fie legat de alergii sau care ar agrava condițiile medicale
    - Alimentele să fie în limba română
    
    ## ALERGII CRITICE - VERIFICĂ FIECARE ALIMENT:
    Alergiile utilizatorului: ${JSON.stringify(allAllergies)}
    - Verifică FIECARE aliment că NU conține niciunul din acești alergeni
    - Dacă ai dubii despre un aliment, NU îl include
    - Folosește alternative sigure pentru toate alergiile menționate
    
    ## IMPORTANT - Alegerea alimentelor:
    - Poți folosi DOAR alimente simple (proteine, cereale, legume, fructe, lactate, nuci)
    - SAU poți folosi UN singur aliment compus per masă (preparate culinare complexe) - dar FĂRĂ să adaugi și ingredientele separate
    - NU combina alimente compuse cu ingredientele lor separate
    - Dacă alegi un aliment compus, acesta trebuie să conțină toate valorile nutritive necesare pentru acea masă
    - OBLIGATORIU: Alege alimente VARIATE și DIVERSE - evită repetarea acelorași alimente
    - Ține cont de feedback-ul utilizatorului pentru a diversifica opțiunile
    - Folosește alimente specifice pentru ${userProfile.countryOfResidence}
    - Combină texturi, culori și surse nutritive diferite
    
    ## Format răspuns (DOAR pentru o singură opțiune):
    {
      "name": "${currentOption.name}",
      "calories": number,
      "protein": number,
      "carbs": number,
      "fats": number,
      "fiber": number,
      "sugar": number,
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
          "sugar": number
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

  // const validation = validateMealOption(newOption, userProfile);
  // if (!validation.valid) {
  //   throw new Error(`Opțiunea generată nu este validă: ${validation.reason}`);
  // }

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

export function getMealImprovementSuggestions(mealType) {
  const suggestions = {
    Breakfast: [
      "Vreau ceva mai bogat în proteine",
      "Prefer ceva mai ușor și mai rapid de preparat",
      "Nu îmi plac ouăle, vreau alternative",
      "Vreau ceva mai dulce",
      "Vreau ceva fără lactoze",
    ],
    Lunch: [
      "Vreau ceva mai sățios",
      "Prefer ceva vegetarian",
      "Nu îmi place carnea roșie",
      "Vreau ceva mai ușor de digerat",
      "Vreau mai multe legume",
    ],
    Dinner: [
      "Vreau ceva mai ușor pentru seară",
      "Prefer ceva fără carbohidrați",
      "Nu îmi place peștele",
      "Vreau ceva mai consistent",
      "Vreau ceva mai rapid de preparat",
    ],
    Snack: [
      "Vreau ceva mai dulce",
      "Prefer ceva sărat",
      "Vreau ceva mai sănătos",
      "Nu îmi plac nucile",
      "Vreau ceva mai consistent",
    ],
  };

  return suggestions[mealType] || [];
}
