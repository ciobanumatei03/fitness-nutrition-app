"use client";
import { useState } from "react";
import DiaryModal from "./diary-modal";

const mealTimes = ["Breakfast", "Lunch", "Dinner", "Snacks"];

export default function NutritionDiaryPage() {
  const [selectedMeal, setSelectedMeal] = useState(null);

  return (
    <main className="min-h-screen bg-gray-50 py-24 px-4 max-w-4xl mx-auto pt-[160px]">
      <h1 className="text-4xl font-extrabold mb-6 text-center">
        Your Nutrition Diary
      </h1>
      <p className="text-center text-gray-500 mb-12">
        {new Date().toLocaleDateString("en-GB", {
          weekday: "long",
          day: "2-digit",
          month: "long",
          year: "numeric",
        })}
      </p>

      <div className="space-y-10">
        {mealTimes.map((meal) => (
          <section
            key={meal}
            className="bg-white rounded-xl shadow p-6 border border-gray-100"
          >
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">{meal}</h2>
              <button
                onClick={() => setSelectedMeal(meal)}
                className="px-4 py-2 rounded-lg bg-[var(--primary)] text-white font-semibold hover:bg-[var(--primary-dark)] transition"
              >
                + Add Food
              </button>
            </div>

            <p className="text-gray-400 italic">No food logged yet.</p>
          </section>
        ))}
      </div>

      {selectedMeal && (
        <DiaryModal
          mealType={selectedMeal}
          onClose={() => setSelectedMeal(null)}
        />
      )}
    </main>
  );
}
