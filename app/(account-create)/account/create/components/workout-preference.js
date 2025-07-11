"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Checkbox from "@/components/ui/checkbox";
import { WORKOUT_PREFERENCES } from "@/lib/constants";
import NextButton from "@/components/ui/next-button";
import { useActionState } from "react";
import { submitWorkoutPreferences } from "../../actions";

export default function WorkoutPreferenceForm({ step }) {
  const [selectedWorkouts, setSelectedWorkouts] = useState([]);
  const router = useRouter();
  const [state, formAction] = useActionState(
    submitWorkoutPreferences.bind(null, step),
    {
      success: false,
      error: null,
    }
  );

  useEffect(() => {
    if (state.success) {
      router.push(state.redirect);
    }
  }, [state.success, state.redirect, router]);
  function toggleWorkout(workout) {
    setSelectedWorkouts((prev) =>
      prev.includes(workout)
        ? prev.filter((w) => w !== workout)
        : [...prev, workout]
    );
  }

  return (
    <form action={formAction}>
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

      <NextButton disabled={selectedWorkouts.length <= 0} text="Next" />
    </form>
  );
}
