"use client";

import { ALLERGIES } from "@/lib/constants";
import Checkbox from "@/components/ui/checkbox";
import { useState } from "react";
import NextButton from "../ui/next-button";

export default function AllergiesForm() {
  const [selectedAllergies, setSelectedAllergies] = useState([]);

  function toggleAllergy(allergy) {
    setSelectedAllergies((prev) =>
      prev.includes(allergy)
        ? prev.filter((a) => a !== allergy)
        : [...prev, allergy]
    );
  }
  return (
    <form>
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
      <NextButton disabled={selectedAllergies.length <= 0} />
    </form>
  );
}
