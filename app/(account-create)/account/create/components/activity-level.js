"use client";

import { useState, useEffect } from "react";
import Checkbox from "@/components/ui/checkbox";
import { ACTIVITY_LEVELS } from "@/lib/constants";
import NextButton from "@/components/ui/next-button";
import { submitActivityLevel } from "../../actions";
import { useActionState } from "react";
import { useRouter } from "next/navigation";

export default function ActivityLevel({ step }) {
  const [selectedLevel, setSelectedLevel] = useState("");
  const router = useRouter();
  const [state, formAction] = useActionState(
    submitActivityLevel.bind(null, step),
    { success: false, error: null }
  );

  useEffect(() => {
    if (state.success) {
      router.push(state.redirect);
    }
  }, [state.success, state.redirect, router]);

  return (
    <form action={formAction}>
      {ACTIVITY_LEVELS.map((level) => (
        <Checkbox
          name="activity-level"
          key={level.split(" ")[0]}
          label={level}
          value={level}
          checked={selectedLevel === level}
          onChange={() => setSelectedLevel(level)}
        />
      ))}

      <NextButton disabled={!selectedLevel} text="Next" />
    </form>
  );
}
