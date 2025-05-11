const { PrismaClient } = require("@prisma/client");
const { plans } = require("./seed-planuri-final.js");

const prisma = new PrismaClient();

async function getOrCreateFoodItem({ name, calories, protein, carbs, fats }) {
  let item = await prisma.foodItem.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });

  if (!item) {
    item = await prisma.foodItem.create({
      data: { name, calories, protein, carbs, fats },
    });
  }

  return item;
}

async function seedPlans() {
  for (const plan of plans) {
    const createdPlan = await prisma.nutritionPlan.create({
      data: {
        name: plan.name,
        type: plan.type,
        imageUrl: plan.imageUrl,
        dailyCalories: plan.dailyCalories,
        dailyProtein: plan.dailyProtein,
        dailyCarbs: plan.dailyCarbs,
        dailyFats: plan.dailyFats,
        meals: {
          create: await Promise.all(
            plan.meals.map(async (meal) => ({
              name: meal.name,
              calories: meal.calories,
              protein: meal.protein,
              carbs: meal.carbs,
              fats: meal.fats,
              mealFoods: {
                create: await Promise.all(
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
                      foodItem: { connect: { id: foodItem.id } },
                    };
                  })
                ),
              },
            }))
          ),
        },
      },
    });

    console.log(`✅ Created plan: ${createdPlan.name}`);
  }
}

seedPlans()
  .catch((e) => {
    console.error("❌ Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
