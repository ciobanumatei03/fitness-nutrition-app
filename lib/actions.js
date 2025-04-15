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
import { revalidatePath, revalidateTag } from "next/cache";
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

export async function submitGoals(currentStep, prevState, formData) {
  const goals = formData.getAll("goal");
  const session = await auth();
  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      throw new Error("User not found");
    }

    const nextStep = getNextStep(currentStep);
    if (!nextStep) {
      throw new Error("Invalid step in onboarding process");
    }

    const nextStatus = nextStep.replace("-", "_").toUpperCase();

    await prisma.$transaction(async (tx) => {
      const existingProfile = await tx.profile.findUnique({
        where: { userId: user.id },
      });

      if (existingProfile) {
        await tx.profile.update({
          where: { userId: user.id },
          data: { goals: goals },
        });
      } else {
        await tx.profile.create({
          data: {
            userId: user.id,
            goals: goals,
          },
        });
      }

      await tx.user.update({
        where: { id: user.id },
        data: { profileStatus: nextStatus },
      });
    });

    revalidatePath("/account/create", "layout");
    return { success: true, redirect: `/account/create/${nextStep}` };
  } catch (error) {
    console.error(error);
    return { success: false, error: error.message };
  }
}

export async function submitActivityLevel(currentStep, prevState, formData) {
  const activityLevel = formData.get("activity-level");
  const session = await auth();

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      throw new Error("User not found");
    }

    const nextStep = getNextStep(currentStep);
    const nextStatus = nextStep.replace("-", "_").toUpperCase();

    await prisma.$transaction(async (tx) => {
      await tx.profile.update({
        where: { userId: user.id },
        data: { activityLevel },
      });

      await tx.user.update({
        where: { id: user.id },
        data: { profileStatus: nextStatus },
      });
    });

    revalidatePath("/account/create", "layout");
    return { success: true, redirect: `/account/create/${nextStep}` };
  } catch (error) {
    console.error(error);
    return { success: false, error: error.message };
  }
}

export async function submitWorkoutPreferences(
  currentStep,
  prevState,
  formData
) {
  const workoutPreferences = formData.getAll("workout");
  const session = await auth();

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { profile: true },
    });

    const nextStep = getNextStep(currentStep);
    const nextStatus = nextStep.toUpperCase().replace("-", "_");

    await prisma.$transaction(async (tx) => {
      await tx.profile.update({
        where: { userId: user.id },
        data: {
          preferences: {
            ...user.profile.preferences,
            workout: { preferences: workoutPreferences },
          },
        },
      });

      await tx.user.update({
        where: { id: user.id },
        data: { profileStatus: nextStatus },
      });
    });

    return { success: true, redirect: `/account/create/${nextStep}` };
  } catch (error) {
    console.error(error);
    return { success: false, error: error.message };
  }
}

export async function submitDietPreferences(currentStep, prevState, formData) {
  const dietPreferences = formData.getAll("diet");
  const session = await auth();

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { profile: true },
    });

    const nextStep = getNextStep(currentStep);
    const nextStatus = nextStep.toUpperCase().replace("-", "_");

    await prisma.$transaction(async (tx) => {
      await tx.profile.update({
        where: { userId: user.id },
        data: {
          preferences: {
            ...user.profile.preferences,
            diet: { preferences: dietPreferences },
          },
        },
      });

      await tx.user.update({
        where: { id: user.id },
        data: { profileStatus: nextStatus },
      });
    });

    return { success: true, redirect: `/account/create/${nextStep}` };
  } catch (error) {
    console.error(error);
    return { success: false, error: error.message };
  }
}

export async function submitAllergies(currentStep, prevState, formData) {
  const allergies = formData.getAll("allergy");
  const session = await auth();

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: { profile: true },
    });

    const nextStep = getNextStep(currentStep);
    const nextStatus = nextStep.toUpperCase().replace("-", "_");

    await prisma.$transaction(async (tx) => {
      await tx.profile.update({
        where: { userId: user.id },
        data: {
          preferences: {
            ...user.profile.preferences,
            allergies: allergies,
          },
        },
      });

      await tx.user.update({
        where: { id: user.id },
        data: { profileStatus: nextStatus },
      });
    });

    return { success: true, redirect: `/account/create/${nextStep}` };
  } catch (error) {
    console.error(error);
    return { success: false, error: error.message };
  }
}

export async function submitPersonalInfo1(prevState, formData) {
  const data = {
    sex: formData.get("sex"),
    dob: formData.get("dob"),
    country: formData.get("country"),
  };

  const result = personalInfo1Schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    return { ...data, errors };
  }

  return { success: true, redirect: "/account/create/personal-info2" };
}

export async function submitPersonalInfo2(prevState, formData) {
  const data = {
    height_unit: formData.get("height_unit"),
    weight_unit: formData.get("weight_unit"),
  };

  if (data.height_unit === "cm") {
    data.height = Number(formData.get("height"));
  } else {
    data.heightFeet = Number(formData.get("heightFeet"));
    data.heightInches = Number(formData.get("heightInches"));
  }

  data.weight = Number(formData.get("weight"));
  data["goal-weight"] = Number(formData.get("goal-weight"));

  const result = personalInfo2Schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    console.log(errors);
    return { ...data, errors };
  }

  return { success: true, redirect: "/account/create/allergies" };
}
