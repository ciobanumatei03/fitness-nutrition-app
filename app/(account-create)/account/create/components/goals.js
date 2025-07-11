"use client";

import { useState, useEffect } from "react";
import { useActionState } from "react";
import Checkbox from "@/components/ui/checkbox";
import { GOALS } from "@/lib/constants";
import NextButton from "@/components/ui/next-button";
import { submitGoals } from "../../actions";
import { useRouter } from "next/navigation";

export default function GoalsForm({ step }) {
  const router = useRouter();
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [state, formAction] = useActionState(submitGoals.bind(null, step), {
    success: false,
    error: null,
  });

  useEffect(() => {
    if (state.success) {
      router.push(state.redirect);
    }
  }, [state.success, state.redirect, router]);

  function toggleGoal(goal) {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  }

  return (
    <form action={formAction}>
      {GOALS.map((goal) => (
        <Checkbox
          name="goal"
          key={goal}
          label={goal}
          value={goal}
          checked={selectedGoals.includes(goal)}
          onChange={() => toggleGoal(goal)}
        />
      ))}

      <NextButton disabled={selectedGoals.length <= 0} text="Next" />
    </form>
  );
}
