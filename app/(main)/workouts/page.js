import { auth } from "@/app/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import WorkoutDashboard from "./components/WorkoutDashboard";
import GenerateWorkoutForm from "./components/GenerateWorkoutForm";

export default async function WorkoutsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/account/sign-in");
  }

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
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-34">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Workouts</h1>
          <p className="text-gray-300">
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
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h2 className="text-xl font-semibold text-white mb-4">
                Generate Workout
              </h2>
              <GenerateWorkoutForm profile={profile} />
            </div>

            {/* Quick Stats */}
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
              <h2 className="text-xl font-semibold text-white mb-4">
                Your Stats
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Total Workouts</span>
                  <span className="text-white font-semibold">
                    {totalWorkouts}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">This Week</span>
                  <span className="text-white font-semibold">
                    {thisWeekWorkouts}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Avg Duration</span>
                  <span className="text-white font-semibold">
                    {averageDuration} min
                  </span>
                </div>
              </div>
            </div>

            {/* Recent Workouts */}
            {profile.workoutLogs.length > 0 && (
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <h2 className="text-xl font-semibold text-white mb-4">
                  Recent Workouts
                </h2>
                <div className="space-y-3">
                  {profile.workoutLogs.slice(0, 3).map((log) => (
                    <div
                      key={log.id}
                      className="flex justify-between items-center p-3 bg-white/5 rounded-lg"
                    >
                      <div>
                        <p className="text-white font-medium">
                          {log.workout?.name || "Custom Workout"}
                        </p>
                        <p className="text-gray-400 text-sm">
                          {new Date(log.date).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="text-white font-semibold">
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
