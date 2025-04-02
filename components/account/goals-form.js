"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Checkbox from "../ui/checkbox";
import { GOALS } from "@/lib/constants";
import NextButton from "../ui/next-button";
export default function GoalsForm() {
  const [selectedGoals, setSelectedGoals] = useState([]);
  const router = useRouter();

  function toggleGoal(goal) {
    setSelectedGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  }

  return (
    <form>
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

      <NextButton disabled={selectedGoals.length <= 0} />
    </form>
  );
}
