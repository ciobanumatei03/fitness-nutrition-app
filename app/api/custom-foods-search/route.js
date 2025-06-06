import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q");

  if (!query) {
    return NextResponse.json([]);
  }

  try {
    const foods = await prisma.foodItem.findMany({
      where: {
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { brand: { contains: query, mode: "insensitive" } },
        ],
      },
      take: 10,
    });
    const normalizedFoods = foods.map((food) => ({
      uniqueId: food.id,
      name: food.name,
      brand: food.brand || "Custom",
      dataType: "Custom",
      servingSize: food.servingSize,
      servingUnit: food.measurementUnit,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fats: food.fats,
      fiber: food.fiber,
      sugar: food.sugar,
      isCustom: true,
    }));

    return NextResponse.json(normalizedFoods);
  } catch (error) {
    console.error("Custom foods search error:", error);
    return NextResponse.json(
      { error: "Failed to search custom foods" },
      { status: 500 }
    );
  }
}
