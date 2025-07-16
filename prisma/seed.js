const { PrismaClient } = require("@prisma/client");
const { plans } = require("./seed-planuri-final.js");

const prisma = new PrismaClient();

async function seedPlans() {
  for (const plan of plans) {
    const existingPlan = await prisma.nutritionPlan.findFirst({
      where: { name: { equals: plan.name, mode: "insensitive" } },
    });

    if (existingPlan) {
      console.log(`Plan already exists: ${plan.name} - skipping`);
      continue;
    }

    const createdPlan = await prisma.nutritionPlan.create({
      data: {
        name: plan.name,
        type: plan.type,
        imageUrl: plan.imageUrl,
        dailyCalories: plan.dailyCalories,
        dailyProtein: plan.dailyProtein,
        dailyCarbs: plan.dailyCarbs,
        dailyFats: plan.dailyFats,
        dailyFiber: plan.dailyFiber,
        dailySugar: plan.dailySugar,
        meals: {
          create: plan.meals.map((meal) => {
            return {
              name: meal.name,
              calories: meal.calories,
              protein: meal.protein,
              carbs: meal.carbs,
              fats: meal.fats,
              fiber: meal.fiber,
              sugar: meal.sugar,
              mealFoods: {
                create: meal.foods.map((food) => {
                  return {
                    name: food.name,
                    quantity: food.quantity,
                    unit: food.unit,
                    calories: food.calories || 0,
                    protein: food.protein || 0,
                    carbs: food.carbs || 0,
                    fats: food.fats || 0,
                    fiber: food.fiber || 0,
                    sugar: food.sugar || 0,
                    ingredients: food.ingredients || [],
                    ingredients: food.ingredients || [],
                  };
                }),
              },
            };
          }),
        },
      },
    });

    console.log(`Created plan: ${createdPlan.name}`);
  }
}

seedPlans()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
