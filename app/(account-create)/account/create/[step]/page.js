import steps from "@/lib/steps";
import guardStep from "@/lib/onboarding-guard";
export default async function AccountStep({ params }) {
  const { step } = await params;
  await guardStep(step);
  const StepComponent = steps[step];
  const stepHeadings = {
    goals: "Now let's select Your Fitness Goals",
    "activity-level": "How active are you in daily life?",
    "workout-preference": "Choose Your Workout Preferences",
    "diet-preference": "Select Your Diet Preferences",
    "personal-info1": "Let's gather more information about you",
    allergies: "Do you have any allergies or intolerances?",
    "medical-conditions": "Health History",
  };

  return (
    <div className="max-w-full mx-auto text-white">
      <h1 className="text-3xl font-bold text-center mb-6 text-gradient">
        {stepHeadings[step]}
        {step == "allergies" && (
          <p className="text-sm text-gray-100 opacity-80 mt-1">
            Select all that apply
          </p>
        )}
        {step == "medical-conditions" && (
          <p className="text-sm text-gray-100 opacity-80 mt-1">
            Please select any medical conditions or health concerns that apply
            to you.
          </p>
        )}
      </h1>

      <StepComponent step={step} />
    </div>
  );
}
