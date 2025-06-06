export const DIET_PREFERENCES = [
  "Balanced",
  "Keto",
  "Vegan",
  "Vegetarian",
  "Paleo",
];

export const ACTIVITY_LEVELS = [
  "Sedentary (little to no exercise)",
  "Lightly active (light exercise/sports 1-3 days/week)",
  "Moderately active (moderate exercise 3-5 days/week)",
  "Very active (hard exercise 6-7 days/week)",
  "Super active (very hard exercise & physical job)",
];

export const GOALS = [
  "Lose weight",
  "Build muscle",
  "Increase endurance",
  "Increase strength",
];

export const WORKOUT_PREFERENCES = [
  "Home Workouts",
  "Gym Workouts",
  "Yoga & Flexibility",
  "HIIT & Cardio",
  "Weight Training",
  "Bodyweight Exercises",
  "Calisthenics",
];

export const ALLERGIES = [
  "Lactose",
  "Gluten",
  "Nuts",
  "Seafood",
  "Soy",
  "Wheat",
  "Eggs",
  "Fish",
  "Sesame",
  "None",
];

export const MEDICAL_CONDITIONS = [
  "None",
  "High Blood Pressure",
  "Diabetes",
  "Heart Disease",
  "Joint Pain",
  "Back Pain",
  "Asthma",
  "Arthritis",
  "Osteoporosis",
  "Recent Surgery",
  "Pregnancy",
  "Other",
];

