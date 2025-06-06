const { PrismaClient } = require("@prisma/client");
const { plans } = require("./seed-planuri-final.js");

const prisma = new PrismaClient();

async function getOrCreateFoodItem({
  name,
  calories,
  protein,
  carbs,
  fats,
  fiber,
  sugar,
}) {
  let item = await prisma.foodItem.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });

  if (item) return item;

  return await prisma.foodItem.create({
    data: { name, calories, protein, carbs, fats, fiber, sugar },
  });
}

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
          create: await Promise.all(
            plan.meals.map(async (meal) => {
              const createdMealFoods = await Promise.all(
                meal.foods.map(async (food) => {
                  const foodItem = await getOrCreateFoodItem(food);
                  return {
                    name: food.name,
                    quantity: food.quantity,
                    unit: food.unit,
                    calories: food.calories,
                    protein: food.protein,
                    carbs: food.carbs,
                    fats: food.fats,
                    fiber: food.fiber,
                    sugar: food.sugar,
                    foodItem: { connect: { id: foodItem.id } },
                  };
                })
              );

              return {
                name: meal.name,
                calories: meal.calories,
                protein: meal.protein,
                carbs: meal.carbs,
                fats: meal.fats,
                fiber: meal.fiber,
                sugar: meal.sugar,
                mealFoods: { create: createdMealFoods },
              };
            })
          ),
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
