export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query) {
    return Response.json({ error: "Query is required" }, { status: 400 });
  }

  const apiKey = process.env.USDA_API_KEY;

  const res = await fetch(
    `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(
      query
    )}&pageSize=10&api_key=${apiKey}`
  );

  const data = await res.json();

  const results =
    data.foods?.map((item) => ({
      id: item.fdcId,
      name: item.description,
      brand: item.brandName || null,
      calories:
        item.foodNutrients?.find((n) => n.nutrientName === "Energy")?.value ||
        0,
      protein:
        item.foodNutrients?.find((n) => n.nutrientName === "Protein")?.value ||
        0,
      carbs:
        item.foodNutrients?.find(
          (n) => n.nutrientName === "Carbohydrate, by difference"
        )?.value || 0,
      fats:
        item.foodNutrients?.find((n) => n.nutrientName === "Total lipid (fat)")
          ?.value || 0,
    })) || [];

  return Response.json(results);
}
