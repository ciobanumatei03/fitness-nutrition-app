import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import prisma from "./prisma";

export async function checkProfileStatus(pathname) {
  const session = await auth();

  if (pathname === "/account/create" && session?.user) {
    redirect("/");
  }

  if (!session?.user) redirect("/account/sign-in");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { profileStatus: true },
  });

  const status = user?.profileStatus;

  if (status === "COMPLETED") {
    if (pathname.startsWith("/account/create")) {
      redirect("/");
    }
    return;
  }

  // Redirect to appropriate onboarding step
  const step =
    status === "NOT_STARTED"
      ? "goals"
      : status?.replace("_", "-").toLowerCase();
  redirect(`/account/create/${step}`);
}
