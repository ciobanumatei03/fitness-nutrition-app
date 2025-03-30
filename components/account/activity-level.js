"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Checkbox from "../ui/checkbox";

export default function ActivityLevel() {
  const [selectedLevel, setSelectedLevel] = useState("");
  const router = useRouter();

  const levels = [
    "Sedentary (little to no exercise)",
    "Lightly active (light exercise/sports 1-3 days/week)",
    "Moderately active (moderate exercise 3-5 days/week)",
    "Very active (hard exercise 6-7 days/week)",
    "Super active (very hard exercise & physical job)",
  ];

  function handleNext() {
    if (!selectedLevel) {
      alert("Please select an activity level.");
      return;
    }
    router.push("/account/create/body-metrics");
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white pb-4">
      <form
        className="w-full max-w-lg p-15 bg-[rgba(255,255,255,0.1)] backdrop-blur-lg rounded-xl shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
          How active are you in daily life?
        </h1>

        {levels.map((level) => (
          <Checkbox
            name="activityLevel"
            key={level}
            label={level}
            value={level}
            checked={selectedLevel === level}
            onChange={() => setSelectedLevel(level)}
          />
        ))}

        <button
          className="mt-6 w-full bg-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg 
          hover:bg-[var(--primary-dark)] transition-all duration-300 hover:scale-105"
          onClick={handleNext}
          disabled={!selectedLevel}
        >
          Next
        </button>
      </form>
    </div>
  );
}
