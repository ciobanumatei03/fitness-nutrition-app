"use server";

import { auth } from "@/app/auth";
import prisma from "@/lib/prisma";
import bcrypt from "bcrypt";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updatePersonalInfo(prevState, formData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const firstName = formData.get("firstName");
    const lastName = formData.get("lastName");
    const email = formData.get("email");

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        firstName,
        lastName,
        email,
      },
    });

    revalidatePath("/settings");
    return {
      success: true,
      message: "Personal information updated successfully",
      userData: {
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
      },
    };
  } catch (error) {
    console.error("Error updating personal info:", error);
    return { success: false, error: "Failed to update personal information" };
  }
}

export async function updatePhysicalStats(prevState, formData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const height = parseFloat(formData.get("height"));
    const weight = parseFloat(formData.get("weight"));
    const goalWeight = parseFloat(formData.get("goalWeight"));

    const updatedProfile = await prisma.profile.update({
      where: { userId: session.user.id },
      data: {
        height,
        weight,
        goalWeight,
      },
    });

    revalidatePath("/settings");
    return {
      success: true,
      message: "Physical stats updated successfully",
      profileData: {
        height: updatedProfile.height,
        weight: updatedProfile.weight,
        goalWeight: updatedProfile.goalWeight,
      },
    };
  } catch (error) {
    console.error("Error updating physical stats:", error);
    return { success: false, error: "Failed to update physical stats" };
  }
}

export async function updateActivityAndGoals(prevState, formData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const activityLevel = formData.get("activityLevel");
    const goals = formData.getAll("goals");

    const updatedProfile = await prisma.profile.update({
      where: { userId: session.user.id },
      data: {
        activityLevel,
        goals,
      },
    });

    revalidatePath("/settings");
    return {
      success: true,
      message: "Activity level and goals updated successfully",
      profileData: {
        activityLevel: updatedProfile.activityLevel,
        goals: updatedProfile.goals,
      },
    };
  } catch (error) {
    console.error("Error updating activity and goals:", error);
    return {
      success: false,
      error: "Failed to update activity level and goals",
    };
  }
}

export async function updatePersonalDetails(prevState, formData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const sex = formData.get("sex");
    const dobString = formData.get("dob");
    const countryOfResidence = formData.get("countryOfResidence");

    const updateData = {
      sex,
      countryOfResidence,
    };

    if (dobString) {
      updateData.dob = new Date(dobString);
    }

    const updatedProfile = await prisma.profile.update({
      where: { userId: session.user.id },
      data: updateData,
    });

    revalidatePath("/settings");
    return {
      success: true,
      message: "Personal details updated successfully",
      profileData: {
        sex: updatedProfile.sex,
        dob: updatedProfile.dob,
        countryOfResidence: updatedProfile.countryOfResidence,
      },
    };
  } catch (error) {
    console.error("Error updating personal details:", error);
    return { success: false, error: "Failed to update personal details" };
  }
}

export async function updatePreferences(prevState, formData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const dailyWaterGoal = parseFloat(formData.get("dailyWaterGoal"));
    const medicalConditions = formData.getAll("medicalConditions");

    const currentProfile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      select: { preferences: true },
    });

    const dietPreferences = formData.getAll("diet");

    const workoutPreferences = formData.getAll("workout");

    const updatedPreferences = {
      ...currentProfile.preferences,
      diet: {
        preferences: dietPreferences,
      },
      workout: {
        preferences: workoutPreferences,
      },
    };

    const updatedProfile = await prisma.profile.update({
      where: { userId: session.user.id },
      data: {
        dailyWaterGoal,
        medicalConditions,
        preferences: updatedPreferences,
      },
    });

    revalidatePath("/settings");
    return {
      success: true,
      message: "Preferences updated successfully",
      profileData: {
        dailyWaterGoal: updatedProfile.dailyWaterGoal,
        medicalConditions: updatedProfile.medicalConditions,
        preferences: updatedProfile.preferences,
      },
    };
  } catch (error) {
    console.error("Error updating preferences:", error);
    return { success: false, error: "Failed to update preferences" };
  }
}

export async function updatePassword(prevState, formData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const currentPassword = formData.get("currentPassword");
    const newPassword = formData.get("newPassword");
    const confirmPassword = formData.get("confirmPassword");

    if (!currentPassword || !newPassword || !confirmPassword) {
      return { success: false, error: "All password fields are required" };
    }

    if (newPassword !== confirmPassword) {
      return { success: false, error: "New passwords do not match" };
    }

    if (newPassword.length < 6) {
      return {
        success: false,
        error: "New password must be at least 6 characters long",
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { password: true },
    });

    const isValidPassword = await bcrypt.compare(
      currentPassword,
      user.password
    );
    if (!isValidPassword) {
      return { success: false, error: "Current password is incorrect" };
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.user.update({
      where: { id: session.user.id },
      data: { password: hashedPassword },
    });

    return { success: true, message: "Password updated successfully" };
  } catch (error) {
    console.error("Error updating password:", error);
    return { success: false, error: "Failed to update password" };
  }
}

export async function deleteAccount(prevState, formData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const confirmPassword = formData.get("confirmPassword");
    const confirmation = formData.get("confirmation");

    if (confirmation !== "DELETE") {
      return {
        success: false,
        error: "Please type DELETE to confirm account deletion",
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { password: true },
    });

    const isValidPassword = await bcrypt.compare(
      confirmPassword,
      user.password
    );
    if (!isValidPassword) {
      return { success: false, error: "Password is incorrect" };
    }

    await prisma.user.delete({
      where: { id: session.user.id },
    });

    redirect("/account/sign-in");
  } catch (error) {
    console.error("Error deleting account:", error);
    return { success: false, error: "Failed to delete account" };
  }
}
