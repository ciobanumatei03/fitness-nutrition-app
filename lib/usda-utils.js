export const KEYS = ["calories", "protein", "carbs", "fats", "fiber", "sugar"];

const NUTRIENT_NUMBERS = {
  calories: 208,
  protein: 203,
  carbs: 205,
  fats: 204,
  fiber: 291,
  sugar: 269.3,
};

export function extractNutrient(data, key, context) {
  const nutrientNumber = NUTRIENT_NUMBERS[key];
  if (data.labelNutrients && context === "details") {
    const map = {
      calories: "calories",
      protein: "protein",
      carbs: "carbohydrates",
      fats: "fat",
      fiber: "fiber",
      sugar: "sugars",
    };
    const field = map[key];
    return data.labelNutrients?.[field]?.value ?? 0;
  }

  let nutrient = data.foodNutrients?.find(
    (nutrient) =>
      nutrient.nutrientNumber === String(nutrientNumber) ||
      nutrient.nutrient?.number === String(nutrientNumber) ||
      nutrient.number === String(nutrientNumber)
  );

  if (!nutrient && key === "calories") {
    nutrient = data.foodNutrients?.find(
      (nutrient) =>
        nutrient.nutrientNumber === "958" ||
        nutrient.nutrient?.number === "958" ||
        nutrient.number === "958"
    );
  }

  if (!nutrient) return 0;

  return context === "search" ? nutrient?.value ?? 0 : nutrient?.amount ?? 0;
}

export function extractIngredients(data) {
  if (Array.isArray(data.inputFoods) && data.inputFoods.length) {
    const addedIngredients = new Set();

    const uniqueIngredients = data.inputFoods.filter((i) => {
      const description = (i.ingredientDescription || i.foodDescription || "")
        .trim()
        .toLowerCase();
      if (addedIngredients.has(description)) return false;
      addedIngredients.add(description);
    });
    return uniqueIngredients
      .map((i) => {
        const desc = i.ingredientDescription || i.foodDescription;
        const amount = i.amount ? ` (${i.amount}g)` : "";
        return `${desc}${amount}`;
      })
      .join(" | ");
  }
  return data.ingredients || "";
}

export function extractDescription(data) {
  const attr = data.foodAttributes?.find(
    (a) => a.foodAttributeType?.name === "Additional Description"
  );
  return attr?.value || "";
}
