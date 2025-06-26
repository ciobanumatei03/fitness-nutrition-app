import prisma from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { activateNutritionPlan } from "@/lib/actions";
import { auth } from "@/app/auth";
import {
  Flame,
  Beef,
  Wheat,
  Droplet,
  Leaf,
  Candy,
  Egg,
  Sandwich,
  UtensilsCrossed,
  Cookie,
} from "lucide-react";

export default async function NutritionDetailsPage({ params }) {
  const { type } = await params;
  const session = await auth();
  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  let plan;

  if (type === "custom") {
    plan = await prisma.customNutritionPlan.findUnique({
      where: { profileId: profile.id },
      include: {
        meals: {
          include: {
            mealFoods: {
              orderBy: { calories: "desc" },
              include: {
                foodItem: true,
              },
            },
          },
        },
      },
    });
  } else {
    plan = await prisma.nutritionPlan.findFirst({
      where: { type: type },
      include: {
        meals: {
          include: {
            mealFoods: {
              include: {
                foodItem: true,
              },
            },
          },
        },
      },
    });
  }

  if (!plan) return notFound();

  const groupedMeals = {
    breakfast: plan.meals.filter(
      (meal) =>
        meal.name.toLowerCase().includes("breakfast") ||
        meal.name.toLowerCase().includes("mic dejun")
    ),
    lunch: plan.meals.filter(
      (meal) =>
        meal.name.toLowerCase().includes("lunch") ||
        meal.name.toLowerCase().includes("prânz")
    ),
    dinner: plan.meals.filter(
      (meal) =>
        meal.name.toLowerCase().includes("dinner") ||
        meal.name.toLowerCase().includes("cină")
    ),
    snacks: plan.meals.filter(
      (meal) =>
        meal.name.toLowerCase().includes("snack") ||
        meal.name.toLowerCase().includes("gustări")
    ),
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white pt-[128px]">
      <section className="relative h-[400px] overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-teal-500">
          <div className="absolute inset-0 opacity-20 transform scale-110">
            <Image
              src="/patterns/topography.svg"
              alt=""
              fill
              className="object-cover"
              style={{ transform: "translateY(-10px)" }}
            />
          </div>
          <div className="absolute inset-0 bg-black opacity-30"></div>
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-gray-50 to-transparent"></div>

        <div className="relative h-full max-w-6xl mx-auto px-4 sm:px-6 flex flex-col justify-end pb-16">
          <div className="animate-fadeInUp">
            <span className="inline-block px-4 py-2 rounded-full text-sm font-semibold text-white bg-emerald-700 bg-opacity-80 backdrop-blur-sm mb-4">
              Nutrition Plan
            </span>
            <h1 className="text-5xl sm:text-6xl font-extrabold mb-4 text-white drop-shadow-md">
              {plan.name}
            </h1>
            <p className="text-xl sm:text-2xl text-gray-100 capitalize max-w-xl">
              {plan.type} plan designed for optimal health and performance
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto -mt-10 relative pb-20">
        <div className="relative aspect-[4/2] w-full rounded-2xl overflow-hidden shadow-2xl transform transition-all hover:scale-[1.01] mb-12">
          <Image
            src={plan.imageUrl}
            alt={plan.name}
            fill
            className="object-cover"
            priority
          />

          <div className="absolute bottom-0 left-0 p-6 flex items-center gap-2">
            <span className="bg-emerald-500 h-3 w-3 rounded-full"></span>
            <h2 className="text-white text-2xl font-bold">{plan.name}</h2>
          </div>
        </div>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
          <MacroCard
            label="Daily Calories"
            value={`${plan.dailyCalories} kcal`}
            icon={<Flame className="h-6 w-6 text-amber-500" />}
          />
          <MacroCard
            label="Protein"
            value={`${plan.dailyProtein}g`}
            icon={<Beef className="h-6 w-6 text-red-600" />}
          />
          <MacroCard
            label="Carbs"
            value={`${plan.dailyCarbs}g`}
            icon={<Wheat className="h-6 w-6 text-yellow-500" />}
          />
          <MacroCard
            label="Fats"
            value={`${plan.dailyFats}g`}
            icon={<Droplet className="h-6 w-6 text-blue-500" />}
          />
        </section>
        <section className="grid grid-cols-2 gap-4 mb-12">
          <MacroCard
            label="Fiber"
            value={`${plan.dailyFiber}g`}
            icon={<Leaf className="h-6 w-6 text-green-500" />}
          />
          <MacroCard
            label="Sugar"
            value={`${plan.dailySugar}g`}
            icon={<Candy className="h-6 w-6 text-red-500" />}
          />
        </section>

        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 flex items-center gap-2">
            <UtensilsCrossed className="h-7 w-7 text-emerald-600" />
            Daily Meal Plan
          </h2>

          <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
            <div className="p-6">
              {Object.entries(groupedMeals).map(
                ([key, meals]) =>
                  meals.length > 0 && (
                    <div key={key} className="mb-10 last:mb-0">
                      <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                        {key === "breakfast" && (
                          <>
                            <div className="p-2 bg-amber-100 text-amber-600 rounded-lg">
                              <Egg className="h-5 w-5" />
                            </div>
                            Breakfast
                          </>
                        )}
                        {key === "lunch" && (
                          <>
                            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                              <Sandwich className="h-5 w-5" />
                            </div>
                            Lunch
                          </>
                        )}
                        {key === "dinner" && (
                          <>
                            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                              <UtensilsCrossed className="h-5 w-5" />
                            </div>
                            Dinner
                          </>
                        )}
                        {key === "snacks" && (
                          <>
                            <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                              <Cookie className="h-5 w-5" />
                            </div>
                            Snacks
                          </>
                        )}
                      </h3>
                      <div className="space-y-6">
                        {meals.map((meal) => (
                          <div
                            key={meal.id}
                            className="bg-gray-50 rounded-xl p-6 border border-gray-100"
                          >
                            <div className="flex justify-between items-start mb-4">
                              <h4 className="text-lg font-bold text-gray-800">
                                {meal.name}
                              </h4>
                              <div className="flex gap-2">
                                <div className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full text-sm font-medium">
                                  Cal: {meal.calories}
                                </div>
                                <div className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm font-medium">
                                  P: {meal.protein}g
                                </div>
                                <div className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full text-sm font-medium">
                                  C: {meal.carbs}g
                                </div>
                                <div className="bg-rose-100 text-rose-800 px-3 py-1 rounded-full text-sm font-medium">
                                  F: {meal.fats}g
                                </div>
                                <div className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm font-medium">
                                  Fi: {meal.fiber}g
                                </div>
                                <div className="bg-pink-100 text-pink-800 px-3 py-1 rounded-full text-sm font-medium">
                                  S: {meal.sugar}g
                                </div>
                              </div>
                            </div>
                            <div className="overflow-x-auto">
                              <table className="w-full">
                                <thead>
                                  <tr className="text-sm text-gray-500 border-b">
                                    <th className="py-3 pr-4 text-left">
                                      Food Item
                                    </th>
                                    <th className="py-3 pr-4 text-left">
                                      Quantity
                                    </th>
                                    <th className="py-3 pr-4 text-right">
                                      Calories
                                    </th>
                                    <th className="py-3 pr-4 text-right">
                                      Protein
                                    </th>
                                    <th className="py-3 pr-4 text-right">
                                      Carbs
                                    </th>
                                    <th className="py-3 pr-4 text-right">
                                      Fats
                                    </th>
                                    <th className="py-3 pr-4 text-right">
                                      Fiber
                                    </th>
                                    <th className="py-3 pr-4 text-right">
                                      Sugar
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {meal.mealFoods.map((food) => (
                                    <tr
                                      key={food.id}
                                      className="border-b border-gray-100 text-sm text-gray-600"
                                    >
                                      <td className="py-3 pr-4 font-medium">
                                        {food.name}
                                      </td>
                                      <td className="py-3 pr-4 text-gray-500">
                                        {food.quantity} {food.unit}
                                      </td>
                                      <td className="py-3 pr-4 text-right">
                                        {food.calories}
                                      </td>
                                      <td className="py-3 pr-4 text-right">
                                        {food.protein}
                                      </td>
                                      <td className="py-3 pr-4 text-right">
                                        {food.carbs}
                                      </td>
                                      <td className="py-3 pr-4 text-right">
                                        {food.fats}
                                      </td>
                                      <td className="py-3 pr-4 text-right">
                                        {food.fiber}
                                      </td>
                                      <td className="py-3 pr-4 text-right">
                                        {food.sugar}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )
              )}
            </div>
          </div>
        </section>

        <div className="mt-16 flex justify-between">
          <Link
            href="/nutrition"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-100 text-gray-800 rounded-xl font-semibold hover:bg-gray-200 transition"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                clipRule="evenodd"
              />
            </svg>
            Back to Plans
          </Link>
          <form action={activateNutritionPlan.bind(null, plan.id, type)}>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-xl font-bold transition mt-6"
            >
              Activate Plan
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

function MacroCard({ label, value, icon }) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition transform hover:-translate-y-1">
      <div className="flex items-center gap-3 mb-2">
        <div className="text-2xl">{icon}</div>
        <p className="text-sm text-gray-500 font-medium">{label}</p>
      </div>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
