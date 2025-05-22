import { auth } from "@/app/auth";
import Link from "next/link";
import {
  MdFastfood,
  MdFitnessCenter,
  MdShowChart,
  MdEmojiEvents,
  MdCalendarToday,
} from "react-icons/md";
import prisma from "@/lib/prisma";
import { checkProfileStatus } from "@/lib/auth-guard";
import MotivationFocusCards from "@/components/shared/motivation-focus-cards";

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
  const weightHistory = [80, 79.5, 79, 78.8, 78.5];
  const streak = 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[var(--background)] to-[var(--primary)] pt-30">
      <div className="w-full bg-transparent rounded-3xl shadow-md py-8 px-6 flex flex-col md:flex-row items-center justify-between mb-15">
        <div>
          <h2 className="text-4xl font-extrabold mb-2 drop-shadow-lg text-gradient">
            Welcome back, {session?.user?.firstName}!
          </h2>
          <p className="text-[var(--secondary-dark)] text-lg flex items-center gap-2">
            <MdCalendarToday className="inline" />{" "}
            {new Date().toLocaleDateString()}
          </p>
        </div>
        <div className="flex flex-col items-center mt-6 md:mt-0">
          <div className="w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center text-[var(--primary)] text-5xl font-bold border-4 border-[var(--secondary)]">
            {session?.user?.firstName?.[0]?.toUpperCase() || "U"}
          </div>
          <span className="text-white mt-2 font-semibold">
            {session?.user?.firstName}
          </span>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 pb-12">
        {profile?.nutritionPlan && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-15 mt-15">
            <div className="card">
              <MdFastfood className="absolute right-4 top-4 text-[var(--primary-light)] text-4xl opacity-60" />
              <h3 className="text-lg font-bold text-[var(--primary)] mb-2">
                Calories
              </h3>
              <div className="relative flex items-center justify-center mb-2">
                <svg width="80" height="80">
                  <circle
                    cx="40"
                    cy="40"
                    r="34"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="40"
                    cy="40"
                    r="34"
                    stroke="url(#caloriesGradient)"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={2 * Math.PI * 34}
                    strokeDashoffset={
                      2 * Math.PI * 34 * (1 - calories.consumed / calories.goal)
                    }
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient
                      id="caloriesGradient"
                      x1="0"
                      y1="0"
                      x2="80"
                      y2="80"
                    >
                      <stop offset="0%" stopColor="var(--primary)" />
                      <stop offset="100%" stopColor="var(--secondary)" />
                    </linearGradient>
                  </defs>
                </svg>
                <span className="absolute text-xl font-bold text-[var(--primary)]">
                  {Math.round((calories.consumed / calories.goal) * 100)}%
                </span>
              </div>
              <div className="text-sm text-gray-600">
                <b>{calories.consumed}</b> / {calories.goal} kcal
              </div>
              <div className="text-xs text-gray-400">
                Burned: {calories.burned} kcal
              </div>
            </div>
            <div className="card">
              <MdShowChart className="absolute right-4 top-4 text-[var(--secondary)] text-4xl opacity-60" />
              <h3 className="text-lg font-bold text-[var(--secondary)] mb-2">
                Macros
              </h3>
              <div className="w-full">
                <div className="mb-1 text-sm">
                  Protein: <b>{macros.protein}g</b> / {macros.goal.protein}g
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className="bg-[var(--primary)] h-2 rounded-full"
                      style={{
                        width: `${
                          (macros.protein / macros.goal.protein) * 100
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="mb-1 text-sm">
                  Carbs: <b>{macros.carbs}g</b> / {macros.goal.carbs}g
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className="bg-[var(--secondary)] h-2 rounded-full"
                      style={{
                        width: `${(macros.carbs / macros.goal.carbs) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="mb-1 text-sm">
                  Fats: <b>{macros.fats}g</b> / {macros.goal.fats}g
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className="bg-yellow-400 h-2 rounded-full"
                      style={{
                        width: `${(macros.fats / macros.goal.fats) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="mb-1 text-sm">
                  Fiber: <b>{macros.fiber}g</b> / {macros.goal.fiber}g
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{
                        width: `${(macros.fiber / macros.goal.fiber) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div className="mb-1 text-sm">
                  Sugar: <b>{macros.sugar}g</b> / {macros.goal.sugar}g
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className="bg-pink-500 h-2 rounded-full"
                      style={{
                        width: `${(macros.sugar / macros.goal.sugar) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="card">
              <MdFitnessCenter className="absolute right-4 top-4 text-[var(--primary)] text-4xl opacity-60" />
              <h3 className="text-lg font-bold text-[var(--primary)] mb-2">
                Progress
              </h3>
              <div className="w-full text-center">
                <div className="mb-1 text-sm">
                  Current weight:{" "}
                  <b>{weightHistory[weightHistory.length - 1]} kg</b>
                </div>
                <div className="mb-1 text-xs text-gray-400">
                  Last 5 days: {weightHistory.join(" → ")} kg
                </div>
              </div>
            </div>
            <div className="card">
              <MdEmojiEvents className="absolute right-4 top-4 text-yellow-500 text-4xl opacity-60" />
              <h3 className="text-lg font-bold text-yellow-500 mb-2">Streak</h3>
              <div className="text-4xl font-extrabold text-yellow-500 mb-1">
                {streak}
              </div>
              <div className="text-sm text-gray-600">days in a row</div>
            </div>
          </div>
        )}

        {!profile?.nutritionPlan && <h2>No plan selected</h2>}

        <div className="flex flex-wrap gap-4 mb-15 justify-center">
          <Link
            href={`/nutrition/diary?id=${profile?.id}`}
            className="bg-[var(--primary)] text-white px-6 py-3 rounded-lg font-semibold shadow hover:bg-[var(--primary-dark)] transition flex items-center gap-2"
          >
            <MdFastfood /> Add Food
          </Link>
          <Link
            href="/workouts/add"
            className="bg-[var(--secondary)] text-white px-6 py-3 rounded-lg font-semibold shadow hover:bg-[var(--secondary-dark)] transition flex items-center gap-2"
          >
            <MdFitnessCenter /> Add Workout
          </Link>
          <Link
            href={`/nutrition/diary?id=${profile?.id}`}
            className="bg-white text-[var(--primary)] px-6 py-3 rounded-lg font-semibold shadow border border-[var(--primary)] hover:bg-[var(--primary-light)] transition flex items-center gap-2"
          >
            View Diary
          </Link>
        </div>

        <MotivationFocusCards />
      </main>
    </div>
  );
}
