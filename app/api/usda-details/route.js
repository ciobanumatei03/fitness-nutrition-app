export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const apiKey = process.env.USDA_API_KEY;

  if (!id) return new Response("Missing ID", { status: 400 });

  const res = await fetch(
    `https://api.nal.usda.gov/fdc/v1/food/${id}?api_key=${apiKey}`
  );

  const data = await res.json();

  const food = {
    name: data.description,
    brand: data.brandOwner || null,
    calories: extractValue(data.foodNutrients, "Energy"),
    protein: extractValue(data.foodNutrients, "Protein"),
    carbs: extractValue(data.foodNutrients, "Carbohydrate, by difference"),
    fats: extractValue(data.foodNutrients, "Total lipid (fat)"),
    ingredients: extractIngredients(data),
    fullDescription: extractDescription(data),
    uniqueId: data.fdcId,
  };

  return Response.json(food);
}

function extractValue(nutrients = [], name) {
  const match = nutrients.find((n) => n.nutrient?.name === name);
  return match?.amount || 0;
}

function extractIngredients(data) {
  if (data.inputFoods?.length > 0) {
    return data.inputFoods
      .map(
        (ing) =>
          `${ing.ingredientDescription || ing.foodDescription} (${ing.amount}g)`
      )
      .join(" | ");
  }

  return data.ingredients || "";
}

function extractDescription(data) {
  const attr = data.foodAttributes?.find(
    (a) => a.foodAttributeType?.name === "Additional Description"
  );
  return attr?.value || "";
}
