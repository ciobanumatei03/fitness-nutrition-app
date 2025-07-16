import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import { getWorkoutDashboardData, getWorkoutStats } from "./actions";
import WorkoutDashboard from "./components/workout-dashboard";

export default async function WorkoutsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/account/sign-in");
  }

  try {
    const [dashboardData, workoutStats] = await Promise.all([
      getWorkoutDashboardData(session.user.id),
      getWorkoutStats(session.user.id),
    ]);

    return (
      <div className="container mx-auto px-4 py-8 pt-[140px]">
        <WorkoutDashboard
          profile={dashboardData.profile}
          workoutStats={workoutStats}
        />
      </div>
    );
  } catch (error) {
    console.error("Error loading workouts page:", error);
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Error Loading Workouts
          </h2>
          <p className="text-gray-600">
            There was an error loading your workout data. Please try again.
          </p>
        </div>
      </div>
    );
  }
}
