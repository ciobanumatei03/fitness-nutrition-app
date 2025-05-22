import { PrismaClient } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { activateNutritionPlan } from "@/lib/actions";

const prisma = new PrismaClient();

export default async function NutritionDetailsPage({ params }) {
  const { type } = await params;
  const plan = await prisma.nutritionPlan.findFirst({
    where: { type: type },
    include: {
      meals: {
        orderBy: { name: "asc" },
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

  if (!plan) return notFound();

  const groupedMeals = {
    breakfast: plan.meals.filter((meal) =>
      meal.name.toLowerCase().includes("breakfast")
    ),
    lunch: plan.meals.filter((meal) =>
      meal.name.toLowerCase().includes("lunch")
    ),
    dinner: plan.meals.filter((meal) =>
      meal.name.toLowerCase().includes("dinner")
    ),
    snacks: plan.meals.filter((meal) =>
      meal.name.toLowerCase().includes("snack")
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
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-amber-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z"
                />
              </svg>
            }
          />
          <MacroCard
            label="Protein"
            value={`${plan.dailyProtein}g`}
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-indigo-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
            }
          />
          <MacroCard
            label="Carbs"
            value={`${plan.dailyCarbs}g`}
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-amber-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                />
              </svg>
            }
          />
          <MacroCard
            label="Fats"
            value={`${plan.dailyFats}g`}
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-rose-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
                />
              </svg>
            }
          />
        </section>
        <section className="grid grid-cols-2 gap-4 mb-12">
          <MacroCard
            label="Fiber"
            value={`${plan.dailyFiber}g`}
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-purple-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4"
                />
              </svg>
            }
          />
          <MacroCard
            label="Sugar"
            value={`${plan.dailySugar}g`}
            icon={
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6 text-pink-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
          />
        </section>

        <section className="mb-16">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-7 w-7 text-emerald-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
              />
            </svg>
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
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                                />
                              </svg>
                            </div>
                            Breakfast
                          </>
                        )}
                        {key === "lunch" && (
                          <>
                            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
                                />
                              </svg>
                            </div>
                            Lunch
                          </>
                        )}
                        {key === "dinner" && (
                          <>
                            <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                                />
                              </svg>
                            </div>
                            Dinner
                          </>
                        )}
                        {key === "snacks" && (
                          <>
                            <div className="p-2 bg-rose-100 text-rose-600 rounded-lg">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                                />
                              </svg>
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
          <form action={activateNutritionPlan.bind(null, plan.id)}>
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
