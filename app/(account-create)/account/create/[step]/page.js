import { onBoardingSteps } from "@/lib/onboarding";
import steps from "@/lib/steps";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/app/auth";
import prisma from "@/lib/prisma";

export default async function AccountStep({ params }) {
  const { step } = await params;
  const session = await auth();

  const rawProfileStatus =
    (await cookies()).get("profileStatus")?.value ||
    (
      await prisma.user.findUnique({
        where: {
          id: session.user.id,
        },
        select: {
          profileStatus: true,
        },
      })
    ).profileStatus;

  // Handle NOT_STARTED case - convert to first step
  const profileStep =
    rawProfileStatus === "NOT_STARTED"
      ? "goals"
      : rawProfileStatus.replace("_", "-").toLowerCase();

  if (profileStep === "completed") {
    redirect("/");
  }

  const StepComponent = steps[step];
  if (!StepComponent) {
    return notFound();
  }
  const stepHeadings = {
    goals: "Now let's select Your Fitness Goals",
    "activity-level": "How active are you in daily life?",
    "workout-preference": "Choose Your Workout Preferences",
    "diet-preference": "Select Your Diet Preferences",
    "personal-info1": "Let's gather more information about you",
    allergies: "Do you have any allergies or intolerances?",
    "medical-conditions": "Health History",
  };

  if (onBoardingSteps.indexOf(step) > onBoardingSteps.indexOf(profileStep)) {
    redirect(`/account/create/${profileStep}`);
  }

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
