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
    console.log("profileData", profileData);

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
        name: data.name,
        brand: data.brand,
        calories: data.calories,
        protein: data.protein,
        carbs: data.carbs,
        fats: data.fats,
        fiber: data.fiber,
        sugar: data.sugar,
      },
    });

    return {
      success: true,
      successMessage: "Custom food added successfully",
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
  "use server";

  const newDate = new Date(date);
  if (newDate > new Date()) {
    throw new Error("Cannot select future dates");
  }

  revalidatePath("/nutrition/diary", "page");

  return { success: true, date: newDate.toISOString() };
}
