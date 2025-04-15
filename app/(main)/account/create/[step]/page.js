import steps from "@/lib/steps";
import { Suspense } from "react";
export default async function AccountStep({ params }) {
  const { step } = await params;
  const StepComponent = steps[step];
  const stepHeadings = {
    goals: "Now let's select Your Fitness Goals",
    "activity-level": "How active are you in daily life?",
    "workout-preference": "Choose Your Workout Preferences",
    "diet-preference": "Select Your Diet Preferences",
    "personal-info1": "Let's gather more information about you",
    allergies: "Do you have any allergies or intolerances?",
  };

  return (
    <div className="max-w-full mx-auto">
      <h1 className="text-3xl font-bold text-center mb-6 bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary)] to-[var(--secondary)]">
        {stepHeadings[step]}
        {step == "allergies" && (
          <p className="text-sm text-gray-300 opacity-70 mt-1">
            Select all that apply
          </p>
        )}
      </h1>

      <StepComponent step={step} />
    </div>
  );
}
