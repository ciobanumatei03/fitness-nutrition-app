import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const barcode = searchParams.get("barcode");

  if (!barcode) {
    return NextResponse.json({ error: "Barcode is required" }, { status: 400 });
  }

  try {
    // Fetch from Open Food Facts API
    const response = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`
    );

    if (!response.ok) {
      throw new Error("Failed to fetch from Open Food Facts");
    }

    const data = await response.json();

    if (data.status === 0) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const product = data.product;

    // Extract nutritional information (per 100g)
    const nutriments = product.nutriments || {};

    // Convert to our format
    const foodData = {
      id: product.id || barcode,
      name:
        product.product_name || product.product_name_en || `Product ${barcode}`,
      brand: product.brands || "",
      imageUrl: product.image_url || null,
      servingSize: 100,
      servingUnit: "g",
      calories:
        nutriments.energy_kcal_100g || nutriments["energy-kcal_100g"] || 0,
      protein: nutriments.proteins_100g || nutriments["proteins_100g"] || 0,
      carbs:
        nutriments.carbohydrates_100g || nutriments["carbohydrates_100g"] || 0,
      fats: nutriments.fat_100g || nutriments["fat_100g"] || 0,
      fiber: nutriments.fiber_100g || nutriments["fiber_100g"] || 0,
      sugar: nutriments.sugars_100g || nutriments["sugars_100g"] || 0,
      barcode: barcode,
      source: "openfoodfacts",
    };

    return NextResponse.json({ success: true, food: foodData });
  } catch (error) {
    console.error("Error fetching food data:", error);
    return NextResponse.json(
      { error: "Failed to fetch food data" },
      { status: 500 }
    );
  }
}
