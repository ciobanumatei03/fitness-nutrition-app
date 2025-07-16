import { Suspense } from "react";
import NutritionDiaryPageClient from "./diary-page-client";
import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import { getNutritionDiaryData } from "@/lib/data-queries";
import { Loader2 } from "lucide-react";

async function DiaryContent({ searchParams }) {
  const session = await auth();
  const { date } = await searchParams;

  try {
    const { organizedFoods, total, caloriesBurned, dailyGoal, selectedDate } =
      await getNutritionDiaryData(session.user.id, date);

    return (
      <NutritionDiaryPageClient
        totals={total}
        caloriesBurned={caloriesBurned}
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
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 pt-[148px] pb-10 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-4" />
            <p className="text-gray-600 font-medium">Loading diary...</p>
          </div>
        </div>
      }
    >
      <DiaryContent searchParams={searchParams} />
    </Suspense>
  );
}
