import { auth } from "@/app/auth";
import Link from "next/link";
import {
  UtensilsCrossed,
  Dumbbell,
  TrendingUp,
  Trophy,
  Calendar,
  BarChart3,
  Plus,
  Eye,
  Target,
} from "lucide-react";
import prisma from "@/lib/prisma";
import { checkProfileStatus } from "@/lib/auth-guard";
import MotivationFocusCards from "@/components/shared/motivation-focus-cards";
import HydrationCard from "@/components/home/hydration-card";
import MealConsistencyCard from "@/components/home/meal-consistency-card";
import { getTodayHydration, getMealConsistencyData } from "@/lib/actions";

export default async function LoggedPage() {
  await checkProfileStatus("/");
  const session = await auth();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: {
      nutritionPlan: true,
      mealLogs: {
        where: {
          date: {
            gte: today,
            lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
          },
        },
        include: {
          foodLogs: true,
        },
      },
    },
  });

  const total = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    fiber: 0,
    sugar: 0,
  };

  for (const mealLog of profile?.mealLogs || []) {
    for (const food of mealLog.foodLogs) {
      total.calories += food.calories;
      total.protein += food.protein;
      total.carbs += food.carbs;
      total.fats += food.fats;
      total.fiber += food.fiber;
      total.sugar += food.sugar;
    }
  }

  const calories = {
    consumed: Math.round(total.calories),
    burned: 0,
    goal: profile?.nutritionPlan?.dailyCalories,
  };
  const macros = {
    protein: Math.round(total.protein),
    carbs: Math.round(total.carbs),
    fats: Math.round(total.fats),
    fiber: Math.round(total.fiber),
    sugar: Math.round(total.sugar),
    goal: {
      protein: profile?.nutritionPlan?.dailyProtein,
      carbs: profile?.nutritionPlan?.dailyCarbs,
      fats: profile?.nutritionPlan?.dailyFats,
      fiber: profile?.nutritionPlan?.dailyFiber,
      sugar: profile?.nutritionPlan?.dailySugar,
    },
  };

  const hydrationData = await getTodayHydration();
  const consistencyData = await getMealConsistencyData();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-100 to-indigo-100 pt-[128px]">
      <header className="bg-white/80 backdrop-blur-sm border-b border-white/20 p-5">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="text-center md:text-left mb-6 md:mb-0">
              <div className="flex flex-col items-center md:items-start gap-4">
                <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                  Welcome back!
                </h1>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    {session?.user?.firstName?.[0]?.toUpperCase() || "U"}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xl md:text-2xl font-semibold text-gray-800 text-left">
                      {session?.user?.firstName}
                    </span>
                    <time className="flex items-center gap-2 text-gray-600 mt-1">
                      <Calendar className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        {new Date().toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                    </time>
                  </div>
                </div>
              </div>
            </div>

            <aside className="flex items-center gap-4">
              <div className="flex flex-col items-center">
                <h2 className="text-2xl font-bold text-gray-900">
                  {Math.floor(
                    Math.min(100, (calories.consumed / calories.goal) * 100)
                  ) || 0}
                  %
                </h2>
                <p className="text-sm text-gray-600">Daily Goal</p>
              </div>
              <div className="w-16 h-16 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg">
                <Trophy className="w-8 h-8 text-white" />
              </div>
            </aside>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {profile?.nutritionPlan ? (
          <>
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <article className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                <header className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Calories
                  </h3>
                  <UtensilsCrossed className="w-6 h-6 text-emerald-500" />
                </header>

                <div className="relative flex items-center justify-center mb-4">
                  <svg
                    width="100"
                    height="100"
                    className="transform -rotate-90"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="#f3f4f6"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="url(#caloriesGradient)"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={2 * Math.PI * 40}
                      strokeDashoffset={
                        2 *
                        Math.PI *
                        40 *
                        (1 - Math.min(calories.consumed / calories.goal, 1))
                      }
                      strokeLinecap="round"
                      className="transition-all duration-1000 ease-out"
                    />
                    <defs>
                      <linearGradient
                        id="caloriesGradient"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="100%"
                      >
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#2563eb" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-gray-900">
                      {Math.floor((calories.consumed / calories.goal) * 100)}%
                    </span>
                  </div>
                </div>

                <footer className="text-center">
                  <div className="text-sm text-gray-600 mb-1">
                    <span className="font-semibold text-gray-900">
                      {calories.consumed}
                    </span>{" "}
                    / {calories.goal} kcal
                  </div>
                  <div className="text-xs text-gray-500">
                    Burned: {calories.burned} kcal
                  </div>
                </footer>
              </article>

              <article className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                <header className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Macros
                  </h3>
                  <TrendingUp className="w-6 h-6 text-blue-500" />
                </header>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Protein</span>
                      <span className="font-medium">
                        {macros.protein}g / {macros.goal.protein}g
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-red-500 to-red-600 h-2 rounded-full transition-all duration-1000 ease-out"
                        style={{
                          width: `${Math.min(
                            100,
                            (macros.protein / macros.goal.protein) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Carbs</span>
                      <span className="font-medium">
                        {macros.carbs}g / {macros.goal.carbs}g
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-2 rounded-full transition-all duration-1000 ease-out"
                        style={{
                          width: `${Math.min(
                            100,
                            (macros.carbs / macros.goal.carbs) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Fats</span>
                      <span className="font-medium">
                        {macros.fats}g / {macros.goal.fats}g
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-1000 ease-out"
                        style={{
                          width: `${Math.min(
                            100,
                            (macros.fats / macros.goal.fats) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Fiber</span>
                      <span className="font-medium">
                        {macros.fiber}g / {macros.goal.fiber}g
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-1000 ease-out"
                        style={{
                          width: `${Math.min(
                            100,
                            (macros.fiber / macros.goal.fiber) * 100
                          )}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </article>

              <HydrationCard hydrationData={hydrationData} />
              <MealConsistencyCard consistencyData={consistencyData} />
            </section>

            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <Link
                href="/nutrition/diary"
                className="group bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white p-6 rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105"
              >
                <header className="flex items-center justify-between mb-3">
                  <Plus className="w-8 h-8" />
                  <UtensilsCrossed className="w-6 h-6 opacity-70" />
                </header>
                <h3 className="font-bold text-lg mb-1">Add Food</h3>
                <p className="text-emerald-100 text-sm">Track your nutrition</p>
              </Link>

              <Link
                href="/workouts/add"
                className="group bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white p-6 rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105"
              >
                <header className="flex items-center justify-between mb-3">
                  <Plus className="w-8 h-8" />
                  <Dumbbell className="w-6 h-6 opacity-70" />
                </header>
                <h3 className="font-bold text-lg mb-1">Add Workout</h3>
                <p className="text-blue-100 text-sm">Log your exercise</p>
              </Link>

              <Link
                href="/nutrition/diary"
                className="group bg-white hover:bg-gray-50 text-gray-900 p-6 rounded-2xl shadow-lg border border-gray-200 transition-all duration-300 hover:shadow-xl hover:scale-105"
              >
                <header className="flex items-center justify-between mb-3">
                  <Eye className="w-8 h-8 text-gray-600" />
                  <Target className="w-6 h-6 text-gray-400" />
                </header>
                <h3 className="font-bold text-lg mb-1">View Diary</h3>
                <p className="text-gray-600 text-sm">Check your progress</p>
              </Link>

              <Link
                href="/nutrition/analytics"
                className="group bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white p-6 rounded-2xl shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105"
              >
                <header className="flex items-center justify-between mb-3">
                  <BarChart3 className="w-8 h-8" />
                  <TrendingUp className="w-6 h-6 opacity-70" />
                </header>
                <h3 className="font-bold text-lg mb-1">Analytics</h3>
                <p className="text-purple-100 text-sm">View reports</p>
              </Link>
            </section>
          </>
        ) : (
          <section className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 text-center mb-8">
            <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              No Nutrition Plan Selected
            </h2>
            <p className="text-gray-600 mb-6">
              Choose a nutrition plan to start tracking your progress
            </p>
            <Link
              href="/nutrition"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-6 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300 hover:shadow-xl"
            >
              <UtensilsCrossed className="w-5 h-5" />
              Choose Plan
            </Link>
          </section>
        )}

        <MotivationFocusCards />
      </main>
    </div>
  );
}
