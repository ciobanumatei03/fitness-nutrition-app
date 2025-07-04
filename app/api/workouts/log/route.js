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
    const { workoutId, duration, exercises, notes } = body;

    // Get user profile
    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // Create workout log
    const workoutLog = await prisma.workoutLog.create({
      data: {
        profileId: profile.id,
        workoutId: workoutId,
        date: new Date(),
        duration: duration,
        notes: notes || null,
      },
    });

    // Create exercise logs if provided
    if (exercises && exercises.length > 0) {
      await prisma.workoutLogExercise.createMany({
        data: exercises.map((exercise) => ({
          workoutLogId: workoutLog.id,
          exerciseId: exercise.exerciseId,
          sets: exercise.sets,
          reps: exercise.reps,
          weight: exercise.weight,
          duration: exercise.duration,
          restTime: exercise.restTime,
          notes: exercise.notes,
        })),
      });
    }

    // Revalidate paths that show workout data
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
