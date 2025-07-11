"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Checkbox from "@/components/ui/checkbox";
import { MEDICAL_CONDITIONS } from "@/lib/constants";
import NextButton from "@/components/ui/next-button";
import { submitMedicalConditions } from "../../actions";
import { useActionState } from "react";

export default function MedicalConditionsForm({ step }) {
  const [selectedConditions, setSelectedConditions] = useState([]);
  const router = useRouter();
  const [state, formAction] = useActionState(
    submitMedicalConditions.bind(null, step),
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

  function toggleCondition(condition) {
    setSelectedConditions((prev) => {
      const none = condition === "None";
      if (none) return [condition];
      else if (prev.includes(condition)) {
        return prev.filter((c) => c !== condition && c !== "None");
      } else {
        return [...prev.filter((c) => c !== "None"), condition];
      }
    });
  }

  return (
    <form action={formAction}>
      {MEDICAL_CONDITIONS.map((condition) => (
        <Checkbox
          key={condition}
          name="medical-condition"
          label={condition}
          value={condition}
          checked={selectedConditions.includes(condition)}
          onChange={() => toggleCondition(condition)}
        />
      ))}

      <NextButton disabled={selectedConditions.length <= 0} text="Next" />
    </form>
  );
}
