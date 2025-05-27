"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { signIn } from "@/app/auth";
import {
  loginSchema,
  registerSchema,
  personalInfo1Schema,
  personalInfo2Schema,
  foodSchema,
} from "./validations";
import { getNextStep } from "./onboarding";
import { auth } from "@/app/auth";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function registerUser(prevState, formData) {
  const data = {
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const result = registerSchema.safeParse(data);
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    return { ...data, errors };
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    return { ...data, errors: { email: "Email already in use" } };
  }

  const hashedPass = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: {
      email: data.email,
      firstName: data.firstName,
      lastName: data.lastName,
      password: hashedPass,
    },
  });

  await signIn("credentials", {
    email: data.email,
    password: data.password,
    redirect: false,
  });

  redirect("/account/create/goals");
}

export async function loginUser(prevState, formData) {
  const data = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const result = loginSchema.safeParse(data);
  if (!result.success) {
    return {
      email: data.email || "",
      password: "",
      errors: {
        general: "Invalid Credentials",
        ...result.error.flatten().fieldErrors,
      },
      isLoading: false,
    };
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user || !(await bcrypt.compare(data.password, user.password))) {
      return {
        email: data.email,
        password: "",
        errors: {
          general: "Invalid Credentials",
        },
        isLoading: false,
      };
    }

    await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    return {
      success: true,
      redirect: "/",
      isLoading: false,
      email: data.email,
    };
  } catch (error) {
    console.error(error);
    return {
      email: data.email,
      password: "",
      errors: {
        general: "Email or password is incorrect",
      },
      isLoading: false,
    };
  }
}

async function updateProfileStep(currentStep, userId, profileData) {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new Error("User not found!");
    }

    const nextStep = getNextStep(currentStep);

    if (!nextStep) {
      throw new Error("Invalid step in profile creation process");
    }

    const nextStatus = nextStep.replace("-", "_").toUpperCase();

    let profileDataCopy = { ...profileData };
    if (profileData.preferences) {
      profileDataCopy = {
        ...profileData,
        preferences: {
          ...user.profile.preferences,
          ...profileData.preferences,
        },
      };
    }

    await prisma.$transaction(async (tx) => {
      const profile = await tx.profile.findUnique({
        where: { userId, userId },
      });

      if (profile) {
        await tx.profile.update({
          where: { userId: userId },
          data: profileDataCopy,
        });
      } else {
        await tx.profile.create({
          data: {
            userId,
            userId,
            ...profileDataCopy,
          },
        });
      }

      await tx.user.update({
        where: { id: userId },
        data: { profileStatus: nextStatus },
      });
    });

    return {
      success: true,
      ...profileData,
      redirect: nextStep !== "completed" ? `/account/create/${nextStep}` : "/",
    };
  } catch (error) {
    console.error(error);
    return { success: false, error: error.message };
  }
}

async function updateProfileStepWithValidation(
  currentStep,
  userId,
  formData,
  schema,
  profileDataFn
) {
  const result = schema.safeParse(formData);
  if (!result.success) {
    return {
      ...formData,
      errors: result.error.flatten().fieldErrors,
    };
  }
  const profileData = profileDataFn(result.data);
  return updateProfileStep(currentStep, userId, profileData);
}

export async function submitGoals(currentStep, prevState, formData) {
  const goals = formData.getAll("goal");
  const session = await auth();

  return updateProfileStep(currentStep, session.user.id, { goals });
}

export async function submitActivityLevel(currentStep, prevState, formData) {
  const activityLevel = formData.get("activity-level");
  const session = await auth();

  return updateProfileStep(currentStep, session.user.id, { activityLevel });
}

export async function submitWorkoutPreferences(
  currentStep,
  prevState,
  formData
) {
  const workoutPreferences = formData.getAll("workout");
  const session = await auth();

  return updateProfileStep(currentStep, session.user.id, {
    preferences: { workout: { preferences: workoutPreferences } },
  });
}

export async function submitDietPreferences(currentStep, prevState, formData) {
  const dietPreferences = formData.getAll("diet");
  const session = await auth();

  return updateProfileStep(currentStep, session.user.id, {
    preferences: { diet: { preferences: dietPreferences } },
  });
}

