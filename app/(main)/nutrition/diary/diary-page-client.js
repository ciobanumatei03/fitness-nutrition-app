"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  PieChart,
  Plus,
  UtensilsCrossed,
} from "lucide-react";

import DiaryModal from "./diary-modal";
import { changeDiaryDate } from "@/lib/actions";

const mealTimes = ["Breakfast", "Lunch", "Dinner", "Snacks"];

export default function NutritionDiaryPageClient({
  totals,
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

  const formatDate = (d) => {
    return d.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  async function handleDateChange(amount) {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + amount);

    if (newDate > new Date()) return;

    startTransition(async () => {
      const result = await changeDiaryDate(newDate.toISOString());

      if (result.success) {
        const params = new URLSearchParams(searchParams.toString());
        params.set("date", result.date);
        router.replace(`/nutrition/diary?${params.toString()}`);
      }
    });
  }

  const addFood = (meal) => {
    setSelectedMealTime(meal);
    setShowModal(true);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 py-18 px-4 max-w-5xl mx-auto mb-10 rounded-2xl mt-[148px]">
      <div className="flex flex-col items-center mb-10">
        <div className="flex items-center gap-6 mb-2">
          <button
            onClick={() => handleDateChange(-1)}
            className="p-2 rounded-full hover:bg-white/50 transition-colors backdrop-blur-sm"
          >
            <ChevronLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-extrabold flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            <Calendar className="w-6 h-6 text-[var(--primary)]" />
            <span>{formatDate(date)}</span>
          </h1>
          <button
            onClick={() => handleDateChange(1)}
            className="p-2 rounded-full hover:bg-white/50 transition-colors backdrop-blur-sm"
          >
            <ChevronRight className="w-6 h-6 text-gray-600" />
          </button>
        </div>
      </div>

      <div className="mb-12 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg p-6 border border-white/20">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          <PieChart className="w-5 h-5 text-[var(--primary)]" />
          Daily Nutrition Summary
        </h2>
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 text-center backdrop-blur-sm border border-blue-200/50">
            <p className="text-sm text-blue-600 font-medium">Calories</p>
            <p className="text-2xl font-bold text-blue-700">
              {dailyTotals.calories}
            </p>
            <p className="text-xs text-blue-500">kcal</p>
          </div>
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-4 text-center backdrop-blur-sm border border-red-200/50">
            <p className="text-sm text-red-600 font-medium">Protein</p>
            <p className="text-2xl font-bold text-red-700">
              {dailyTotals.protein}g
            </p>
            <div className="w-full bg-red-200/50 h-1.5 rounded-full mt-2">
              <div
                className="bg-gradient-to-r from-red-500 to-red-600 h-1.5 rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    (dailyTotals.protein / dailyGoal.protein) * 100
                  )}%`,
                }}
              ></div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl p-4 text-center backdrop-blur-sm border border-yellow-200/50">
            <p className="text-sm text-yellow-600 font-medium">Carbs</p>
            <p className="text-2xl font-bold text-yellow-700">
              {dailyTotals.carbs}g
            </p>
            <div className="w-full bg-yellow-200/50 h-1.5 rounded-full mt-2">
              <div
                className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-1.5 rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    (dailyTotals.carbs / dailyGoal.carbs) * 100
                  )}%`,
                }}
              ></div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 text-center backdrop-blur-sm border border-green-200/50">
            <p className="text-sm text-green-600 font-medium">Fat</p>
            <p className="text-2xl font-bold text-green-700">
              {dailyTotals.fat}g
            </p>
            <div className="w-full bg-green-200/50 h-1.5 rounded-full mt-2">
              <div
                className="bg-gradient-to-r from-green-500 to-green-600 h-1.5 rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    (dailyTotals.fat / dailyGoal.fat) * 100
                  )}%`,
                }}
              ></div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 text-center backdrop-blur-sm border border-purple-200/50">
            <p className="text-sm text-purple-600 font-medium">Fiber</p>
            <p className="text-2xl font-bold text-purple-700">
              {dailyTotals.fiber}g
            </p>
            <div className="w-full bg-purple-200/50 h-1.5 rounded-full mt-2">
              <div
                className="bg-gradient-to-r from-purple-500 to-purple-600 h-1.5 rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    (dailyTotals.fiber / dailyGoal.fiber) * 100
                  )}%`,
                }}
              ></div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-4 text-center backdrop-blur-sm border border-pink-200/50">
            <p className="text-sm text-pink-600 font-medium">Sugar</p>
            <p className="text-2xl font-bold text-pink-700">
              {dailyTotals.sugar}g
            </p>
            <div className="w-full bg-pink-200/50 h-1.5 rounded-full mt-2">
              <div
                className="bg-gradient-to-r from-pink-500 to-pink-600 h-1.5 rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    (dailyTotals.sugar / dailyGoal.sugar) * 100
                  )}%`,
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-6 px-8">
        {mealTimes.map((mealTime) => (
          <section
            key={mealTime}
            className="bg-white/80 backdrop-blur-md rounded-xl shadow-lg overflow-hidden border border-white/20 transition-all hover:shadow-xl hover:scale-[1.02]"
          >
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">{mealTime}</h2>
              <button
                onClick={() => addFood(mealTime)}
                className="p-2 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors flex items-center gap-1"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4">
              {foods[mealTime] && foods[mealTime].length > 0 ? (
                <div className="space-y-3">
                  {foods[mealTime].map((food, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-4 bg-gradient-to-r from-gray-50 to-white rounded-lg hover:bg-gray-100/50 transition-colors border border-gray-100/50"
                    >
                      <div>
                        <p className="font-medium text-gray-800">{food.name}</p>
                        <p className="text-sm text-gray-500">
                          P: {food.protein}g • C: {food.carbs}g • F: {food.fat}g
                          • Fiber: {food.fiber}g • Sugar: {food.sugar}g
                        </p>
                      </div>
                      <p className="text-lg font-semibold text-gray-800">
                        {food.calories} kcal
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 flex flex-col items-center text-center">
                  <UtensilsCrossed className="w-12 h-12 text-gray-300 mb-3" />
                  <p className="text-gray-400">
                    No foods logged for {mealTime.toLowerCase()}.
                  </p>
                  <button
                    onClick={() => addFood(mealTime)}
                    className="mt-4 px-6 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add Food
                  </button>
                </div>
              )}
            </div>
          </section>
        ))}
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
    </main>
  );
}
