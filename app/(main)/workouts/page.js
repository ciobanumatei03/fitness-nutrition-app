import { auth } from "@/app/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import WorkoutDashboard from "./components/WorkoutDashboard";
import GenerateWorkoutForm from "./components/GenerateWorkoutForm";

export default async function WorkoutsPage() {
  const session = await auth();

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: {
      workoutPlan: {
        include: {
          workouts: {
            include: {
              exercises: {
                include: {
                  exercise: true,
                },
                orderBy: { order: "asc" },
              },
            },
          },
        },
      },
      workoutLogs: {
        orderBy: { date: "desc" },
        take: 5,
        include: {
          exercises: {
            include: {
              exercise: true,
            },
          },
        },
      },
    },
  });

  if (!profile) {
    redirect("/account/create");
  }

  // Calculate workout statistics
  const totalWorkouts = profile.workoutLogs.length;
  const thisWeekWorkouts = profile.workoutLogs.filter((log) => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(log.date) >= weekAgo;
  }).length;

  const averageDuration =
    profile.workoutLogs.length > 0
      ? Math.round(
          profile.workoutLogs.reduce((sum, log) => sum + log.duration, 0) /
            profile.workoutLogs.length
        )
      : 0;

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-100 to-indigo-100 pt-[128px]">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-2">
            Workouts
          </h1>
          <p className="text-gray-600">
            Track your fitness journey and get AI-powered workout plans
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <WorkoutDashboard
              profile={profile}
              totalWorkouts={totalWorkouts}
              thisWeekWorkouts={thisWeekWorkouts}
              averageDuration={averageDuration}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Generate Workout */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Generate Workout
              </h2>
              <GenerateWorkoutForm profile={profile} />
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Your Stats
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Workouts</span>
                  <span className="text-gray-900 font-semibold">
                    {totalWorkouts}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">This Week</span>
                  <span className="text-gray-900 font-semibold">
                    {thisWeekWorkouts}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Avg Duration</span>
                  <span className="text-gray-900 font-semibold">
                    {averageDuration} min
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Workouts */}
            {profile.workoutLogs.length > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-shadow">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  Recent Workouts
                </h2>
                <div className="space-y-3">
                  {profile.workoutLogs.slice(0, 3).map((log) => (
                    <div
                      key={log.id}
                      className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div>
                        <p className="text-gray-900 font-medium">
                          {log.workout?.name || "Custom Workout"}
                        </p>
                        <p className="text-gray-500 text-sm">
                          {new Date(log.date).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-gray-900 font-semibold">
                        {log.duration} min
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
