import { auth } from "../auth";
import prisma from "@/lib/prisma";
import LoggedPage from "@/components/home/logged-in-home-page";
import NotLoggedInHomePage from "@/components/home/not-logged-in-home-page";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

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

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: {
      nutritionPlan: true,
      mealLogs: {
        where: {
          date: {
            gte: today,
            lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
          },
        },
        include: {
          foodLogs: true,
        },
      },
    },
  });

  const total = { calories: 0, protein: 0, carbs: 0, fats: 0 };

  for (const mealLog of profile?.mealLogs || []) {
    for (const food of mealLog.foodLogs) {
      total.calories += food.calories;
      total.protein += food.protein;
      total.carbs += food.carbs;
      total.fats += food.fats;
    }
  }

  const calories = {
    consumed: Math.round(total.calories),
    burned: 0,
    goal: profile?.nutritionPlan?.dailyCalories,
  };
  const macros = {
    protein: Math.round(total.protein),
    carbs: Math.round(total.carbs),
    fats: Math.round(total.fats),
    goal: {
      protein: profile?.nutritionPlan?.dailyProtein,
      carbs: profile?.nutritionPlan?.dailyCarbs,
      fats: profile?.nutritionPlan?.dailyFats,
    },
  };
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
}
