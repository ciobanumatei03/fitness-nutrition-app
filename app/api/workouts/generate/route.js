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
      goals,
      fitnessLevel,
      availableEquipment,
      workoutDuration,
      frequency,
      muscleGroups,
      preferences,
    } = body;

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        workoutPlan: true,
        workoutLogs: {
          orderBy: { date: "desc" },
          take: 10,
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
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    const generatedWorkout = await generateAIWorkout({
      userProfile: profile,
      goals,
      fitnessLevel,
      availableEquipment,
      workoutDuration,
      frequency,
      muscleGroups,
      preferences,
    });

    const workoutPlan = await prisma.workoutPlan.upsert({
      where: { profileId: profile.id },
      update: {
        name: generatedWorkout.name,
        description: generatedWorkout.description,
        difficulty: generatedWorkout.difficulty,
        duration: generatedWorkout.duration,
        frequency: generatedWorkout.frequency,
        workouts: {
          deleteMany: {},
          create: generatedWorkout.workouts.map((workout) => ({
            name: workout.name,
            type: workout.type,
            description: workout.description,
            duration: workout.duration,
            difficulty: workout.difficulty,
            equipment: workout.equipment,
            muscleGroups: workout.muscleGroups,
            exercises: {
              create: workout.exercises.map((exercise, index) => ({
                exercise: {
                  connectOrCreate: {
                    where: { name: exercise.name },
                    create: {
                      name: exercise.name,
                      description: exercise.description,
                      muscleGroup: exercise.muscleGroup,
                      secondaryMuscleGroups: exercise.secondaryMuscleGroups,
                      equipment: exercise.equipment,
                      difficulty: exercise.difficulty,
                      instructions: exercise.instructions,
                      category: exercise.category,
                    },
                  },
                },
                sets: exercise.sets,
                reps: exercise.reps,
                duration: exercise.duration,
                restTime: exercise.restTime,
                order: index + 1,
                notes: exercise.notes,
              })),
            },
          })),
        },
      },
      create: {
        profileId: profile.id,
        name: generatedWorkout.name,
        description: generatedWorkout.description,
        difficulty: generatedWorkout.difficulty,
        duration: generatedWorkout.duration,
        frequency: generatedWorkout.frequency,
        workouts: {
          create: generatedWorkout.workouts.map((workout) => ({
            name: workout.name,
            type: workout.type,
            description: workout.description,
            duration: workout.duration,
            difficulty: workout.difficulty,
            equipment: workout.equipment,
            muscleGroups: workout.muscleGroups,
            exercises: {
              create: workout.exercises.map((exercise, index) => ({
                exercise: {
                  connectOrCreate: {
                    where: { name: exercise.name },
                    create: {
                      name: exercise.name,
                      description: exercise.description,
                      muscleGroup: exercise.muscleGroup,
                      secondaryMuscleGroups: exercise.secondaryMuscleGroups,
                      equipment: exercise.equipment,
                      difficulty: exercise.difficulty,
                      instructions: exercise.instructions,
                      category: exercise.category,
                    },
                  },
                },
                sets: exercise.sets,
                reps: exercise.reps,
                duration: exercise.duration,
                restTime: exercise.restTime,
                order: index + 1,
                notes: exercise.notes,
              })),
            },
          })),
        },
      },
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
    });

    // Revalidate paths that show workout data
    revalidatePath("/workouts");
    revalidatePath("/");

    return NextResponse.json({
      success: true,
      workoutPlan,
    });
  } catch (error) {
    console.error("Error generating workout:", error);
    return NextResponse.json(
      { error: "Failed to generate workout" },
      { status: 500 }
    );
  }
}