export async function submitAllergies(currentStep, prevState, formData) {
  const allergies = formData.getAll("allergy");
  const session = await auth();

  return updateProfileStep(currentStep, session.user.id, {
    preferences: { allergies: allergies },
  });
}

export async function submitMedicalConditions(
  currentStep,
  prevState,
  formData
) {
  const session = await auth();
  const conditions = formData.getAll("medical-condition");

  return updateProfileStep(currentStep, session?.user?.id, {
    medicalConditions: conditions,
  });
}

export async function submitPersonalInfo1(currentStep, prevState, formData) {
  const session = await auth();

  return updateProfileStepWithValidation(
    currentStep,
    session?.user?.id,
    {
      sex: formData.get("sex"),
      dob: formData.get("dob"),
      country: formData.get("country"),
    },
    personalInfo1Schema,
    (data) => ({
      sex: data.sex,
      dob: new Date(data.dob),
      countryOfResidence: data.country,
    })
  );
}

export async function submitPersonalInfo2(currentStep, prevState, formData) {
  const session = await auth();
  const data = {
    height_unit: formData.get("height_unit"),
    weight_unit: formData.get("weight_unit"),
    height: Number(formData.get("height")),
    heightFeet: Number(formData.get("heightFeet")),
    heightInches: Number(formData.get("heightInches")),
    weight: Number(formData.get("weight")),
    "goal-weight": Number(formData.get("goal-weight")),
  };

  return updateProfileStepWithValidation(
    currentStep,
    session?.user?.id,
    data,
    personalInfo2Schema,
    (data) => {
      if (data.height_unit === "ft") {
        data.height = parseFloat(
          (data.heightFeet * 30.48 + data.heightInches * 2.54).toFixed(2)
        );
      }
      if (data.weight_unit === "lbs") {
        data.weight = parseFloat((data.weight * 0.45359237).toFixed(2));
        data["goal-weight"] = parseFloat(
          (data["goal-weight"] * 0.45359237).toFixed(2)
        );
      }
      return {
        height: data.height,
        weight: data.weight,
        goalWeight: data["goal-weight"],
      };
    }
  );
}

export async function activateNutritionPlan(planId) {
  const session = await auth();
  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  await prisma.profile.update({
    where: { id: profile.id },
    data: { nutritionPlanId: planId },
  });

  redirect("/");
}

export async function logMealAction(formData) {
  console.log(Object.fromEntries(formData));
  return { success: true };
}

export async function addCustomFood(prevState, formData) {
  const data = {
    name: formData.get("name"),
    brand: formData.get("brand"),
    measurementUnit: formData.get("measurementUnit"),
    servingSize: Number(formData.get("servingSize")),
    calories: Number(formData.get("calories")),
    protein: Number(formData.get("protein")),
    carbs: Number(formData.get("carbs")),
    fats: Number(formData.get("fats")),
    fiber: Number(formData.get("fiber")),
    sugar: Number(formData.get("sugar")),
  };

  const result = foodSchema.safeParse(data);

  if (!result.success) {
    return {
      ...data,
      errors: result.error.flatten().fieldErrors,
    };
  }

  try {
    const food = await prisma.foodItem.create({
      data: {
        ...data,
      },
    });

    return {
      success: true,
      successMessage: `${food.name} ${
        food.brand ? `(-${food.brand})` : ""
      } added successfully`,
    };
  } catch (error) {
    console.error("Error adding custom food:", error);
    return {
      ...data,
      errors: {
        form: "Failed to add custom food. Please try again.",
      },
    };
  }
}

export async function changeDiaryDate(date) {
  const session = await auth();

  const targetDate = new Date(date);
  targetDate.setHours(0, 0, 0, 0);

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
    include: {
      mealLogs: {
        where: {
          date: {
            gte: targetDate,
            lt: new Date(targetDate.getTime() + 24 * 60 * 60 * 1000),
          },
        },
        include: {
          foodLogs: true,
        },
      },
    },
  });

  return {
    success: true,
    date: targetDate.toISOString(),
    foods: profile?.mealLogs || [],
  };
}

