"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Checkbox from "../ui/checkbox";
import { DIET_PREFERENCES } from "@/lib/constants";
import NextButton from "../ui/next-button";

export default function DietPreferenceForm() {
  const [selectedDiets, setSelectedDiets] = useState([]);
  const router = useRouter();

  function toggleDiet(diet) {
    setSelectedDiets((prev) =>
      prev.includes(diet) ? prev.filter((d) => d !== diet) : [...prev, diet]
    );
  }

  function handleNext() {
    if (selectedDiets.length === 0) {
      alert("Please select at least one diet preference.");
      return;
    }
    router.push("/account/create/personal-info");
  }

  return (
    <form>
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

      <NextButton disabled={selectedDiets.length <= 0} />
    </form>
  );
}
