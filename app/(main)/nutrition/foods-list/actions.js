"use server";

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

export async function generatePersonalizedFoodList(
  userProfile,
  openaiApiKey,
  nutritionPlan = null
) {
  const age = calculateAge(userProfile.dob);
  const dietPreferences = userProfile.preferences?.diet?.preferences || [];
  const dietAllergies = userProfile.preferences?.diet?.allergies || [];

  const prompt = `
    Ești un nutriționist AI. Generează o listă personalizată de alimente permise pentru un utilizator, organizată pe tipuri de masă, în format JSON strict, fără explicații.
    
    ## Date utilizator:
    - Sex: ${userProfile.sex}
    - Vârstă: ${age}
    - Țară: ${userProfile.countryOfResidence}
    - Înălțime: ${userProfile.height} cm
    - Greutate: ${userProfile.weight} kg
    - Țintă: ${userProfile.goalWeight} kg
    - Nivel activitate: ${userProfile.activityLevel}
    - Obiective: ${JSON.stringify(userProfile.goals || [])}
    - Preferințe și alergii: ${JSON.stringify({
      Preferinte_Dieta: dietPreferences,
      Alergii: dietAllergies,
    })}
    - Condiții medicale: ${JSON.stringify(userProfile.medicalConditions || [])}
    
    ${
      nutritionPlan
        ? `## Contextul planului nutrițional curent:
    - Nume plan: ${nutritionPlan.name}
    - Tip plan: ${nutritionPlan.type}
    - Calorii zilnice: ${nutritionPlan.dailyCalories} kcal
    - Proteine zilnice: ${nutritionPlan.dailyProtein}g
    - Carbohidrați zilnici: ${nutritionPlan.dailyCarbs}g
    - Grăsimi zilnice: ${nutritionPlan.dailyFats}g
    - Fibre zilnice: ${nutritionPlan.dailyFiber}g
    - Zahăr zilnic: ${nutritionPlan.dailySugar}g
    
    IMPORTANT: Alimentele din listă trebuie să se potrivească perfect cu acest plan nutrițional. Ține cont de valorile calorice și distribuția macronutrienților când alegi alimentele.`
        : ""
    }
    
    ## Instrucțiuni:
    - Generează liste de alimente permise pentru: Breakfast, Lunch, Dinner, Snack
    - Fiecare listă să conțină 15-20 alimente EXTREM DE VARIATE și nutritive
    - OBLIGATORIU: Alege alimente DIVERSE și NEREPETITIVE - evită monotonia
    - Respectă cu strictețe alergiile și preferințele dietetice
    - NU INCLUDE alimente care ar putea agrava condițiile medicale
    - Alimentele să fie disponibile în ${userProfile.countryOfResidence}
    - Numele alimentelor în română
    - Include informații nutriționale pentru cantitatea standard (per 100g)
    - Organizează alimentele pe categorii logice pentru fiecare tip de masă
    - Combină texturi, culori și surse nutritive diferite pentru diversitate maximă
    - Folosește atât alimente comune cât și mai puțin cunoscute pentru varietate
    ${
      nutritionPlan
        ? `- ESENȚIAL: Alege alimente care se potrivesc cu planul nutrițional curent (${nutritionPlan.dailyCalories} kcal, ${nutritionPlan.dailyProtein}g proteine)
    - Pentru planuri de slăbire: prioritizează alimente cu densitate calorică scăzută și săturate
    - Pentru planuri de masă: include alimente mai dense caloric și bogate în proteine
    - Respectă distribuția macronutrienților din planul curent`
        : ""
    }
    
    ## Format răspuns:
    {
      "breakfastFoods": [
        {
          "name": string,
          "category": string, // "cereale", "proteine", "fructe", "lactate", etc.
          "calories": number, // per 100g
          "protein": number,
          "carbs": number,
          "fats": number,
          "fiber": number,
          "sugar": number,
          "servingSize": number, // cantitatea recomandată în grame
          "benefits": string // beneficii nutritive scurte
        }
      ],
      "lunchFoods": [
        {
          "name": string,
          "category": string, // "carne", "pește", "legume", "cereale", etc.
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
          "category": string, // "nuci", "fructe", "lactate", "gustări sănătoase", etc.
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
            "Ești un nutriționist AI. Generează liste personalizate de alimente permise în format JSON strict și valid, fără explicații, fără comentarii. Respectă cu strictețe alergiile și preferințele utilizatorului.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.85,
      max_tokens: 8000,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    throw new Error(
      `OpenAI API error: ${response.status} ${response.statusText}`
    );
  }

  const data = await response.json();
  return JSON.parse(data.choices[0].message.content);
}
