"use server";

import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";

export async function checkProfileStatus(pathname) {
  const session = await auth();

  if (!session?.user) {
    redirect("/account/sign-in");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { profileStatus: true },
  });

  if (user?.profileStatus === "COMPLETED") {
    if (pathname.startsWith("/account/create")) {
      redirect("/");
    }
    return;
  }

  // Redirect to appropriate onboarding step
  const step =
    user?.profileStatus === "NOT_STARTED"
      ? "goals"
      : user?.profileStatus?.toLowerCase().replace("_", "-");

  redirect(`/account/create/${step}`);
}
