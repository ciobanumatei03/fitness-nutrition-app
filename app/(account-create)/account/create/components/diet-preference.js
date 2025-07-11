"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Checkbox from "@/components/ui/checkbox";
import { DIET_PREFERENCES } from "@/lib/constants";
import NextButton from "@/components/ui/next-button";
import { submitDietPreferences } from "../../actions";
import { useActionState } from "react";

export default function DietPreferenceForm({ step }) {
  const [selectedDiets, setSelectedDiets] = useState([]);
  const router = useRouter();
  const [state, formAction] = useActionState(
    submitDietPreferences.bind(null, step),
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

  function toggleDiet(diet) {
    setSelectedDiets((prev) =>
      prev.includes(diet) ? prev.filter((d) => d !== diet) : [...prev, diet]
    );
  }

  return (
    <form action={formAction}>
      {DIET_PREFERENCES.map((diet) => (
        <Checkbox
          name="diet"
          key={diet}
          label={diet}
          value={diet}
          checked={selectedDiets.includes(diet)}
          onChange={() => toggleDiet(diet)}
        />
      ))}

      <NextButton disabled={selectedDiets.length <= 0} text="Next" />
    </form>
  );
}
