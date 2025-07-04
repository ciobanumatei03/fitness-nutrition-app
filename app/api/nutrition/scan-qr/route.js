import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const barcode = searchParams.get("barcode");

  console.log("🔍 API: Received barcode scan request:", barcode);

  if (!barcode) {
    console.error("❌ API: No barcode provided");
    return NextResponse.json({ error: "Barcode is required" }, { status: 400 });
  }

  try {
    const openFoodFactsUrl = `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`;
    console.log("📡 API: Calling Open Food Facts:", openFoodFactsUrl);

    const response = await fetch(openFoodFactsUrl);
    console.log("📡 API: Open Food Facts response status:", response.status);

    if (!response.ok) {
      console.error(
        "❌ API: Open Food Facts request failed:",
        response.status,
        response.statusText
      );
      throw new Error(
        `Failed to fetch from Open Food Facts: ${response.status}`
      );
    }

    const data = await response.json();
    console.log("📦 API: Open Food Facts data status:", data.status);

    if (data.status === 0) {
      console.log("❌ API: Product not found in Open Food Facts");
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const product = data.product;
    console.log(
      "🍎 API: Processing product:",
      product?.product_name || "Unknown"
    );

    const nutriments = product.nutriments || {};
    console.log("📊 API: Available nutriments:", Object.keys(nutriments));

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

    console.log("✅ API: Successfully processed food data:", foodData.name);
    return NextResponse.json({ success: true, food: foodData });
  } catch (error) {
    console.error("💥 API: Error fetching food data:", error);
    return NextResponse.json(
      { error: `Failed to fetch food data: ${error.message}` },
      { status: 500 }
    );
  }
}
