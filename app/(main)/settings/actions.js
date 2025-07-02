"use server";

import { auth } from "@/app/auth";
import prisma from "@/lib/prisma";
import bcrypt from "bcrypt";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updatePersonalInfo(formData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const firstName = formData.get("firstName");
    const lastName = formData.get("lastName");
    const email = formData.get("email");

    await prisma.user.update({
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
    };
  } catch (error) {
    console.error("Error updating personal info:", error);
    return { success: false, error: "Failed to update personal information" };
  }
}

export async function updatePhysicalStats(formData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const height = parseFloat(formData.get("height"));
    const weight = parseFloat(formData.get("weight"));
    const goalWeight = parseFloat(formData.get("goalWeight"));

    await prisma.profile.update({
      where: { userId: session.user.id },
      data: {
        height,
        weight,
        goalWeight,
      },
    });

    revalidatePath("/settings");
    return { success: true, message: "Physical stats updated successfully" };
  } catch (error) {
    console.error("Error updating physical stats:", error);
    return { success: false, error: "Failed to update physical stats" };
  }
}

export async function updateActivityAndGoals(formData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const activityLevel = formData.get("activityLevel");
    const goals = formData.getAll("goals");

    await prisma.profile.update({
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
    };
  } catch (error) {
    console.error("Error updating activity and goals:", error);
    return {
      success: false,
      error: "Failed to update activity level and goals",
    };
  }
}

export async function updatePersonalDetails(formData) {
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

    await prisma.profile.update({
      where: { userId: session.user.id },
      data: updateData,
    });

    revalidatePath("/settings");
    return { success: true, message: "Personal details updated successfully" };
  } catch (error) {
    console.error("Error updating personal details:", error);
    return { success: false, error: "Failed to update personal details" };
  }
}

export async function updatePreferences(formData) {
  const session = await auth();

  if (!session?.user?.id) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const dailyWaterGoal = parseFloat(formData.get("dailyWaterGoal"));
    const medicalConditions = formData.getAll("medicalConditions");

    // Get diet and workout preferences
    const dietPreferences = {
      vegetarian: formData.get("vegetarian") === "on",
      vegan: formData.get("vegan") === "on",
      glutenFree: formData.get("glutenFree") === "on",
      dairyFree: formData.get("dairyFree") === "on",
      lowCarb: formData.get("lowCarb") === "on",
      keto: formData.get("keto") === "on",
    };

    const workoutPreferences = {
      homeWorkouts: formData.get("homeWorkouts") === "on",
      gymWorkouts: formData.get("gymWorkouts") === "on",
      cardio: formData.get("cardio") === "on",
      strength: formData.get("strength") === "on",
      yoga: formData.get("yoga") === "on",
      pilates: formData.get("pilates") === "on",
    };

    // Get current preferences to merge
    const currentProfile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      select: { preferences: true },
    });

    const updatedPreferences = {
      ...currentProfile.preferences,
      diet: dietPreferences,
      workout: workoutPreferences,
    };

    await prisma.profile.update({
      where: { userId: session.user.id },
      data: {
        dailyWaterGoal,
        medicalConditions,
        preferences: updatedPreferences,
      },
    });

    revalidatePath("/settings");
    return { success: true, message: "Preferences updated successfully" };
  } catch (error) {
    console.error("Error updating preferences:", error);
    return { success: false, error: "Failed to update preferences" };
  }
}

export async function updatePassword(formData) {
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

    // Verify current password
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

    // Hash and update new password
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

export async function deleteAccount(formData) {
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

    // Verify password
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

    // Delete user (will cascade delete profile)
    await prisma.user.delete({
      where: { id: session.user.id },
    });

    // Redirect to sign out
    redirect("/account/sign-in");
  } catch (error) {
    console.error("Error deleting account:", error);
    return { success: false, error: "Failed to delete account" };
  }
}
