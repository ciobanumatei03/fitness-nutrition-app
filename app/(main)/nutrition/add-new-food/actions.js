"use server";
import { foodSchema } from "@/lib/validations";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function addCustomFood(prevState, formData) {
  const data = {
    name: formData.get("name"),
    brand: formData.get("brand"),
    measurementUnit: formData.get("measurementUnit"),
    servingSize: Number(formData.get("servingSize")),
    calories: Number(formData.get("calories")),
    protein: Number(formData.get("protein")),
    carbs: Number(formData.get("carbs")),
    fats: Number(formData.get("fats")),
    fiber: Number(formData.get("fiber")),
    sugar: Number(formData.get("sugar")),
  };

  const result = foodSchema.safeParse(data);

  if (!result.success) {
    return {
      ...data,
      errors: result.error.flatten().fieldErrors,
    };
  }

  try {
    const food = await prisma.foodItem.create({
      data: {
        ...data,
      },
    });

    revalidatePath("/nutrition/diary");
    revalidatePath("/nutrition/analytics");

    return {
      success: true,
      successMessage: `${food.name} ${
        food.brand ? `(-${food.brand})` : ""
      } added successfully`,
      createdFood: {
        id: food.id,
        name: food.name,
        brand: food.brand,
        servingSize: food.servingSize,
        servingUnit: food.measurementUnit,
        calories: food.calories,
        protein: food.protein,
        carbs: food.carbs,
        fats: food.fats,
        fiber: food.fiber,
        sugar: food.sugar,
        isCustom: true,
      },
    };
  } catch (error) {
    console.error("Error adding custom food:", error);
    return {
      ...data,
      errors: {
        form: "Failed to add custom food. Please try again.",
      },
    };
  }
}
