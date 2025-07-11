"use client";

import { ALLERGIES } from "@/lib/constants";
import Checkbox from "@/components/ui/checkbox";
import { useState, useEffect } from "react";
import NextButton from "@/components/ui/next-button";
import { submitAllergies } from "../../actions";
import { useActionState } from "react";
import { useRouter } from "next/navigation";

export default function AllergiesForm({ step }) {
  const [selectedAllergies, setSelectedAllergies] = useState([]);
  const router = useRouter();
  const [state, formAction] = useActionState(submitAllergies.bind(null, step), {
    success: false,
    error: null,
  });

  useEffect(() => {
    if (state.success) {
      router.push(state.redirect);
    }
  }, [state.success, state.redirect, router]);

  function toggleAllergy(allergy) {
    setSelectedAllergies((prev) => {
      const none = allergy === "None";
      if (none) return [allergy];
      else if (prev.includes(allergy)) {
        return prev.filter((a) => a !== allergy && a !== "None");
      } else {
        return [...prev.filter((a) => a !== "None"), allergy];
      }
    });
  }
  return (
    <form action={formAction}>
      {ALLERGIES.map((allergy) => (
        <Checkbox
          key={allergy}
          name="allergy"
          label={allergy}
          value={allergy}
          checked={selectedAllergies.includes(allergy)}
          onChange={() => toggleAllergy(allergy)}
        />
      ))}
      <NextButton disabled={selectedAllergies.length <= 0} text="Next" />
    </form>
  );
}
