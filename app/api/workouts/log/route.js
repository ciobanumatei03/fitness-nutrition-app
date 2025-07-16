import { NextResponse } from "next/server";
import { auth } from "@/app/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      customWorkoutId,
      duration,
      totalRestTime,
      exercises,
      caloriesBurned,
    } = body;

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const workoutLog = await prisma.workoutLog.create({
      data: {
        profileId: profile.id,
        customWorkoutId: customWorkoutId,
        date: new Date(),
        duration: duration,
        totalRestTime: totalRestTime || 0,
        caloriesBurned: caloriesBurned || 0,
      },
    });

    if (exercises && exercises.length > 0) {
      for (const exercise of exercises) {
        const exerciseDetails = await prisma.customWorkoutExercise.findUnique({
          where: { id: exercise.id },
          select: { name: true, muscle: true, type: true },
        });

        const sets = exercise.sets?.map((set) => set.reps || 0) || [];
        const reps = exercise.sets?.map((set) => set.reps || 0) || [];
        const weights = exercise.sets?.map((set) => set.weight || 0) || [];

        await prisma.workoutLogExercise.create({
          data: {
            workoutLogId: workoutLog.id,
            customWorkoutExerciseId: exercise.id,
            exerciseName: exerciseDetails?.name || exercise.name,
            exerciseMuscle: exerciseDetails?.muscle,
            exerciseType: exerciseDetails?.type,
            sets,
            reps,
            weights,
          },
        });
      }
    }

    await prisma.customWorkout.update({
      where: { id: customWorkoutId },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        totalDuration: duration * 60,
        activeProfile: {
          disconnect: true,
        },
      },
    });

    revalidatePath("/workouts");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      workoutLog,
    });
  } catch (error) {
    console.error("Error logging workout:", error);
    return NextResponse.json(
      { error: "Failed to log workout" },
      { status: 500 }
    );
  }
}
