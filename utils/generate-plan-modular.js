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

export async function generateFullNutritionPlan(userProfile, openaiApiKey) {
  const age = calculateAge(userProfile.dob);
  const dietPreferences = userProfile.preferences?.diet?.preferences || [];
  const dietAllergies = userProfile.preferences?.diet?.allergies || [];

  const prompt = `
  Ești un nutriționist AI. Genereaza un plan alimentar complet zilnic, personalizat, in format JSON strict, fara explicatii sau comentarii.
  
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
    dietaryPreferences: dietPreferences,
    allergies: dietAllergies,
  })}
  - Condiții medicale: ${JSON.stringify(userProfile.medicalConditions || [])}
  - Obiectiv hidratare: ${userProfile.dailyWaterGoal} ml
  
  ## Instrucțiuni:
  - Genereaza 4 tipuri de mese: Breakfast, Lunch, Dinner, Snack
  - Calculeaza BMR folosind formula Mifflin-St Jeor
  - Calculeaza TDEE în funcție de nivelul de activitate și scopul (ex: slăbire, menținere, masă)
  - Fiecare masă trebuie sa contina 2 optiuni realiste si diverse.
  - Daca adaugi un aliment compus, urmatoarele mancaruri trebuie sa fie componentele sale, iar totalul caloric pentru acea masa sa fie calculat corect.
  - Tipurile de mese trebuie sa fie exact: "Breakfast", "Lunch", "Dinner", "Snack".
  - Numele fiecarei optiuni trebuie sa includa tipul mesei(ex: "Dinner Option 1")
  - Numele alimentelor sa fie in limba romana.
  ## Format răspuns:
  {
      "name": "Personalized Nutrition Plan",
      "type": "custom",
      "dailyCalories": number,
      "dailyProtein": number,
      "dailyCarbs": number,
      "dailyFats": number,
      "meals": [
        {
          "type": "Breakfast" | "Lunch" | "Dinner" | "Snack",
          "options": [
            {
              "name": string (ex: \"Breakfast Option 1\"),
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
          content: "Generează un plan alimentar complet zilnic în JSON strict.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.3,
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
  return JSON.parse(data.choices[0].message.content);
}
