"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import { signIn } from "@/app/auth";
import {
  loginSchema,
  registerSchema,
  personalInfo1Schema,
  personalInfo2Schema,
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

  return { success: true, redirect: "/account/create/goals" };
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
          ...result.error.flatten().fieldErrors,
        },
        isLoading: false,
      };
    }

    await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });
    return { success: true, redirect: "/", isLoading: false };
  } catch (error) {
    return {
      email: data.email,
      password: "",
      errors: {
        general: "An error occurred during login",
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
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const profile = await prisma.profile.findUnique({
    where: { userId: session.user.id },
  });

  if (!profile) return { error: "Profile not found" };

  const mealType = formData.get("mealType");
  const name = formData.get("name");
  const quantity = parseFloat(formData.get("quantity"));
  const unit = formData.get("unit");
  const calories = parseFloat(formData.get("calories"));
  const protein = parseFloat(formData.get("protein") || 0);
  const carbs = parseFloat(formData.get("carbs") || 0);
  const fats = parseFloat(formData.get("fats") || 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let mealLog = await prisma.mealLog.findFirst({
    where: {
      profileId: profile.id,
      date: today,
      mealType,
    },
  });

  if (!mealLog) {
    mealLog = await prisma.mealLog.create({
      data: {
        profileId: profile.id,
        date: today,
        mealType,
      },
    });
  }

  let foodItem = await prisma.foodItem.findFirst({
    where: { name: { equals: name, mode: "insensitive" } },
  });

  if (!foodItem) {
    foodItem = await prisma.foodItem.create({
      data: { name, calories, protein, carbs, fats },
    });
  }

  await prisma.foodLog.create({
    data: {
      mealLogId: mealLog.id,
      foodItemId: foodItem.id,
      name,
      quantity,
      unit,
      calories,
      protein,
      carbs,
      fats,
    },
  });

  revalidatePath("/nutrition/diary");

  return { success: true };
}
