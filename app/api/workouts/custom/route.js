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
    const { name, exercises } = body;

    if (!name || !exercises || exercises.length === 0) {
      return NextResponse.json(
        { error: "Name and exercises are required" },
        { status: 400 }
      );
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const customWorkout = await prisma.customWorkout.create({
      data: {
        profileId: profile.id,
        name,
        description: `Custom workout with ${exercises.length} exercises`,
        status: "READY",
        exercises: {
          create: exercises.map((exercise, index) => ({
            name: exercise.name,
            muscle: exercise.muscle,
            type: exercise.type || "strength",
            description: exercise.description,
            image1: exercise.image1,
            image2: exercise.image2,
            order: index + 1,
          })),
        },
      },
      include: {
        exercises: {
          orderBy: { order: "asc" },
        },
      },
    });

    revalidatePath("/workouts");

    return NextResponse.json({
      success: true,
      customWorkout,
      message: "Custom workout created successfully",
    });
  } catch (error) {
    console.error("Error creating custom workout:", error);
    return NextResponse.json(
      { error: "Failed to create custom workout" },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const customWorkouts = await prisma.customWorkout.findMany({
      where: { profileId: profile.id },
      include: {
        exercises: {
          orderBy: { order: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      customWorkouts,
    });
  } catch (error) {
    console.error("Error fetching custom workouts:", error);
    return NextResponse.json(
      { error: "Failed to fetch custom workouts" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id, action } = body;

    if (!id || !action) {
      return NextResponse.json(
        { error: "ID and action are required" },
        { status: 400 }
      );
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const customWorkout = await prisma.customWorkout.findFirst({
      where: {
        id,
        profileId: profile.id,
      },
    });

    if (!customWorkout) {
      return NextResponse.json(
        { error: "Custom workout not found" },
        { status: 404 }
      );
    }

    let updatedWorkout;

    switch (action) {
      case "start":
        updatedWorkout = await prisma.$transaction(async (tx) => {
          await tx.profile.update({
            where: { id: profile.id },
            data: { activeWorkoutId: null },
          });

          const updated = await tx.customWorkout.update({
            where: { id },
            data: {
              status: "IN_PROGRESS",
              startedAt: new Date(),
            },
            include: {
              exercises: {
                orderBy: { order: "asc" },
              },
            },
          });

          await tx.profile.update({
            where: { id: profile.id },
            data: { activeWorkoutId: id },
          });

          return updated;
        });
        break;

      case "finish":
        updatedWorkout = await prisma.$transaction(async (tx) => {
          const updated = await tx.customWorkout.update({
            where: { id },
            data: {
              status: "COMPLETED",
              completedAt: new Date(),
              totalDuration: body.totalDuration || 0,
            },
            include: {
              exercises: {
                orderBy: { order: "asc" },
              },
            },
          });

          await tx.profile.update({
            where: { id: profile.id },
            data: { activeWorkoutId: null },
          });

          return updated;
        });
        break;

      case "reset":
        updatedWorkout = await prisma.$transaction(async (tx) => {
          const updated = await tx.customWorkout.update({
            where: { id },
            data: {
              status: "READY",
              startedAt: null,
              completedAt: null,
              totalDuration: null,
            },
            include: {
              exercises: {
                orderBy: { order: "asc" },
              },
            },
          });

          if (customWorkout.id === profile.activeWorkoutId) {
            await tx.profile.update({
              where: { id: profile.id },
              data: { activeWorkoutId: null },
            });
          }

          return updated;
        });
        break;

      case "pause":
        updatedWorkout = await prisma.$transaction(async (tx) => {
          const updated = await tx.customWorkout.update({
            where: { id },
            data: {
              status: "PAUSED",
              pausedAt: new Date(),
            },
            include: {
              exercises: {
                orderBy: { order: "asc" },
              },
            },
          });

          await tx.profile.update({
            where: { id: profile.id },
            data: { activeWorkoutId: null },
          });

          return updated;
        });
        break;

      case "resume":
        updatedWorkout = await prisma.$transaction(async (tx) => {
          const updated = await tx.customWorkout.update({
            where: { id },
            data: {
              status: "IN_PROGRESS",
              startedAt: new Date(),
              pausedAt: null,
            },
            include: {
              exercises: {
                orderBy: { order: "asc" },
              },
            },
          });

          await tx.profile.update({
            where: { id: profile.id },
            data: { activeWorkoutId: id },
          });

          return updated;
        });
        break;

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    revalidatePath("/workouts");

    return NextResponse.json({
      success: true,
      customWorkout: updatedWorkout,
      message: `Workout ${action} successfully`,
    });
  } catch (error) {
    console.error("Error updating custom workout:", error);
    return NextResponse.json(
      { error: "Failed to update custom workout" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID is required" }, { status: 400 });
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const customWorkout = await prisma.customWorkout.findFirst({
      where: {
        id,
        profileId: profile.id,
      },
    });

    if (!customWorkout) {
      return NextResponse.json(
        { error: "Custom workout not found" },
        { status: 404 }
      );
    }

    await prisma.$transaction(async (tx) => {
      if (customWorkout.id === profile.activeWorkoutId) {
        await tx.profile.update({
          where: { id: profile.id },
          data: { activeWorkoutId: null },
        });
      }

      await tx.customWorkout.delete({
        where: { id },
      });
    });

    revalidatePath("/workouts");

    return NextResponse.json({
      success: true,
      message: "Custom workout deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting custom workout:", error);
    return NextResponse.json(
      { error: "Failed to delete custom workout" },
      { status: 500 }
    );
  }
}
