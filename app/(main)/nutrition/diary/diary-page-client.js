"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  MdChevronLeft,
  MdChevronRight,
  MdCalendarMonth,
  MdPieChart,
  MdAdd,
  MdOutlineFoodBank,
} from "react-icons/md";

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
  const [selectedMealTime, setSelectedMealTime] = useState(null);
  const [date, setDate] = useState(initialDate);
  const [foods, setFoods] = useState(initialFoods);
  const [dailyTotals, setDailyTotals] = useState(totals);
  const [showModal, setShowModal] = useState(false);
  const [isChangingDate, setIsChangingDate] = useState(false);

  async function handleDateChange(amount) {
    try {
      setIsChangingDate(true);
      const newDate = new Date(date);
      newDate.setDate(newDate.getDate() + amount);

      if (newDate > new Date()) return;

      const result = await changeDiaryDate(newDate.toISOString());

      if (result.success) {
        const params = new URLSearchParams(searchParams);
        params.set("date", result.date);
        router.push(`/nutrition/diary?${params.toString()}`);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsChangingDate(false);
    }
  }

  const formatDate = (d) => {
    return d.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const addFood = (meal) => {
    setSelectedMealTime(meal);
    setShowModal(true);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-18 px-4 max-w-5xl mx-auto mb-10 rounded-2xl mt-[148px]">
      <div className="flex flex-col items-center mb-10">
        <div className="flex items-center gap-6 mb-2">
          <button
            onClick={() => handleDateChange(-1)}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <MdChevronLeft className="w-6 h-6 text-gray-600" />
          </button>
          <h1 className="text-3xl font-extrabold flex items-center gap-2">
            <MdCalendarMonth className="w-6 h-6 text-[var(--primary)]" />
            <span>{formatDate(date)}</span>
          </h1>
          <button
            onClick={() => handleDateChange(1)}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <MdChevronRight className="w-6 h-6 text-gray-600" />
          </button>
        </div>
      </div>

      <div className="mb-12 bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <MdPieChart className="w-5 h-5 text-[var(--primary)]" />
          Daily Nutrition Summary
        </h2>
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-blue-50 rounded-xl p-4 text-center">
            <p className="text-sm text-blue-600 font-medium">Calories</p>
            <p className="text-2xl font-bold text-blue-700">
              {dailyTotals.calories}
            </p>
            <p className="text-xs text-blue-500">kcal</p>
          </div>
          <div className="bg-red-50 rounded-xl p-4 text-center">
            <p className="text-sm text-red-600 font-medium">Protein</p>
            <p className="text-2xl font-bold text-red-700">
              {dailyTotals.protein}g
            </p>
            <div className="w-full bg-red-200 h-1.5 rounded-full mt-2">
              <div
                className="bg-red-500 h-1.5 rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    (dailyTotals.protein / dailyGoal.protein) * 100
                  )}%`,
                }}
              ></div>
            </div>
          </div>
          <div className="bg-yellow-50 rounded-xl p-4 text-center">
            <p className="text-sm text-yellow-600 font-medium">Carbs</p>
            <p className="text-2xl font-bold text-yellow-700">
              {dailyTotals.carbs}g
            </p>
            <div className="w-full bg-yellow-200 h-1.5 rounded-full mt-2">
              <div
                className="bg-yellow-500 h-1.5 rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    (dailyTotals.carbs / dailyGoal.carbs) * 100
                  )}%`,
                }}
              ></div>
            </div>
          </div>
          <div className="bg-green-50 rounded-xl p-4 text-center">
            <p className="text-sm text-green-600 font-medium">Fat</p>
            <p className="text-2xl font-bold text-green-700">
              {dailyTotals.fat}g
            </p>
            <div className="w-full bg-green-200 h-1.5 rounded-full mt-2">
              <div
                className="bg-green-500 h-1.5 rounded-full"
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
          <div className="bg-purple-50 rounded-xl p-4 text-center">
            <p className="text-sm text-purple-600 font-medium">Fiber</p>
            <p className="text-2xl font-bold text-purple-700">
              {dailyTotals.fiber}g
            </p>
            <div className="w-full bg-purple-200 h-1.5 rounded-full mt-2">
              <div
                className="bg-purple-500 h-1.5 rounded-full"
                style={{
                  width: `${Math.min(
                    100,
                    (dailyTotals.fiber / dailyGoal.fiber) * 100
                  )}%`,
                }}
              ></div>
            </div>
          </div>
          <div className="bg-pink-50 rounded-xl p-4 text-center">
            <p className="text-sm text-pink-600 font-medium">Sugar</p>
            <p className="text-2xl font-bold text-pink-700">
              {dailyTotals.sugar}g
            </p>
            <div className="w-full bg-pink-200 h-1.5 rounded-full mt-2">
              <div
                className="bg-pink-500 h-1.5 rounded-full"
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
            className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 transition-all hover:shadow-lg"
          >
            <div className="bg-gradient-to-r from-[var(--primary-light)] to-[var(--primary)] p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white text-gradient">
                {mealTime}
              </h2>
              <button
                onClick={() => addFood(mealTime)}
                className="p-2 rounded-full bg-white/20 text-white hover:bg-white/30 transition-colors flex items-center gap-1"
              >
                <MdAdd className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4">
              {foods[mealTime] && foods[mealTime].length > 0 ? (
                <div className="space-y-3">
                  {foods[mealTime].map((food, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div>
                        <p className="font-medium">{food.name}</p>
                        <p className="text-sm text-gray-500">
                          P: {food.protein}g • C: {food.carbs}g • F: {food.fat}g
                        </p>
                      </div>
                      <p className="text-lg font-semibold">
                        {food.calories} kcal
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-6 flex flex-col items-center text-center">
                  <MdOutlineFoodBank className="w-10 h-10 text-gray-300 mb-2" />
                  <p className="text-gray-400">
                    No foods logged for {mealTime.toLowerCase()}.
                  </p>
                  <button
                    onClick={() => addFood(mealTime)}
                    className="mt-3 px-4 py-2 rounded-lg bg-[var(--primary)] text-white font-semibold hover:bg-[var(--primary-dark)] transition-colors flex items-center gap-1"
                  >
                    <MdAdd className="w-4 h-4" /> Add Food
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
