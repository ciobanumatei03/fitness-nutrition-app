"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Checkbox from "../ui/checkbox";

export default function Goals() {
  const [selectedGoals, setSelectedGoals] = useState([]);
  const router = useRouter();

  const goals = [
    "Lose weight",
    "Build muscle",
    "Increase endurance",
    "Increase strength",
  ];

  function toggleGoal(goal) {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  }

  function handleNext() {
    if (selectedGoals.length === 0) {
      alert("Please select at least one goal.");
      return;
    }
    router.push("/account/create/activity-level");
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
          Now let&apos;s select Your Fitness Goals
        </h1>

        {goals.map((goal) => (
          <Checkbox
            name="goal"
            key={goal}
            label={goal}
            value={goal}
            checked={selectedGoals.includes(goal)}
            onChange={() => toggleGoal(goal)}
          />
        ))}

        <button
          className="mt-6 w-full bg-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg 
          hover:bg-[var(--primary-dark)] transition-all duration-300 hover:scale-105"
          disabled={selectedGoals.length <= 0}
        >
          Next
        </button>
      </form>
    </div>
  );
}
