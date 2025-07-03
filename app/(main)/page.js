import { auth } from "../auth";
import prisma from "@/lib/prisma";
import LoggedPage from "@/components/home/logged-in-home-page";
import NotLoggedInHomePage from "@/components/home/not-logged-in-home-page";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getHomeDashboardData } from "@/lib/data-queries";

export default async function HomePage() {
  const session = await auth();

  if (!session?.user) {
    return <NotLoggedInHomePage />;
  }

  const profileStatus =
    (await cookies()).get("profileStatus")?.value ||
    (
      await prisma.user.findUnique({
        where: { id: session?.user?.id },
        select: { profileStatus: true },
      })
    ).profileStatus;

  if (session?.user && profileStatus !== "COMPLETED") {
    redirect(
      `/account/create/${profileStatus.replace("_", "-").toLowerCase()}`
    );
  }

  try {
    const { profile, calories, macros } = await getHomeDashboardData(
      session.user.id
    );

    const weightHistory = [80, 79.5, 79, 78.8, 78.5];
    const streak = 0;

    return (
      <LoggedPage
        session={session}
        profile={profile}
        calories={calories}
        macros={macros}
        weightHistory={weightHistory}
        streak={streak}
      />
    );
  } catch (error) {
    console.error("Error loading home data:", error);
    redirect("/account/create");
  }
}
