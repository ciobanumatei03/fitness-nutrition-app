"use server";

import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { signIn } from "next-auth/react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import bcrypt from "bcrypt";
import { getNextStep } from "@/lib/onboarding";
import { auth } from "@/app/auth";
import { revalidatePath } from "next/cache";
import { personalInfo1Schema, personalInfo2Schema } from "@/lib/validations";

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

  (await cookies()).set("profileStatus", "GOALS", {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 30, // 30 days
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
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: { profileStatus: true, password: true },
    });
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

    (await cookies()).set("profileStatus", user.profileStatus, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  } catch (error) {
    if (error.message === "NEXT_REDIRECT") throw error;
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

  redirect("/");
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

    revalidatePath("/");
    revalidatePath("/settings");

    return {
      success: true,
      ...profileData,
      nextStatus,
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

  const result = await updateProfileStep(currentStep, session.user.id, {
    goals,
  });

  if (result.success && result.nextStatus) {
    (await cookies()).set("profileStatus", result.nextStatus, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return result;
}

export async function submitActivityLevel(currentStep, prevState, formData) {
  const activityLevel = formData.get("activity-level");
  const session = await auth();

  const result = await updateProfileStep(currentStep, session.user.id, {
    activityLevel,
  });

  if (result.success && result.nextStatus) {
    (await cookies()).set("profileStatus", result.nextStatus, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return result;
}

export async function submitWorkoutPreferences(
  currentStep,
  prevState,
  formData
) {
  const workoutPreferences = formData.getAll("workout");
  const session = await auth();

  const result = await updateProfileStep(currentStep, session.user.id, {
    preferences: { workout: { preferences: workoutPreferences } },
  });

  if (result.success && result.nextStatus) {
    (await cookies()).set("profileStatus", result.nextStatus, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return result;
}

export async function submitDietPreferences(currentStep, prevState, formData) {
  const dietPreferences = formData.getAll("diet");
  const session = await auth();

  const result = await updateProfileStep(currentStep, session.user.id, {
    preferences: { diet: { preferences: dietPreferences } },
  });

  if (result.success && result.nextStatus) {
    (await cookies()).set("profileStatus", result.nextStatus, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return result;
}

export async function submitAllergies(currentStep, prevState, formData) {
  const allergies = formData.getAll("allergy");
  const session = await auth();

  const result = await updateProfileStep(currentStep, session.user.id, {
    preferences: { allergies: allergies },
  });

  if (result.success && result.nextStatus) {
    (await cookies()).set("profileStatus", result.nextStatus, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return result;
}

export async function submitMedicalConditions(
  currentStep,
  prevState,
  formData
) {
  const session = await auth();
  const conditions = formData.getAll("medical-condition");

  const result = await updateProfileStep(currentStep, session?.user?.id, {
    medicalConditions: conditions,
  });

  if (result.success && result.nextStatus) {
    (await cookies()).set("profileStatus", result.nextStatus, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return result;
}

export async function submitPersonalInfo1(currentStep, prevState, formData) {
  const session = await auth();

  const result = await updateProfileStepWithValidation(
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

  if (result.success && result.nextStatus) {
    (await cookies()).set("profileStatus", result.nextStatus, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });
  }

  return result;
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

  const result = await updateProfileStepWithValidation(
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

  if (result.success && result.nextStatus) {
    (await cookies()).set("profileStatus", result.nextStatus, {
      httpOnly: false,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
    });

    // For the final step, redirect immediately to avoid flash
    if (result.nextStatus === "COMPLETED") {
      redirect("/");
    }
  }

  return result;
}
