"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  PieChart,
  Plus,
  UtensilsCrossed,
  Target,
  Award,
  Clock,
  Droplets,
  Zap,
  Activity,
  BarChart3,
  Flame,
} from "lucide-react";
import Link from "next/link";

import DiaryModal from "./diary-modal";
import { changeDiaryDate } from "@/lib/actions";

const mealTimes = ["Breakfast", "Lunch", "Dinner", "Snacks"];

export default function NutritionDiaryPageClient({
  totals,
  caloriesBurned = 0,
  initialDate,
  initialFoods,
  dailyGoal,
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [date, setDate] = useState(initialDate);
  const [foods, setFoods] = useState(initialFoods);
  const [dailyTotals, setDailyTotals] = useState(totals);

  useEffect(() => {
    setDate(initialDate);
    setFoods(initialFoods);
    setDailyTotals(totals);
  }, [initialDate, initialFoods, totals]);

  const [showModal, setShowModal] = useState(false);
  const [selectedMealTime, setSelectedMealTime] = useState(null);
  const [isPending, startTransition] = useTransition();

  const formatDate = (date) => {
    return date.toLocaleDateString("en-CA", {
      timeZone: "Europe/Bucharest",
    });
  };

  async function handleDateChange(amount) {
    const newDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );
    newDate.setDate(newDate.getDate() + amount);

    const today = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      new Date().getDate()
    );

    if (newDate > today) return;

    startTransition(async () => {
      const result = await changeDiaryDate(formatDate(newDate));

      if (result.success) {
        setDate(new Date(result.date));
        setFoods(result.foods);
        setDailyTotals(result.totals);

        const params = new URLSearchParams(searchParams.toString());
        params.set("date", formatDate(newDate));
        router.replace(`/nutrition/diary?${params.toString()}`);
      }
    });
  }

  const addFood = (meal) => {
    setSelectedMealTime(meal);
    setShowModal(true);
  };

  const getProgress = (current, goal) => Math.min(100, (current / goal) * 100);
  const caloriesProgress = getProgress(
    dailyTotals.calories,
    dailyGoal.calories || 2000
  );
  const proteinProgress = getProgress(dailyTotals.protein, dailyGoal.protein);
  const carbsProgress = getProgress(dailyTotals.carbs, dailyGoal.carbs);
  const fatProgress = getProgress(dailyTotals.fat, dailyGoal.fat);

  const remainingCalories = (dailyGoal.calories || 2000) - dailyTotals.calories;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 pt-[148px] pb-10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col items-center gap-3 md:gap-4 mb-8 px-4 sm:px-0">
          <div className="flex justify-between sm:justify-normal items-center gap-4 sm:gap-6 mb-2 sm:mb-0">
            <button
              onClick={() => handleDateChange(-1)}
              className="p-2 sm:p-3 rounded-full hover:bg-white/50 transition-colors backdrop-blur-sm shadow-lg"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
            </button>
            <h1 className="text-xl sm:text-4xl font-extrabold flex items-center gap-2 sm:gap-3 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              <Calendar className="w-5 h-5 sm:w-8 sm:h-8 text-[var(--primary)]" />
              <span>{formatDate(date)}</span>
            </h1>
            <button
              onClick={() => handleDateChange(1)}
              className="p-2 sm:p-3 rounded-full hover:bg-white/50 transition-colors backdrop-blur-sm shadow-lg"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6 text-gray-600" />
            </button>
          </div>

          <Link
            href="/nutrition/analytics"
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-purple-700 hover:to-indigo-700 transition-all transform hover:scale-105 shadow-lg"
          >
            <BarChart3 className="w-5 h-5" />
            View Analytics & AI Reports
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
              <div className="flex items-center gap-3 mb-4">
                <Target className="w-6 h-6 text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-800">Daily Goal</h3>
              </div>
              <div className="text-center">
                <div className="relative w-24 h-24 mx-auto mb-4">
                  <svg
                    className="w-24 h-24 transform -rotate-90"
                    viewBox="0 0 100 100"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="transparent"
                      className="text-gray-200"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="transparent"
                      strokeDasharray={`${caloriesProgress * 2.51} 251`}
                      className="text-indigo-600"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold text-gray-800">
                      {Math.round(caloriesProgress)}%
                    </span>
                  </div>
                </div>
                <p className="text-2xl font-bold text-gray-800">
                  {Math.round(dailyTotals.calories)}
                </p>
                <p className="text-sm text-gray-500">
                  of {dailyGoal.calories || 2000} kcal
                </p>
                <p
                  className={`text-sm font-medium mt-2 ${
                    remainingCalories > 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {remainingCalories > 0
                    ? `${Math.round(remainingCalories)} left`
                    : `${Math.round(Math.abs(remainingCalories))} over`}
                </p>
              </div>
            </div>

            <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
              <div className="flex items-center gap-3 mb-4">
                <Activity className="w-6 h-6 text-purple-600" />
                <h3 className="text-lg font-bold text-gray-800">Quick Stats</h3>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Meals logged</span>
                  <span className="font-semibold text-gray-800">
                    {
                      mealTimes.filter(
                        (meal) => foods[meal] && foods[meal].length > 0
                      ).length
                    }
                    /4
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total foods</span>
                  <span className="font-semibold text-gray-800">
                    {mealTimes.reduce(
                      (total, meal) => total + (foods[meal]?.length || 0),
                      0
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Avg per meal</span>
                  <span className="font-semibold text-gray-800">
                    {Math.round(dailyTotals.calories / 4)} kcal
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 flex items-center gap-1">
                    Calories burned
                  </span>
                  <span className="font-semibold text-orange-600">
                    {caloriesBurned} kcal
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Net calories</span>
                  <span
                    className={`font-semibold ${
                      dailyTotals.calories - caloriesBurned > 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {Math.round(dailyTotals.calories - caloriesBurned)} kcal
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-cyan-100 rounded-2xl shadow-xl p-6 border border-blue-200/50">
              <div className="flex items-center gap-3 mb-3">
                <Droplets className="w-6 h-6 text-blue-600" />
                <h3 className="text-lg font-bold text-blue-800">Hydration</h3>
              </div>
              <p className="text-sm text-blue-700 mb-3">
                Don&apos;t forget to drink water throughout the day!
              </p>
              <div className="flex gap-2">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="w-4 h-6 bg-blue-200 rounded-full opacity-30"
                  />
                ))}
              </div>
              <p className="text-xs text-blue-600 mt-2">
                Track your water intake
              </p>
            </div>

            <div className="bg-gradient-to-br from-yellow-50 to-orange-100 rounded-2xl shadow-xl p-6 border border-yellow-200/50">
              <div className="flex items-center gap-3 mb-3">
                <Award className="w-6 h-6 text-yellow-600" />
                <h3 className="text-lg font-bold text-yellow-800">
                  Today&apos;s Goal
                </h3>
              </div>
              <p className="text-sm text-yellow-700">
                {caloriesProgress >= 90 && caloriesProgress <= 110
                  ? "🎉 Perfect calorie balance!"
                  : caloriesProgress < 90
                  ? "Keep going! Add more meals."
                  : "Great job! Watch portion sizes."}
              </p>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-8">
            <div className="bg-white/90 backdrop-blur-md rounded-2xl shadow-xl p-8 border border-white/20">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                <PieChart className="w-6 h-6 text-[var(--primary)]" />
                Daily Nutrition Summary
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 text-center backdrop-blur-sm border border-blue-200/50">
                  <Zap className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm text-blue-600 font-medium">Calories</p>
                  <p className="text-3xl font-bold text-blue-700">
                    {Math.round(dailyTotals.calories)}
                  </p>
                  <p className="text-xs text-blue-500">kcal</p>
                  <div className="w-full bg-blue-200/50 h-2 rounded-full mt-3">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${caloriesProgress}%` }}
                    ></div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-6 text-center backdrop-blur-sm border border-red-200/50 relative overflow-hidden">
                  <div className="relative z-10">
                    <div className="relative w-8 h-8 mx-auto mb-2">
                      <Image
                        src="/icons/protein.png"
                        alt="Protein"
                        fill
                        sizes="32px"
                        className="object-contain"
                      />
                    </div>
                    <p className="text-sm text-red-600 font-medium">Protein</p>
                    <p className="text-3xl font-bold text-red-700">
                      {Math.round(dailyTotals.protein)}g
                    </p>
                    <p className="text-xs text-red-500">
                      Goal: {dailyGoal.protein}g
                    </p>
                    <div className="w-full bg-red-200/50 h-2 rounded-full mt-3">
                      <div
                        className="bg-gradient-to-r from-red-500 to-red-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${proteinProgress}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="absolute top-2 right-2 opacity-10">
                    <div className="relative w-12 h-12">
                      <Image
                        src="/icons/protein.png"
                        alt="Protein"
                        fill
                        sizes="48px"
                        className="object-contain"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-6 text-center backdrop-blur-sm border border-yellow-200/50 relative overflow-hidden">
                  <div className="relative z-10">
                    <div className="relative w-8 h-8 mx-auto mb-2">
                      <Image
                        src="/icons/carbohydrates.png"
                        alt="Carbohydrates"
                        fill
                        sizes="32px"
                        className="object-contain"
                      />
                    </div>
                    <p className="text-sm text-yellow-600 font-medium">Carbs</p>
                    <p className="text-3xl font-bold text-yellow-700">
                      {Math.round(dailyTotals.carbs)}g
                    </p>
                    <p className="text-xs text-yellow-500">
                      Goal: {dailyGoal.carbs}g
                    </p>
                    <div className="w-full bg-yellow-200/50 h-2 rounded-full mt-3">
                      <div
                        className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${carbsProgress}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="absolute top-2 right-2 opacity-10">
                    <div className="relative w-12 h-12">
                      <Image
                        src="/icons/carbohydrates.png"
                        alt="Carbohydrates"
                        fill
                        sizes="48px"
                        className="object-contain"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 text-center backdrop-blur-sm border border-green-200/50 relative overflow-hidden">
                  <div className="relative z-10">
                    <div className="relative w-8 h-8 mx-auto mb-2">
                      <Image
                        src="/icons/fat.png"
                        alt="Fat"
                        fill
                        sizes="32px"
                        className="object-contain"
                      />
                    </div>
                    <p className="text-sm text-green-600 font-medium">Fat</p>
                    <p className="text-3xl font-bold text-green-700">
                      {Math.round(dailyTotals.fat)}g
                    </p>
                    <p className="text-xs text-green-500">
                      Goal: {dailyGoal.fat}g
                    </p>
                    <div className="w-full bg-green-200/50 h-2 rounded-full mt-3">
                      <div
                        className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${fatProgress}%` }}
                      ></div>
                    </div>
                  </div>
                  <div className="absolute top-2 right-2 opacity-10">
                    <div className="relative w-12 h-12">
                      <Image
                        src="/icons/fat.png"
                        alt="Fat"
                        fill
                        sizes="48px"
                        className="object-contain"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 text-center backdrop-blur-sm border border-purple-200/50 relative overflow-hidden">
                  <div className="relative z-10">
                    <div className="relative w-8 h-8 mx-auto mb-2">
                      <Image
                        src="/icons/fiber.png"
                        alt="Fiber"
                        fill
                        sizes="32px"
                        className="object-contain"
                      />
                    </div>
                    <p className="text-sm text-purple-600 font-medium">Fiber</p>
                    <p className="text-2xl font-bold text-purple-700">
                      {Math.round(dailyTotals.fiber)}g
                    </p>
                    <p className="text-xs text-purple-600">
                      Goal: {dailyGoal.fiber}g
                    </p>
                    <div className="w-full bg-purple-200/50 h-2 rounded-full mt-3">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(
                            100,
                            (dailyTotals.fiber / dailyGoal.fiber) * 100
                          )}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                  <div className="absolute top-2 right-2 opacity-10">
                    <div className="relative w-10 h-10">
                      <Image
                        src="/icons/fiber.png"
                        alt="Fiber"
                        fill
                        sizes="40px"
                        className="object-contain"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-6 text-center backdrop-blur-sm border border-pink-200/50 relative overflow-hidden">
                  <div className="relative z-10">
                    <div className="relative w-8 h-8 mx-auto mb-2">
                      <Image
                        src="/icons/sugar.png"
                        alt="Sugar"
                        fill
                        sizes="32px"
                        className="object-contain"
                      />
                    </div>
                    <p className="text-sm text-pink-600 font-medium">Sugar</p>
                    <p className="text-2xl font-bold text-pink-700">
                      {Math.round(dailyTotals.sugar)}g
                    </p>
                    <p className="text-xs text-pink-600">
                      Limit: {dailyGoal.sugar}g
                    </p>
                    <div className="w-full bg-pink-200/50 h-2 rounded-full mt-3">
                      <div
                        className="bg-gradient-to-r from-pink-500 to-pink-600 h-2 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(
                            100,
                            (dailyTotals.sugar / dailyGoal.sugar) * 100
                          )}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                  <div className="absolute top-2 right-2 opacity-10">
                    <div className="relative w-10 h-10">
                      <Image
                        src="/icons/sugar.png"
                        alt="Sugar"
                        fill
                        sizes="40px"
                        className="object-contain"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-3 mb-6">
                <Clock className="w-6 h-6 text-indigo-600" />
                <h2 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Today&apos;s Meals
                </h2>
              </div>

              {mealTimes.map((mealTime) => (
                <section
                  key={mealTime}
                  className="bg-white/90 backdrop-blur-md rounded-xl shadow-xl overflow-hidden border border-white/20 transition-all hover:shadow-2xl hover:scale-[1.01]"
                >
                  <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-6 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-white">{mealTime}</h3>
                    <div className="flex items-center gap-4">
                      {foods[mealTime] && foods[mealTime].length > 0 && (
                        <span className="text-white/80 text-sm">
                          {Math.round(
                            foods[mealTime].reduce(
                              (sum, food) => sum + food.calories,
                              0
                            ) * 100
                          ) / 100}{" "}
                          kcal
                        </span>
                      )}
                      <button
                        onClick={() => addFood(mealTime)}
                        className="p-2 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors flex items-center gap-1"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="p-6">
                    {foods[mealTime] && foods[mealTime].length > 0 ? (
                      <div className="space-y-4">
                        {foods[mealTime].map((food, idx) => (
                          <div
                            key={idx}
                            className="flex justify-between items-center p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg hover:bg-gray-100/50 transition-colors border border-gray-100/50"
                          >
                            <div className="flex-1">
                              <p className="font-semibold text-gray-800 text-lg">
                                {food.name}
                              </p>
                              <p className="text-sm text-gray-500 mb-2">
                                {food.quantity} {food.unit}
                              </p>
                              <div className="flex flex-wrap gap-3 text-sm">
                                <div className="flex items-center gap-1.5 bg-red-100/80 text-red-700 px-3 py-1.5 rounded-lg shadow-sm border border-red-200/50">
                                  <div className="relative w-4 h-4">
                                    <Image
                                      src="/icons/protein.png"
                                      alt="Protein"
                                      fill
                                      sizes="16px"
                                      className="object-contain"
                                    />
                                  </div>
                                  <span className="font-medium">
                                    {food.protein}g
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 bg-yellow-100/80 text-yellow-700 px-3 py-1.5 rounded-lg shadow-sm border border-yellow-200/50">
                                  <div className="relative w-4 h-4">
                                    <Image
                                      src="/icons/carbohydrates.png"
                                      alt="Carbohydrates"
                                      fill
                                      sizes="16px"
                                      className="object-contain"
                                    />
                                  </div>
                                  <span className="font-medium">
                                    {food.carbs}g
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 bg-green-100/80 text-green-700 px-3 py-1.5 rounded-lg shadow-sm border border-green-200/50">
                                  <div className="relative w-4 h-4">
                                    <Image
                                      src="/icons/fat.png"
                                      alt="Fat"
                                      fill
                                      sizes="16px"
                                      className="object-contain"
                                    />
                                  </div>
                                  <span className="font-medium">
                                    {food.fat}g
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5 bg-purple-100/80 text-purple-700 px-3 py-1.5 rounded-lg shadow-sm border border-purple-200/50">
                                  <div className="relative w-4 h-4">
                                    <Image
                                      src="/icons/fiber.png"
                                      alt="Fiber"
                                      fill
                                      sizes="16px"
                                      className="object-contain"
                                    />
                                  </div>
                                  <span className="font-medium">
                                    {food.fiber}g
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="text-right ml-4">
                              <p className="text-2xl font-bold text-gray-800">
                                {food.calories}
                              </p>
                              <p className="text-sm text-gray-500">kcal</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-12 flex flex-col items-center text-center">
                        <UtensilsCrossed className="w-16 h-16 text-gray-300 mb-4" />
                        <p className="text-gray-400 text-lg mb-2">
                          No foods logged for {mealTime.toLowerCase()}.
                        </p>
                        <p className="text-gray-300 text-sm mb-6">
                          Start tracking your nutrition by adding your first
                          meal.
                        </p>
                        <button
                          onClick={() => addFood(mealTime)}
                          className="px-8 py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 flex items-center gap-2 shadow-lg"
                        >
                          <Plus className="w-5 h-5" /> Add Food
                        </button>
                      </div>
                    )}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>

      {selectedMealTime && showModal && (
        <DiaryModal
          mealType={selectedMealTime}
          onClose={() => {
            setSelectedMealTime(null);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}
