"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Checkbox from "../ui/checkbox";

export default function WorkoutPreferences() {
  const [selectedWorkouts, setSelectedWorkouts] = useState([]);
  const router = useRouter();

  const workouts = [
    "Home Workouts",
    "Gym Workouts",
    "Yoga & Flexibility",
    "HIIT & Cardio",
    "Weight Training",
    "Bodyweight Exercises",
  ];

  function toggleWorkout(workout) {
    setSelectedWorkouts((prev) =>
      prev.includes(workout)
        ? prev.filter((w) => w !== workout)
        : [...prev, workout]
    );
  }

  function handleNext() {
    if (selectedWorkouts.length === 0) {
      alert("Please select at least one workout preference.");
      return;
    }
    router.push("/account/create/diet-preferences");
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-white pb-4">
      <form className="w-full max-w-lg p-10 bg-[rgba(255,255,255,0.1)] backdrop-blur-lg rounded-xl shadow-2xl">
        <h1 className="text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
          Choose Your Workout Preferences
        </h1>

        {workouts.map((workout) => (
          <Checkbox
            name="workout"
            key={workout}
            label={workout}
            value={workout}
            checked={selectedWorkouts.includes(workout)}
            onChange={() => toggleWorkout(workout)}
          />
        ))}

        <button
          type="button"
          onClick={handleNext}
          className="mt-6 w-full bg-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg hover:bg-[var(--primary-dark)] transition-all duration-300 hover:scale-105"
          disabled={selectedWorkouts.length <= 0}
        >
          Next
        </button>
      </form>
    </div>
  );
}
