import {
  calculateBMR,
  calculateTDEE,
  adjustCaloriesForGoals,
} from "@/lib/tdee";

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

  const validatedProfile = {
    sex: userProfile.sex || "female",
    weight: userProfile.weight || 70,
    height: userProfile.height || 170,
    goalWeight: userProfile.goalWeight || userProfile.weight || 70,
    activityLevel: userProfile.activityLevel || "moderately_active",
    goals: userProfile.goals || ["maintenance"],
    countryOfResidence: userProfile.countryOfResidence || "Romania",
    medicalConditions: userProfile.medicalConditions || [],
  };

  const bmr = calculateBMR(
    validatedProfile.weight,
    validatedProfile.height,
    age,
    validatedProfile.sex
  );
  const tdee = calculateTDEE(bmr, validatedProfile.activityLevel);
  const targetCalories = adjustCaloriesForGoals(tdee, validatedProfile.goals);

  console.log(`📊 Calculated metabolic data:`);
  console.log(`  BMR: ${Math.round(bmr)} kcal`);
  console.log(`  TDEE: ${tdee} kcal`);
  console.log(`  Target calories: ${targetCalories} kcal`);
  console.log(`🤖 AI will decide macro distribution based on user profile`);

  const prompt = `
  Ești un nutriționist AI expert. Genereaza un plan alimentar EXTREM DE PERSONALIZAT și DIVERS în format JSON strict.
  
  ## Date utilizator COMPLETE:
  - Sex: ${validatedProfile.sex} | Vârstă: ${age} ani
  - Țară: ${validatedProfile.countryOfResidence} 
  - Fizic: ${validatedProfile.height}cm, ${validatedProfile.weight}kg → ${
    validatedProfile.goalWeight
  }kg
  - Activitate: ${validatedProfile.activityLevel}
  - Obiective: ${JSON.stringify(validatedProfile.goals)}
  - Preferințe dietetice: ${JSON.stringify(dietPreferences)}
  - Alergii: ${JSON.stringify(allAllergies)}
  - Condiții medicale: ${JSON.stringify(validatedProfile.medicalConditions)}
  
  ## CALCULE METABOLICE EXACTE (calculat de sistem):
  - BMR: ${Math.round(bmr)} kcal (formula Mifflin-St Jeor)
  - TDEE: ${tdee} kcal (cu factor activitate)
  
  ## PERSONALIZARE INTELIGENTĂ:
   Analizează TOATE datele utilizatorului și decide singur:
  - Distribuția optimă de macronutrienți
  - Alimente potrivite pentru obiective
  - Adaptări pentru preferințe dietetice
  - Restricții pentru alergii
  - Modificări pentru condiții medicale
  - Stiluri culinare potrivite
  
  ## CERINȚE CRITICE:
  🎯 CALCULEAZĂ distribuția optimă personalizată:
  - dailyProtein: număr în grame
  - dailyCarbs: număr în grame
  - dailyFats: număr în grame
  - dailyFiber: număr în grame (25-35g)
  - dailySugar: număr în grame (<50g)
  
  ## DIVERSITATE MAXIMĂ:
  🎯 3 opțiuni COMPLET diferite per masă (±50-100 kcal variație)
  🎯 ZERO repetări de alimente între opțiuni
  🎯 Variază stilurile și abordările culinare
  
  ## DISTRIBUȚIE CALORICĂ INTELIGENTĂ:
  Adaptează distribuția pentru obiective:
  - Mic dejun: 20-30% (mai mult pentru muscle gain)
  - Prânz: 30-40% (masa principală)
  - Cină: 25-35% (mai puțin pentru weight loss)
  - Gustare: 5-15% (adaptat pentru timing antrenament)
  
  ## REGULI STRICTE:
  - SUMA foods = valorile mesei (calculează EXACT!)
  - Fiecare opțiune 3-4 alimente diferite
  - Alimente simple sau un preparat complex
  - RĂSPUNDE DOAR cu JSON valid, fără text în plus
  
  ## Format JSON (obligatoriu) - STRUCTURA PENTRU OPȚIUNI:
  Fiecare opțiune din options trebuie să aibă această structură:
  {
    "name": "Nume opțiune + tipul mesei (ex: Breakfast Option 1, Lunch Option 2) in ordinea lor",
    "calories": număr,
    "protein": număr,
    "carbs": număr,
    "fats": număr,
    "fiber": număr,
    "sugar": număr,
    "foods": [
      {
        "name": "Nume aliment",
        "quantity": număr,
        "unit": "g/ml/bucăți",
        "calories": număr,
        "protein": număr,
        "carbs": număr,
        "fats": număr,
        "fiber": număr,
        "sugar": număr
      }
    ]
  }
  
  ## JSON FINAL:
  {
    "name": "Plan Personalizat ${
      validatedProfile.sex === "male" ? "Bărbat" : "Femeie"
    } ${age} ani",
    "type": "custom",
    "dailyCalories": [CALCULEAZA_INTELIGENT],
    "dailyProtein": [CALCULEAZA_INTELIGENT],
    "dailyCarbs": [CALCULEAZA_INTELIGENT],
    "dailyFats": [CALCULEAZA_INTELIGENT],
    "dailyFiber": [CALCULEAZA_INTELIGENT],
    "dailySugar": [CALCULEAZA_INTELIGENT],
    "meals": [
      {
        "type": "Breakfast",
        "options": [3 obiecte cu structura de mai sus]
      },
      {
        "type": "Lunch",
        "options": [3 obiecte cu structura de mai sus]
      },
      {
        "type": "Dinner",
        "options": [3 obiecte cu structura de mai sus]
      },
      {
        "type": "Snack",
        "options": [3 obiecte cu structura de mai sus]
      }
    ]
  }`;

  console.log("prompt trimsi catre openain", prompt);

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
            "Ești un nutriționist AI expert. Generează planuri alimentare EXTREM DE PERSONALIZATE și DIVERSE în format JSON valid strict, fără explicații.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 1.1,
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
  console.log("planul AI", data.choices[0].message.content);
  return JSON.parse(data.choices[0].message.content);
}
