import ProgressBar from "@/components/ui/progress-bar";
import steps from "@/lib/steps";

export default async function AccountStepLayout({ children, params }) {
  const { step } = await params;
  const currentStepIndex = Object.keys(steps).indexOf(step) + 1;

  return (
    <>
      <ProgressBar
        currentStep={currentStepIndex}
        totalSteps={Object.keys(steps).length}
      />
      <div className="flex justify-center items-center min-h-[calc(100vh-6rem)]">
        <div className="w-full max-w-lg min-w-0 min-h-0 p-15 bg-[rgba(255,255,255,0.1)] backdrop-blur-lg rounded-xl shadow-2xl my-4">
          {children}
        </div>
      </div>
    </>
  );
}
