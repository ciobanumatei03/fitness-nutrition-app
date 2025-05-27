import { extractNutrient } from "@/lib/usda-utils";
import { KEYS } from "@/lib/usda-utils";
import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  const dataType = searchParams.get("dataType");
  if (!q) {
    return NextResponse.json({ error: "Query is required" }, { status: 400 });
  }

  const apiKey = process.env.USDA_API_KEY;
  const endpoint = new URL("https://api.nal.usda.gov/fdc/v1/foods/search");
  endpoint.searchParams.set("query", q);
  endpoint.searchParams.set("pageSize", "15");
  endpoint.searchParams.set("dataType", dataType);
  endpoint.searchParams.set("api_key", apiKey);

  let data;
  try {
    const res = await fetch(endpoint);
    data = await res.json();
  } catch (err) {
    return NextResponse.json({ error: "USDA fetch failed" }, { status: 502 });
  }

  const results = data.foods.map((item) => {
    const sizeFactor = (item.servingSize ?? 100) / 100;

    const base = {
      uniqueId: item.fdcId,
      name: item.description,
      brand: item.brandOwner || null,
      servingSize: item.servingSize ?? 100,
      servingUnit:
        (item.servingSizeUnit === "GRM" || item.servingSizeUnit === "g"
          ? "g"
          : item.servingSizeUnit) ||
        (item.servingSizeUnit === "MLT" || item.servingSizeUnit === "ml"
          ? "ml"
          : item.servingSizeUnit),
      ingredients: item.ingredients || null,
      dataType: item.dataType,
    };

    KEYS.forEach((k) => {
      const per100 = extractNutrient(item, k, "search");
      base[k] = Math.round(per100 * sizeFactor * 100) / 100;
    });

    return base;
  });

  return NextResponse.json(results);
}
