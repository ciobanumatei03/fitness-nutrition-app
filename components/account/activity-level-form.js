"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Checkbox from "../ui/checkbox";
import { ACTIVITY_LEVELS } from "@/lib/constants";

export default function ActivityLevelForm() {
  const [selectedLevel, setSelectedLevel] = useState("");
  const router = useRouter();

  return (
    <form>
      {ACTIVITY_LEVELS.map((level) => (
        <Checkbox
          name="activityLevel"
          key={level}
          label={level}
          value={level}
          checked={selectedLevel === level}
          onChange={() => setSelectedLevel(level)}
        />
      ))}

      <button
        className="mt-6 w-full bg-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg 
        hover:bg-[var(--primary-dark)] transition-all duration-300 hover:scale-105"
        onClick={handleNext}
        disabled={!selectedLevel}
      >
        Next
      </button>
    </form>
  );
}