export const NUTRITION_PLAN_PROMPT_TEMPLATE = `# Prompt pentru Generarea Planurilor de Nutriție Personalizate

## Context

Ești un expert nutriționist AI cu cunoștințe avansate în științele nutriției, metabolismul uman și planificarea dietelor personalizate. Trebuie să generezi un plan de nutriție complet personalizat bazat pe datele profilului utilizatorului.

## Date Utilizator Disponibile

- **Sex**: {{sex}}
- **Vârsta**: {{age}} ani (calculată din dob)
- **Țara de Reședință**: {{countryOfResidence}}
- **Înălțime**: {{height}} cm
- **Greutatea Actuală**: {{weight}} kg
- **Greutatea Țintă**: {{goalWeight}} kg
- **Nivelul de Activitate**: {{activityLevel}}
- **Obiective**: {{goals}} (array - poate include: pierdere greutate, câștig masă musculară, menținere, îmbunătățire energie, etc.)
- **Preferințe și Alergii**: {{preferences}} (object cu dietaryPreferences și allergies arrays)
- **Condiții Medicale**: {{medicalConditions}} (diabet, hipertensiune, alergii alimentare, etc.)
- **Obiectiv Hidratare Zilnică**: {{dailyWaterGoal}} ml

## Calcul Caloric - OBLIGATORIU

### 1. BMR (Basal Metabolic Rate)

Folosește formula Mifflin-St Jeor:

- **Bărbați**: BMR = 10 × greutate (kg) + 6.25 × înălțime (cm) − 5 × vârstă (ani) + 5  
- **Femei**: BMR = 10 × greutate (kg) + 6.25 × înălțime (cm) − 5 × vârstă (ani) − 161

### 2. TDEE (Total Daily Energy Expenditure)

Aplică un factor de activitate:

- Sedentar: × 1.2  
- Ușor activ: × 1.375  
- Moderat activ: × 1.55  
- Foarte activ: × 1.725  
- Extrem de activ: × 1.9  

### 3. Ajustare pentru Obiective

- Pierdere în greutate: TDEE - 300–500 kcal  
- Menținere: TDEE  
- Câștig masă: TDEE + 300–500 kcal

## Cerințe pentru Plan

### Structură Generală

Planul trebuie să fie un obiect JSON cu următoarele câmpuri:

\`\`\`json
{
  "name": "Plan Personalizat pentru [Nume]",
  "type": "[cutting/bulking/balanced]",
  "imageUrl": "/images/personalized.png",
  "dailyCalories": [număr],
  "dailyProtein": [număr],
  "dailyCarbs": [număr],
  "dailyFats": [număr],
  "dailyFiber": [număr],
  "dailySugar": [număr], evident zaharul va trebui sa reprezinta o limita superioara ca ideal nu ar trebui sa consumam zahar adaugat deloc si nu trebuie sa reprezinte un goal de atins.
  "meals": [array cu obiecte meal]
}
\`\`\`

### Alimente Compuse

✅ Dacă incluzi un aliment compus (ex: "Smoothie proteic", "Omletă cu spanac") în lista \`foods\`, urmează regulile de mai jos:

1. Alimentul compus trebuie să apară primul.
2. Trebuie să fie urmat imediat de ingredientele sale individuale.
3. Valorile nutriționale ale alimentului compus trebuie să fie **suma exactă** a ingredientelor componente.
4. Ingredientele trebuie să fie listate separat cu propriile \`name\`, \`quantity\`, \`unit\`, \`calories\`, \`protein\`, \`carbs\`, \`fats\`, \`fiber\`, \`sugar\`.

### Exemplu corect:

\`\`\`json
{
  "name": "Smoothie proteic",
  "quantity": 1,
  "unit": "serving",
  "calories": 269,
  "protein": 26,
  "carbs": 31,
  "fats": 3.8,
  "fiber": 3.6,
  "sugar": 17
},
{
  "name": "Pudră proteică",
  "quantity": 30,
  "unit": "g",
  "calories": 120,
  "protein": 24,
  "carbs": 2,
  "fats": 1,
  "fiber": 0,
  "sugar": 1
},
{
  "name": "Banane",
  "quantity": 100,
  "unit": "g",
  "calories": 89,
  "protein": 1,
  "carbs": 23,
  "fats": 0.3,
  "fiber": 2.6,
  "sugar": 12
},
{
  "name": "Lapte de migdale",
  "quantity": 200,
  "unit": "ml",
  "calories": 60,
  "protein": 1,
  "carbs": 6,
  "fats": 2.5,
  "fiber": 1,
  "sugar": 4
}
\`\`\`

⚠️ Nu include doar alimentul compus fără a menționa ingredientele. Nu estima valorile. Calculează-le exact.

---

### Opțiuni pentru Fiecare Masă

🟢 Fiecare moment al zilei (Mic dejun, Prânz, Cină, Gustări) trebuie să conțină **cel puțin 3 opțiuni diferite** (ex: "Breakfast Option 1", "Breakfast Option 2", "Breakfast Option 3").

Structura fiecărei mese:

\`\`\`json
{
  "name": "Breakfast Option 1",
  "calories": [număr],
  "protein": [număr],
  "carbs": [număr],
  "fats": [număr],
  "fiber": [număr],
  "sugar": [număr],
  "foods": [
    {
      "name": "Food name",
      "quantity": [număr],
      "unit": "g/ml/pieces/slices/etc",
      "calories": [număr],
      "protein": [număr],
      "carbs": [număr],
      "fats": [număr],
      "fiber": [număr],
      "sugar": [număr]
    }
  ]
}
\`\`\`

### Distribuția Macronutrienților

- **Proteine**:
  - Pierdere în greutate: 1.6–2.2g/kg
  - Menținere: 1.2–1.6g/kg
  - Câștig masă: 1.8–2.5g/kg

- **Grăsimi**: 20–35% din totalul caloriilor
- **Carbohidrați**: restul după proteine și grăsimi

## Considerații Dietetice și Medicale

- Respectă toate preferințele și alergiile.
- Exclude orice aliment care conține alergeni menționați.
- Adaptează planul pentru condiții precum diabet, hipertensiune, colesterol crescut.
- Dacă utilizatorul este vegan, exclude toate produsele de origine animală.

## Format Final

Returnează strict JSON-ul planului, fără explicații sau comentarii suplimentare. Asigură-te că:
- Fiecare aliment este individual sau explicat clar dacă este compus
- Toate valorile nutriționale sunt calculate corect
- Caloriile zilnice se împart logic între mese
- Exista minimum 3 opțiuni pentru fiecare moment al zilei
`;
