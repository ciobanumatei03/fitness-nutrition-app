"use server";

import { auth } from "@/app/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { calculateAge } from "@/utils/generate-nutrition-plan";

export async function createCustomWorkout(name, exercises) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!name || !exercises || exercises.length === 0) {
    throw new Error("Name and exercises are required");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    throw new Error("Profile not found");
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
  return customWorkout;
}

export async function getCustomWorkouts() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    throw new Error("Profile not found");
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

  return customWorkouts;
}

export async function deleteCustomWorkout(id) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!id) {
    throw new Error("ID is required");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const customWorkout = await prisma.customWorkout.findFirst({
    where: {
      id,
      profileId: profile.id,
    },
  });

  if (!customWorkout) {
    throw new Error("Custom workout not found");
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
  return { success: true };
}

export async function startWorkout(id) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const customWorkout = await prisma.customWorkout.findFirst({
    where: {
      id,
      profileId: profile.id,
    },
  });

  if (!customWorkout) {
    throw new Error("Custom workout not found");
  }

  const updatedWorkout = await prisma.$transaction(async (tx) => {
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

  revalidatePath("/workouts");
  return updatedWorkout;
}

export async function pauseWorkout(id) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const customWorkout = await prisma.customWorkout.findFirst({
    where: {
      id,
      profileId: profile.id,
    },
  });

  if (!customWorkout) {
    throw new Error("Custom workout not found");
  }

  const updatedWorkout = await prisma.$transaction(async (tx) => {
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

  revalidatePath("/workouts");
  return updatedWorkout;
}

export async function resumeWorkout(id) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const customWorkout = await prisma.customWorkout.findFirst({
    where: {
      id,
      profileId: profile.id,
    },
  });

  if (!customWorkout) {
    throw new Error("Custom workout not found");
  }

  const updatedWorkout = await prisma.$transaction(async (tx) => {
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

  revalidatePath("/workouts");
  return updatedWorkout;
}

export async function resetWorkout(id) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const customWorkout = await prisma.customWorkout.findFirst({
    where: {
      id,
      profileId: profile.id,
    },
  });

  if (!customWorkout) {
    throw new Error("Custom workout not found");
  }

  const updatedWorkout = await prisma.$transaction(async (tx) => {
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

  revalidatePath("/workouts");
  return updatedWorkout;
}

export async function finishWorkout(id, totalDuration = 0) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const customWorkout = await prisma.customWorkout.findFirst({
    where: {
      id,
      profileId: profile.id,
    },
  });

  if (!customWorkout) {
    throw new Error("Custom workout not found");
  }

  const updatedWorkout = await prisma.$transaction(async (tx) => {
    const updated = await tx.customWorkout.update({
      where: { id },
      data: {
        status: "COMPLETED",
        completedAt: new Date(),
        totalDuration: totalDuration || 0,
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

  revalidatePath("/workouts");
  return updatedWorkout;
}

export async function calculateCaloriesBurned(workoutData) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    select: {
      dob: true,
      sex: true,
      weight: true,
      height: true,
      activityLevel: true,
    },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const userProfile = {
    age: calculateAge(profile.dob),
    sex: profile.sex,
    weight: profile.weight,
    height: profile.height,
    activityLevel: profile.activityLevel,
  };

  try {
    const caloriesBurned = await calculateCaloriesWithAI(
      workoutData,
      userProfile
    );
    return caloriesBurned;
  } catch (error) {
    console.error("Error calculating calories:", error);
    return calculateFallbackCalories(workoutData, userProfile);
  }
}

async function calculateCaloriesWithAI(workoutData, userProfile) {
  try {
    const prompt = `
Calculate the total calories burned during this workout session.

User Profile:
- Age: ${userProfile.age} years
- Sex: ${userProfile.sex}
- Weight: ${userProfile.weight} kg
- Height: ${userProfile.height} cm
- Activity Level: ${userProfile.activityLevel}

Workout Data:
- Workout Name: ${workoutData.workoutName}
- Total Duration: ${workoutData.duration} minutes
- Total Rest Time: ${workoutData.totalRestTime} minutes
- Active Time: ${workoutData.duration - workoutData.totalRestTime} minutes

Exercises Performed:
${workoutData.exercises
  .map((ex) => {
    const setsInfo = ex.sets
      .map(
        (set, index) => `Set ${index + 1}: ${set.reps} reps @ ${set.weight}kg`
      )
      .join(", ");
    return `- ${ex.name}: ${setsInfo}`;
  })
  .join("\n")}

Please calculate the total calories burned based on:
1. User's BMR (Basal Metabolic Rate)
2. Exercise intensity and duration
3. Weight used in exercises
4. Rest periods (lower calorie burn)
5. User's activity level
6. Prioritize the exercises made, reps and weights or total time spent doing a cardio exercise if you received a cardio exercise.

Return only the number of calories burned as a whole number.
`;

    console.log(prompt);

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content:
              "You are a fitness expert. Calculate calories burned based on the provided workout data and user profile. Return only the number as a response.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 50,
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      throw new Error("OpenAI API request failed");
    }

    const data = await response.json();

    const caloriesText = data.choices[0].message.content.trim();
    console.log("caloriesText", caloriesText);
    const calories = parseInt(caloriesText.replace(/[^\d]/g, ""));

    return calories || 0;
  } catch (error) {
    console.error("Error calling OpenAI:", error);
    return calculateFallbackCalories(workoutData, userProfile);
  }
}

function calculateFallbackCalories(workoutData, userProfile) {
  const activeTime = workoutData.duration - workoutData.totalRestTime;

  const metValue = 6.0;

  const caloriesPerHour = metValue * userProfile.weight;
  const caloriesBurned = Math.round((caloriesPerHour * activeTime) / 60);

  return Math.max(caloriesBurned, 50);
}

export async function logWorkout(
  customWorkoutId,
  duration,
  totalRestTime,
  exercises,
  caloriesBurned
) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const customWorkout = await prisma.customWorkout.findUnique({
    where: { id: customWorkoutId },
    select: { name: true },
  });

  const workoutLog = await prisma.workoutLog.create({
    data: {
      profileId: profile.id,
      customWorkoutId: customWorkoutId,
      workoutName: customWorkout?.name || "Unknown Workout",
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
          exerciseName:
            exerciseDetails?.name || exercise.name || "Unknown Exercise",
          exerciseMuscle: exerciseDetails?.muscle || "unknown",
          exerciseType: exerciseDetails?.type || "strength",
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

  return workoutLog;
}

export async function getWorkoutDashboardData(userId) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: {
      id: true,
      customWorkouts: {
        select: {
          id: true,
          name: true,
          description: true,
          status: true,
          createdAt: true,
          startedAt: true,
          completedAt: true,
          totalDuration: true,
          exercises: {
            select: {
              id: true,
              name: true,
              muscle: true,
              type: true,
              description: true,
              order: true,
            },
            orderBy: { order: "asc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      activeWorkout: {
        select: {
          id: true,
          name: true,
          status: true,
          startedAt: true,
        },
      },
      workoutLogs: {
        select: {
          id: true,
          date: true,
          duration: true,
          totalRestTime: true,
          caloriesBurned: true,
          workoutName: true,
          customWorkout: {
            select: {
              name: true,
              exercises: {
                select: {
                  muscle: true,
                },
              },
            },
          },
          exercises: {
            select: {
              sets: true,
              reps: true,
              weights: true,
              exerciseName: true,
              exerciseMuscle: true,
              exerciseType: true,
              customWorkoutExercise: {
                select: {
                  name: true,
                  muscle: true,
                  type: true,
                },
              },
            },
          },
        },
        orderBy: { date: "desc" },
      },
    },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const totalWorkouts = profile.workoutLogs.length;
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  weekAgo.setHours(0, 0, 0, 0);

  const thisWeekWorkouts = profile.workoutLogs.filter(
    (log) => new Date(log.date) >= weekAgo
  ).length;

  const averageDuration =
    profile.workoutLogs.length > 0
      ? Math.round(
          profile.workoutLogs.reduce((sum, log) => sum + log.duration, 0) /
            profile.workoutLogs.length
        )
      : 0;

  const thisWeekLogs = profile.workoutLogs.filter(
    (log) => new Date(log.date) >= weekAgo
  );

  return {
    profile: {
      ...profile,
      workoutLogs: thisWeekLogs,
    },
    totalWorkouts,
    thisWeekWorkouts,
    averageDuration,
  };
}

function calculateWeeklyStreak(workoutDates) {
  if (workoutDates.length === 0) return 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let currentStreak = 0;
  let currentDate = today;

  while (true) {
    const weekStart = new Date(currentDate);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);

    const hasWorkoutThisWeek = workoutDates.some(
      (date) => date >= weekStart && date <= weekEnd
    );

    if (hasWorkoutThisWeek) {
      currentStreak++;
      currentDate.setDate(currentDate.getDate() - 7);
    } else {
      break;
    }
  }

  return currentStreak;
}

function calculateLongestStreak(workoutDates) {
  if (workoutDates.length === 0) return 0;

  let longestStreak = 0;
  let currentStreak = 1;

  for (let i = 1; i < workoutDates.length; i++) {
    const daysDiff =
      (workoutDates[i - 1] - workoutDates[i]) / (1000 * 60 * 60 * 24);

    if (daysDiff <= 7) {
      currentStreak++;
    } else {
      longestStreak = Math.max(longestStreak, currentStreak);
      currentStreak = 1;
    }
  }

  longestStreak = Math.max(longestStreak, currentStreak);
  return longestStreak;
}

function calculateWorkoutFrequency(workoutDates) {
  if (workoutDates.length === 0) return 0;

  const now = new Date();
  const fourWeeksAgo = new Date(now.getTime() - 4 * 7 * 24 * 60 * 60 * 1000);

  const recentWorkouts = workoutDates.filter((date) => date >= fourWeeksAgo);

  const weeksPassed = Math.ceil(
    (now - fourWeeksAgo) / (1000 * 60 * 60 * 24 * 7)
  );

  return Math.round((recentWorkouts.length / weeksPassed) * 10) / 10;
}

function calculateThisWeekStats(workoutLogs) {
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  weekAgo.setHours(0, 0, 0, 0);

  const thisWeekLogs = workoutLogs.filter(
    (log) => new Date(log.date) >= weekAgo
  );

  const thisWeekWorkouts = thisWeekLogs.length;

  const muscleGroups = new Set();
  thisWeekLogs.forEach((log) => {
    if (log.exercises) {
      log.exercises.forEach((exercise) => {
        const muscle =
          exercise.exerciseMuscle || exercise.customWorkoutExercise?.muscle;
        if (muscle) {
          muscleGroups.add(muscle.toLowerCase());
        }
      });
    }
  });

  return {
    thisWeekWorkouts,
    muscleGroups: Array.from(muscleGroups),
  };
}

export async function getWorkoutStats(userId) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    include: {
      customWorkouts: {
        include: {
          exercises: true,
          workoutLogs: true,
        },
        orderBy: { createdAt: "desc" },
      },
      workoutLogs: {
        include: {
          exercises: {
            select: {
              sets: true,
              reps: true,
              weights: true,
              exerciseName: true,
              exerciseMuscle: true,
              exerciseType: true,
              customWorkoutExercise: {
                select: {
                  name: true,
                  muscle: true,
                  type: true,
                },
              },
            },
          },
        },
        orderBy: { date: "desc" },
      },
    },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const completedWorkouts = profile.customWorkouts.filter(
    (w) => w.status === "COMPLETED"
  );
  const allWorkoutLogs = profile.workoutLogs;

  const totalCaloriesBurned = allWorkoutLogs.reduce((total, log) => {
    return total + (log.caloriesBurned || 0);
  }, 0);

  const averageCaloriesPerWorkout =
    allWorkoutLogs.length > 0
      ? Math.round(totalCaloriesBurned / allWorkoutLogs.length)
      : 0;

  const totalWorkoutTime = allWorkoutLogs.reduce((total, log) => {
    return total + (log.duration || 0);
  }, 0);

  const averageDuration =
    allWorkoutLogs.length > 0
      ? Math.round(totalWorkoutTime / allWorkoutLogs.length)
      : 0;

  const muscleCounts = {};
  completedWorkouts.forEach((workout) => {
    workout.exercises.forEach((exercise) => {
      const muscle = exercise.muscle?.toLowerCase();
      if (muscle) {
        muscleCounts[muscle] = (muscleCounts[muscle] || 0) + 1;
      }
    });
  });

  const mostTrainedMuscles = Object.entries(muscleCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const workoutDates = allWorkoutLogs
    .map((log) => new Date(log.date))
    .filter(Boolean)
    .sort((a, b) => b - a);

  const weeklyStreak = calculateWeeklyStreak(workoutDates);
  const longestStreak = calculateLongestStreak(workoutDates);
  const thisWeekStats = calculateThisWeekStats(allWorkoutLogs);

  const equipmentCounts = {};
  completedWorkouts.forEach((workout) => {
    workout.exercises.forEach((exercise) => {
      const exerciseName = exercise.name.toLowerCase();
      let equipment = "bodyweight";

      if (exerciseName.includes("dumbbell") || exerciseName.includes("db")) {
        equipment = "dumbbell";
      } else if (
        exerciseName.includes("barbell") ||
        exerciseName.includes("bb")
      ) {
        equipment = "barbell";
      } else if (exerciseName.includes("cable")) {
        equipment = "cable";
      } else if (exerciseName.includes("machine")) {
        equipment = "machine";
      } else if (
        exerciseName.includes("kettlebell") ||
        exerciseName.includes("kb")
      ) {
        equipment = "kettlebell";
      } else if (exerciseName.includes("band")) {
        equipment = "bands";
      }

      equipmentCounts[equipment] = (equipmentCounts[equipment] || 0) + 1;
    });
  });

  const favoriteEquipment = Object.entries(equipmentCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const workoutTypes = {};
  completedWorkouts.forEach((workout) => {
    const exercises = workout.exercises;
    const muscleGroups = exercises.map((ex) => ex.muscle?.toLowerCase());
    const uniqueMuscles = [...new Set(muscleGroups.filter(Boolean))];

    if (uniqueMuscles.length === 1) {
      const muscle = uniqueMuscles[0];
      workoutTypes[muscle] = (workoutTypes[muscle] || 0) + 1;
    } else if (uniqueMuscles.length > 1) {
      workoutTypes["full body"] = (workoutTypes["full body"] || 0) + 1;
    }
  });

  const favoriteWorkoutType = Object.entries(workoutTypes)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return {
    totalCaloriesBurned,
    averageCaloriesPerWorkout,
    totalDuration: totalWorkoutTime,
    averageDuration,
    mostTrainedMuscle: mostTrainedMuscles[0]?.name || "None",
    weeklyStreak,
    longestStreak,
    thisWeekWorkouts: thisWeekStats.thisWeekWorkouts,
    thisWeekMuscleGroups: thisWeekStats.muscleGroups,
    favoriteEquipment,
    favoriteWorkoutType,
    totalWorkouts: completedWorkouts.length,
    totalWorkoutLogs: allWorkoutLogs.length,
  };
}

export async function restartWorkout(id) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) {
    throw new Error("Profile not found");
  }

  const customWorkout = await prisma.customWorkout.findFirst({
    where: {
      id,
      profileId: profile.id,
    },
  });

  if (!customWorkout) {
    throw new Error("Custom workout not found");
  }

  const updatedWorkout = await prisma.customWorkout.update({
    where: { id },
    data: {
      status: "READY",
      startedAt: null,
      pausedAt: null,
      totalDuration: null,
      activeProfile: {
        disconnect: true,
      },
    },
    include: {
      exercises: {
        orderBy: { order: "asc" },
      },
    },
  });

  revalidatePath("/workouts");
  return updatedWorkout;
}
