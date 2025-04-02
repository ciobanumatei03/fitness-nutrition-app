"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "../ui/input";

export default function BodyMetricsForm() {
  const [metrics, setMetrics] = useState({ height: "", weight: "" });
  const router = useRouter();

  function handleChange(e) {
    setMetrics({ ...metrics, [e.target.name]: e.target.value });
  }

  function handleNext() {
    if (!metrics.height || !metrics.weight) {
      alert("Please enter both height and weight.");
      return;
    }
    router.push("/account/create/personal-info");
  }

  return (
    <form>
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Height (cm)"
          type="number"
          name="height"
          placeholder="Enter your height"
          value={metrics.height}
          onChange={handleChange}
        />
        <Input
          label="Weight (kg)"
          type="number"
          name="weight"
          placeholder="Enter your weight"
          value={metrics.weight}
          onChange={handleChange}
        />
      </div>

      <button
        className="mt-6 w-full bg-[var(--primary)] text-white py-3 rounded-lg text-lg font-semibold shadow-lg 
        hover:bg-[var(--primary-dark)] transition-all duration-300 hover:scale-105"
        onClick={handleNext}
        disabled={!metrics.height || !metrics.weight}
      >
        Next
      </button>
    </form>
  );
}
