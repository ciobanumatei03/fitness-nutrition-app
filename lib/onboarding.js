export const onBoardingSteps = [
  "goals",
  "activity-level",
  "body-metrics",
  "workout-preference",
  "diet-preference",
  "personal-info1",
  "completed",
];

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
