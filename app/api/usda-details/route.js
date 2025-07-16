import {
  extractNutrient,
  extractIngredients,
  extractDescription,
} from "@/lib/usda-utils";
import { KEYS } from "@/lib/usda-utils";
import { NextResponse } from "next/server";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const format = searchParams.get("format");

  if (!id) {
    return NextResponse.json({ error: "ID is required" }, { status: 400 });
  }

  const apiKey = process.env.USDA_API_KEY;
  const url = `https://api.nal.usda.gov/fdc/v1/food/${id}?api_key=${apiKey}&format=${format}`;

  let data;
  try {
    const res = await fetch(url);
    data = await res.json();
  } catch (err) {
    return NextResponse.json({ error: "USDA fetch failed" }, { status: 502 });
  }

  const food = {
    uniqueId: data.fdcId,
    name: data.description,
    brand: data.brandOwner || null,
    ...KEYS.reduce((acc, k) => {
      acc[k] = extractNutrient(data, k, "details");
      return acc;
    }, {}),
    servingSize: data.servingSize ?? 100,
    servingUnit:
      (data.servingSizeUnit === "GRM" || data.servingSizeUnit === "g"
        ? "g"
        : data.servingSizeUnit) ||
      (data.servingSizeUnit === "MLT" || data.servingSizeUnit === "ml"
        ? "ml"
        : data.servingSizeUnit) ||
      "g",
    ingredients: extractIngredients(data),
    fullDescription: extractDescription(data),
  };

  return NextResponse.json(food);
}