async function generateAIWorkout(params) {
  const {
    userProfile,
    goals,
    fitnessLevel,
    availableEquipment,
    workoutDuration,
    frequency,
    muscleGroups,
    preferences,
  } = params;

  const workoutTemplates = {
    strength: {
      beginner: {
        exercises: [
          { name: "Push-ups", sets: 3, reps: 8, restTime: 60 },
          { name: "Squats", sets: 3, reps: 12, restTime: 60 },
          { name: "Plank", sets: 3, duration: 30, restTime: 60 },
          { name: "Lunges", sets: 3, reps: 10, restTime: 60 },
        ],
      },
      intermediate: {
        exercises: [
          { name: "Dumbbell Bench Press", sets: 4, reps: 10, restTime: 90 },
          { name: "Barbell Squats", sets: 4, reps: 8, restTime: 120 },
          { name: "Deadlifts", sets: 3, reps: 6, restTime: 180 },
          { name: "Pull-ups", sets: 3, reps: 8, restTime: 90 },
        ],
      },
    },
    cardio: {
      beginner: {
        exercises: [
          { name: "Jumping Jacks", sets: 3, duration: 60, restTime: 30 },
          { name: "High Knees", sets: 3, duration: 45, restTime: 30 },
          { name: "Mountain Climbers", sets: 3, duration: 45, restTime: 30 },
        ],
      },
    },
  };

  let workoutType = "strength";
  if (goals.includes("Increase endurance")) {
    workoutType = "cardio";
  } else if (goals.includes("Build muscle")) {
    workoutType = "strength";
  }

  const template =
    workoutTemplates[workoutType]?.[fitnessLevel] ||
    workoutTemplates[workoutType]?.beginner ||
    workoutTemplates.strength.beginner;

  const filteredExercises = template.exercises.filter((exercise) => {
    if (!availableEquipment || availableEquipment.length === 0) {
      return (
        exercise.name.toLowerCase().includes("bodyweight") ||
        exercise.name.toLowerCase().includes("push-up") ||
        exercise.name.toLowerCase().includes("squat") ||
        exercise.name.toLowerCase().includes("plank") ||
        exercise.name.toLowerCase().includes("lunge")
      );
    }
    return true;
  });

  const totalDuration = filteredExercises.reduce((total, exercise) => {
    return (
      total +
      exercise.sets * (exercise.duration || 30) +
      (exercise.sets - 1) * exercise.restTime
    );
  }, 0);

  return {
    name: `${fitnessLevel.charAt(0).toUpperCase() + fitnessLevel.slice(1)} ${
      workoutType.charAt(0).toUpperCase() + workoutType.slice(1)
    } Plan`,
    description: `A ${fitnessLevel} level ${workoutType} workout plan designed for your goals and equipment.`,
    difficulty: fitnessLevel,
    duration: Math.ceil(totalDuration / 60),
    frequency: frequency || "3x/week",
    workouts: [
      {
        name: `${
          workoutType.charAt(0).toUpperCase() + workoutType.slice(1)
        } Workout`,
        type: workoutType,
        description: `Complete ${workoutType} workout for ${fitnessLevel} level`,
        duration: Math.ceil(totalDuration / 60),
        difficulty: fitnessLevel,
        equipment: availableEquipment || ["bodyweight"],
        muscleGroups: muscleGroups || ["full body"],
        exercises: filteredExercises.map((exercise, index) => ({
          name: exercise.name,
          description: `${exercise.sets} sets of ${
            exercise.reps || exercise.duration
          }s ${exercise.name}`,
          muscleGroup: "full body",
          secondaryMuscleGroups: [],
          equipment: availableEquipment || ["bodyweight"],
          difficulty: fitnessLevel,
          instructions: [
            "Start in the proper position",
            "Perform the movement with control",
            "Maintain proper form throughout",
            "Rest between sets as specified",
          ],
          category: workoutType === "strength" ? "compound" : "cardio",
          sets: exercise.sets,
          reps: exercise.reps,
          duration: exercise.duration,
          restTime: exercise.restTime,
          notes: `Focus on proper form and controlled movement`,
        })),
      },
    ],
  };
}
