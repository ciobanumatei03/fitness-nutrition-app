import ProgressBar from "@/components/progress-bar";
import steps from "@/lib/steps";

export default async function AccountStep({ params }) {
  const { step } = await params;
  const currentStepIndex = Object.keys(steps).indexOf(step) + 1;
  const StepComponent = steps[step];

  return (
    <div className="max-w-full mx-auto">
      <ProgressBar
        currentStep={currentStepIndex}
        totalSteps={Object.keys(steps).length}
      />
      <StepComponent />
    </div>
  );
}
