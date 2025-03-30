"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "../ui/input";

export default function BodyMetrics() {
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
    <div className="flex flex-col items-center justify-center min-h-screen text-white pb-4">
      <form className="w-full max-w-lg p-15 bg-[rgba(255,255,255,0.1)] backdrop-blur-lg rounded-xl shadow-2xl">
        <h1 className="text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
          Enter Your Body Metrics
        </h1>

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
    </div>
  );
}
