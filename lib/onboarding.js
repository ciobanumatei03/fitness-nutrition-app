import steps from "./steps";

export const onBoardingSteps = Object.keys(steps);

export function getStepIndex(step) {
  return onBoardingSteps.indexOf(step);
}

export function getNextStep(step) {
  const index = getStepIndex(step);
  return onBoardingSteps[index + 1] ?? null;
}

export function getNextStepFromStatus(status) {
  return onBoardingSteps.find(
    (step) => step.replace("-", "_").toUpperCase() == status
  );
}

export function getCurrentStep(status) {
  if (status === "NOT_STARTED") {
    return "goals";
  }

  return (
    onBoardingSteps.find(
      (step) => step === status.replace("_", "-").toLowerCase()
    ) ?? "goals"
  );
}
