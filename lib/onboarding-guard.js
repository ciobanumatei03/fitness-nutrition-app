"use server";

import { getCurrentStep, getStepIndex } from "./onboarding";
import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import { prisma } from "./prisma";

export default async function guardStep(requestedStep) {
  const session = await auth();
  if (!session?.user) {
    redirect("/");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { profile: true },
  });

  if (user.role === "ADMIN") return;

  const currentStep = getCurrentStep(user.profileStatus);

  if (currentStep === "completed") {
    redirect("/");
  }

  if (getStepIndex(currentStep) < getStepIndex(requestedStep)) {
    redirect(`/account/create/${currentStep}`);
  }
}
