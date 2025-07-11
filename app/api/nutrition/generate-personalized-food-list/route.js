import { NextResponse } from "next/server";
import { auth } from "@/app/auth";
import prisma from "@/lib/prisma";
import { generatePersonalizedFoodList } from "@/app/(main)/nutrition/foods-list/actions";

export async function POST(request) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const [userProfile, nutritionPlan, customPlan] = await Promise.all([
      prisma.profile.findUnique({
        where: { userId: session.user.id },
        select: {
          id: true,
          userId: true,
          sex: true,
          dob: true,
          countryOfResidence: true,
          height: true,
          weight: true,
          goalWeight: true,
          activityLevel: true,
          goals: true,
          preferences: true,
          medicalConditions: true,
          nutritionPlanId: true,
          customNutritionPlanId: true,
          personalizedFoodList: true,
        },
      }),
      prisma.nutritionPlan.findFirst({
        where: {
          profiles: {
            some: { userId: session.user.id },
          },
        },
        select: {
          id: true,
          name: true,
          type: true,
          dailyCalories: true,
          dailyProtein: true,
          dailyCarbs: true,
          dailyFats: true,
          dailyFiber: true,
          dailySugar: true,
        },
      }),
      prisma.customNutritionPlan.findFirst({
        where: {
          profile: { userId: session.user.id },
        },
        select: {
          id: true,
          name: true,
          type: true,
          dailyCalories: true,
          dailyProtein: true,
          dailyCarbs: true,
          dailyFats: true,
          dailyFiber: true,
          dailySugar: true,
        },
      }),
    ]);

    if (!userProfile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    if (userProfile.personalizedFoodList) {
      return NextResponse.json({
        message: "Lista personalizată există deja",
        foodList: userProfile.personalizedFoodList,
      });
    }

    let currentNutritionPlan = null;
    if (userProfile.customNutritionPlanId && customPlan) {
      currentNutritionPlan = customPlan;
    } else if (userProfile.nutritionPlanId && nutritionPlan) {
      currentNutritionPlan = nutritionPlan;
    }

    const personalizedFoodList = await generatePersonalizedFoodList(
      userProfile,
      process.env.OPENAI_API_KEY,
      currentNutritionPlan
    );

    const savedFoodList = await prisma.personalizedFoodList.create({
      data: {
        profileId: userProfile.id,
        breakfastFoods: personalizedFoodList.breakfastFoods,
        lunchFoods: personalizedFoodList.lunchFoods,
        dinnerFoods: personalizedFoodList.dinnerFoods,
        snackFoods: personalizedFoodList.snackFoods,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Lista personalizată de alimente a fost generată cu succes",
      foodList: savedFoodList,
    });
  } catch (error) {
    console.error("Eroare la generarea listei personalizate:", error);
    return NextResponse.json(
      {
        error: "Eroare la generarea listei personalizate",
        details: error.message,
      },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userProfile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      select: {
        personalizedFoodList: true,
      },
    });

    if (!userProfile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    if (!userProfile.personalizedFoodList) {
      return NextResponse.json({
        message: "Nu există listă personalizată generată",
        foodList: null,
      });
    }

    return NextResponse.json({
      success: true,
      foodList: userProfile.personalizedFoodList,
    });
  } catch (error) {
    console.error("Eroare la obținerea listei personalizate:", error);
    return NextResponse.json(
      {
        error: "Eroare la obținerea listei personalizate",
        details: error.message,
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userProfile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
      select: {
        id: true,
      },
    });

    if (!userProfile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    await prisma.personalizedFoodList.deleteMany({
      where: { profileId: userProfile.id },
    });

    return NextResponse.json({
      success: true,
      message: "Lista personalizată a fost ștearsă cu succes",
    });
  } catch (error) {
    console.error("Eroare la ștergerea listei personalizate:", error);
    return NextResponse.json(
      {
        error: "Eroare la ștergerea listei personalizate",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
