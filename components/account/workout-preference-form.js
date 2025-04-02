"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Checkbox from "../ui/checkbox";
import { WORKOUT_PREFERENCES } from "@/lib/constants";

export default function WorkoutPreferenceForm() {
  const [selectedWorkouts, setSelectedWorkouts] = useState([]);
  const router = useRouter();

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
    <form>
      {WORKOUT_PREFERENCES.map((workout) => (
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
  );
}
