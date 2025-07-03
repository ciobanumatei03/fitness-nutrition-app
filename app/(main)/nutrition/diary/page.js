import { Suspense } from "react";
import NutritionDiaryPageClient from "./diary-page-client";
import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import { getNutritionDiaryData } from "@/lib/data-queries";

async function DiaryContent({ searchParams }) {
  const session = await auth();
  const { date } = await searchParams;

  try {
    const { organizedFoods, total, dailyGoal, selectedDate } =
      await getNutritionDiaryData(session.user.id, date);

    return (
      <NutritionDiaryPageClient
        totals={total}
        initialDate={selectedDate}
        initialFoods={organizedFoods}
        dailyGoal={dailyGoal}
      />
    );
  } catch (error) {
    console.error("Error loading diary data:", error);
    redirect("/nutrition");
  }
}

export default function NutritionDiaryPage({ searchParams }) {
  return (
    <Suspense fallback={<div>Loading diary...</div>}>
      <DiaryContent searchParams={searchParams} />
    </Suspense>
  );
}
