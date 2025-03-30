"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Checkbox from "../ui/checkbox";

export default function DietPreferences() {
  const [selectedDiets, setSelectedDiets] = useState([]);
  const router = useRouter();

  const diets = [
    "Balanced",
    "Keto",
    "Vegan",
    "Vegetarian",
    "Paleo",
    "High-Protein",
  ];

  function toggleDiet(diet) {
    setSelectedDiets((prev) =>
      prev.includes(diet) ? prev.filter((d) => d !== diet) : [...prev, diet]
    );
  }

  function handleNext() {
    if (selectedDiets.length === 0) {
      alert("Please select at least one diet preference.");
      return;
    }
    router.push("/account/create/personal-info");
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white pb-4">
      <form className="w-full max-w-lg p-10 bg-[rgba(255,255,255,0.1)] backdrop-blur-lg rounded-xl shadow-2xl">
        <h1 className="text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
          Select Your Diet Preferences
        </h1>

        {diets.map((diet) => (
          <Checkbox
            name="diet"
            key={diet}
            label={diet}
            value={diet}
            checked={selectedDiets.includes(diet)}
            onChange={() => toggleDiet(diet)}
          />
        ))}

        <button
          type="button"
          onClick={handleNext}
          className="mt-6 w-full bg-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg hover:bg-[var(--primary-dark)] transition-all duration-300 hover:scale-105"
          disabled={selectedDiets.length <= 0}
        >
          Next
        </button>
      </form>
    </div>
  );
}