export async function addHydrationLog(amount) {
  const session = await auth();

  try {
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0 || parsedAmount > 2000) {
      return {
        success: false,
        error: "Invalid amount. Must be between 1-2000ml",
      };
    }

    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return { success: false, error: "Profile not found" };
    }

    const now = new Date();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000);
    const oneMinuteAgo = new Date(now.getTime() - 1 * 60 * 1000);

    const recentLogs = await prisma.hydrationLog.findMany({
      where: {
        profileId: profile.id,
        time: {
          gte: fiveMinutesAgo,
        },
      },
      orderBy: { time: "desc" },
    });

    if (recentLogs.length >= 10) {
      return {
        success: false,
        error: "Too many logs. Please wait a moment before adding more.",
      };
    }

    const logsInLastMinute = recentLogs.filter(
      (log) => log.time >= oneMinuteAgo
    );
    if (logsInLastMinute.length >= 3) {
      return {
        success: false,
        error: "Please wait a moment before adding more water.",
      };
    }

    const twoMinutesAgo = new Date(now.getTime() - 2 * 60 * 1000);
    const duplicateLog = recentLogs.find(
      (log) => log.amount === parsedAmount && log.time >= twoMinutesAgo
    );

    if (duplicateLog) {
      return {
        success: false,
        error:
          "You just logged this amount. Please wait before logging the same amount again.",
      };
    }

    const todayLogs = await prisma.hydrationLog.findMany({
      where: {
        profileId: profile.id,
        date: {
          gte: today,
          lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      },
    });

    const todayTotal = todayLogs.reduce((sum, log) => sum + log.amount, 0);
    if (todayTotal + parsedAmount > 8000) {
      return {
        success: false,
        error:
          "Daily limit reached. Please consult a healthcare provider if you need to drink more than 8L per day.",
      };
    }

    await prisma.hydrationLog.create({
      data: {
        profileId: profile.id,
        date: today,
        amount: parsedAmount,
        time: now,
      },
    });

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    console.error("Error adding hydration log:", error);
    return { success: false, error: "Failed to log hydration" };
  }
}

export async function getTodayHydration() {
  const session = await auth();

  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      include: {
        hydrationLogs: {
          where: {
            date: {
              gte: new Date(new Date().setHours(0, 0, 0, 0)),
              lt: new Date(new Date().setHours(23, 59, 59, 999)),
            },
          },
          orderBy: { time: "desc" },
        },
      },
    });

    if (!profile) {
      return { total: 0, goal: 2000, logs: [] };
    }

    const total = profile.hydrationLogs.reduce(
      (sum, log) => sum + log.amount,
      0
    );

    return {
      total,
      goal: profile.dailyWaterGoal,
      logs: profile.hydrationLogs,
    };
  } catch (error) {
    console.error("Error getting hydration data:", error);
    return { total: 0, goal: 2000, logs: [] };
  }
}

export async function getMealConsistencyData() {
  const session = await auth();

  try {
    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });

    if (!profile) {
      return { weeklyData: [], score: 0 };
    }

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const mealLogs = await prisma.mealLog.findMany({
      where: {
        profileId: profile.id,
        date: {
          gte: sevenDaysAgo,
        },
      },
      include: {
        foodLogs: true,
      },
    });

    const dailyMealCounts = {};

    mealLogs.forEach((log) => {
      const dateKey = log.date.toISOString().split("T")[0];
      if (!dailyMealCounts[dateKey]) {
        dailyMealCounts[dateKey] = new Set();
      }
      if (log.foodLogs.length > 0) {
        dailyMealCounts[dateKey].add(log.mealType);
      }
    });

    const weeklyData = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split("T")[0];

      const mealsLogged = dailyMealCounts[dateKey]
        ? dailyMealCounts[dateKey].size
        : 0;
      const hasAllMeals = mealsLogged >= 3;

      weeklyData.push({
        date: dateKey,
        mealsLogged,
        hasAllMeals,
        dayName: date.toLocaleDateString("en-US", { weekday: "short" }),
      });
    }

    const daysWithAllMeals = weeklyData.filter((day) => day.hasAllMeals).length;
    const score = Math.round((daysWithAllMeals / 7) * 100);

    return { weeklyData, score };
  } catch (error) {
    console.error("Error getting meal consistency data:", error);
    return { weeklyData: [], score: 0 };
  }
}
