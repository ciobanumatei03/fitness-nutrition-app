import { auth } from "@/app/auth";
import prisma from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import WorkoutSession from "./components/workout-session";
import { Dumbbell } from "lucide-react";
export default async function WorkoutPage({ params }) {
  const session = await auth();
  const { id } = await params;
  if (!session?.user?.id) {
    redirect("/account/sign-in");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    redirect("/account/sign-in");
  }

  const workout = await prisma.customWorkout.findUnique({
    where: { id: id },
    include: {
      exercises: {
        orderBy: { order: "asc" },
      },
    },
  });

  if (!workout) {
    notFound();
  }

  const activeWorkout = await prisma.customWorkout.findFirst({
    where: {
      profileId: profile.id,
      status: {
        in: ["IN_PROGRESS", "PAUSED"],
      },
    },
    select: {
      id: true,
      name: true,
      startedAt: true,
      status: true,
    },
  });

  const workoutSessionData = {
    hasActiveWorkout: !!activeWorkout,
    activeWorkoutId: activeWorkout?.id || null,
    startTime: activeWorkout?.startedAt?.toISOString() || null,
    isThisWorkoutActive: activeWorkout?.id === id,
    workoutStatus: activeWorkout?.status || null,
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50">
      <div className="pt-[140px] pb-8">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-3 bg-white/80 backdrop-blur-sm rounded-2xl px-6 py-3 shadow-lg border border-white/20">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
              <Dumbbell className="w-6 h-6 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                {workout.name}
              </h1>
              <p className="text-sm text-gray-600">
                Custom workout with {workout.exercises.length} exercises
              </p>
            </div>
          </div>
        </div>

        <WorkoutSession workout={workout} sessionData={workoutSessionData} />
      </div>
    </div>
  );
}
