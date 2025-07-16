"use server";

import prisma from "./prisma";

export async function getNutritionDiaryData(userId, date) {
  const selectedDate = date ? new Date(date) : new Date();
  const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0));
  const endOfDay = new Date(selectedDate.setHours(23, 59, 59, 999));

  const [profile, nutritionPlan, customPlan, workoutLogs] = await Promise.all([
    prisma.profile.findUnique({
      where: { userId },
      select: {
        nutritionPlanId: true,
        customNutritionPlanId: true,
        mealLogs: {
          where: {
            date: {
              gte: startOfDay,
              lt: endOfDay,
            },
          },
          select: {
            mealType: true,
            foodLogs: {
              select: {
                name: true,
                calories: true,
                protein: true,
                carbs: true,
                fats: true,
                fiber: true,
                sugar: true,
                quantity: true,
                unit: true,
              },
            },
          },
        },
      },
    }),
    prisma.nutritionPlan.findFirst({
      where: {
        profiles: {
          some: { userId },
        },
      },
      select: {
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
        profile: { userId },
      },
      select: {
        dailyCalories: true,
        dailyProtein: true,
        dailyCarbs: true,
        dailyFats: true,
        dailyFiber: true,
        dailySugar: true,
      },
    }),
    prisma.workoutLog.findMany({
      where: {
        profile: { userId },
        date: {
          gte: startOfDay,
          lt: endOfDay,
        },
      },
      select: {
        caloriesBurned: true,
      },
    }),
  ]);

  if (!profile) {
    throw new Error("Profile not found");
  }

  let activePlan = null;
  if (profile.customNutritionPlanId && customPlan) {
    activePlan = customPlan;
  } else if (profile.nutritionPlanId && nutritionPlan) {
    activePlan = nutritionPlan;
  }

  if (!activePlan) {
    throw new Error("No nutrition plan found");
  }

  const organizedFoods = {
    Breakfast: [],
    Lunch: [],
    Dinner: [],
    Snacks: [],
  };

  const total = {
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
  };

  profile.mealLogs.forEach((mealLog) => {
    if (organizedFoods[mealLog.mealType]) {
      organizedFoods[mealLog.mealType] = mealLog.foodLogs.map((foodLog) => ({
        name: foodLog.name,
        calories: foodLog.calories,
        protein: foodLog.protein,
        carbs: foodLog.carbs,
        fat: foodLog.fats,
        fiber: foodLog.fiber,
        sugar: foodLog.sugar,
        quantity: foodLog.quantity,
        unit: foodLog.unit,
      }));
    }

    mealLog.foodLogs.forEach((foodLog) => {
      total.calories += foodLog.calories;
      total.protein += foodLog.protein;
      total.carbs += foodLog.carbs;
      total.fat += foodLog.fats;
      total.fiber += foodLog.fiber;
      total.sugar += foodLog.sugar;
    });
  });

  const totalCaloriesBurned = workoutLogs.reduce((sum, log) => {
    return sum + (log.caloriesBurned || 0);
  }, 0);

  return {
    organizedFoods,
    total,
    caloriesBurned: Math.round(totalCaloriesBurned),
    dailyGoal: {
      calories: activePlan.dailyCalories,
      protein: activePlan.dailyProtein,
      carbs: activePlan.dailyCarbs,
      fat: activePlan.dailyFats,
      fiber: activePlan.dailyFiber,
      sugar: activePlan.dailySugar,
    },
    selectedDate,
  };
}

export async function getNutritionAnalyticsData(userId, startDate, endDate) {
  const [profile, nutritionPlan, customPlan, workoutLogs] = await Promise.all([
    prisma.profile.findUnique({
      where: { userId },
      select: {
        nutritionPlanId: true,
        customNutritionPlanId: true,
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
        dailyWaterGoal: true,

        mealLogs: {
          where: {
            date: {
              gte: startDate,
              lte: endDate,
            },
          },
          select: {
            date: true,
            mealType: true,
            foodLogs: {
              select: {
                name: true,
                calories: true,
                protein: true,
                carbs: true,
                fats: true,
                fiber: true,
                sugar: true,
              },
            },
          },
          orderBy: { date: "desc" },
        },
        hydrationLogs: {
          where: {
            date: {
              gte: startDate,
              lte: endDate,
            },
          },
          select: {
            date: true,
            amount: true,
          },
          orderBy: { date: "desc" },
        },
      },
    }),
    prisma.nutritionPlan.findFirst({
      where: {
        profiles: {
          some: { userId },
        },
      },
      select: {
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
        profile: { userId },
      },
      select: {
        dailyCalories: true,
        dailyProtein: true,
        dailyCarbs: true,
        dailyFats: true,
        dailyFiber: true,
        dailySugar: true,
      },
    }),
    prisma.workoutLog.findMany({
      where: {
        profile: { userId },
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      select: {
        date: true,
        caloriesBurned: true,
      },
      orderBy: { date: "desc" },
    }),
  ]);

  if (!profile) {
    throw new Error("Profile not found");
  }

  let activePlan = null;
  if (profile.customNutritionPlanId && customPlan) {
    activePlan = customPlan;
  } else if (profile.nutritionPlanId && nutritionPlan) {
    activePlan = nutritionPlan;
  }

  if (!activePlan) {
    throw new Error("No nutrition plan found");
  }

  const totalCaloriesBurned = workoutLogs.reduce((sum, log) => {
    return sum + (log.caloriesBurned || 0);
  }, 0);

  return {
    profile,
    activePlan,
    caloriesBurned: Math.round(totalCaloriesBurned),
  };
}

export async function getUserSettingsData(userId) {
  const userData = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      profile: {
        select: {
          id: true,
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
          dailyWaterGoal: true,
        },
      },
    },
  });

  if (!userData) {
    throw new Error("User not found");
  }

  return userData;
}

export async function getHomeDashboardData(userId) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);

  try {
    const profile = await prisma.profile.findUnique({
      where: { userId },
      select: {
        id: true,
        nutritionPlanId: true,
        customNutritionPlanId: true,
        mealLogs: {
          where: {
            date: {
              gte: today,
              lt: tomorrow,
            },
          },
          select: {
            foodLogs: {
              select: {
                calories: true,
                protein: true,
                carbs: true,
                fats: true,
                fiber: true,
                sugar: true,
              },
            },
          },
        },
        workoutLogs: {
          where: {
            date: {
              gte: today,
              lt: tomorrow,
            },
          },
          select: {
            caloriesBurned: true,
          },
        },

        nutritionPlan: {
          select: {
            dailyCalories: true,
            dailyProtein: true,
            dailyCarbs: true,
            dailyFats: true,
            dailyFiber: true,
            dailySugar: true,
          },
        },

        customNutritionPlan: {
          select: {
            dailyCalories: true,
            dailyProtein: true,
            dailyCarbs: true,
            dailyFats: true,
            dailyFiber: true,
            dailySugar: true,
          },
        },
      },
    });

    if (!profile) {
      throw new Error("Profile not found");
    }

    let activePlan = null;
    if (profile.customNutritionPlanId && profile.customNutritionPlan) {
      activePlan = profile.customNutritionPlan;
    } else if (profile.nutritionPlanId && profile.nutritionPlan) {
      activePlan = profile.nutritionPlan;
    }

    const total = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      sugar: 0,
    };

    profile.mealLogs.forEach((mealLog) => {
      mealLog.foodLogs.forEach((food) => {
        total.calories += food.calories || 0;
        total.protein += food.protein || 0;
        total.carbs += food.carbs || 0;
        total.fats += food.fats || 0;
        total.fiber += food.fiber || 0;
        total.sugar += food.sugar || 0;
      });
    });

    const totalCaloriesBurned = profile.workoutLogs.reduce((sum, log) => {
      return sum + (log.caloriesBurned || 0);
    }, 0);

    return {
      profile,
      calories: {
        consumed: Math.round(total.calories),
        burned: Math.round(totalCaloriesBurned),
        goal: activePlan?.dailyCalories,
      },
      macros: {
        protein: Math.round(total.protein),
        carbs: Math.round(total.carbs),
        fats: Math.round(total.fats),
        fiber: Math.round(total.fiber),
        sugar: Math.round(total.sugar),
        goal: {
          protein: activePlan?.dailyProtein,
          carbs: activePlan?.dailyCarbs,
          fats: activePlan?.dailyFats,
          fiber: activePlan?.dailyFiber,
          sugar: activePlan?.dailySugar,
        },
      },
    };
  } catch (error) {
    console.error("Error in getHomeDashboardData:", error);

    return {
      profile: null,
      calories: {
        consumed: 0,
        burned: 0,
        goal: 2000,
      },
      macros: {
        protein: 0,
        carbs: 0,
        fats: 0,
        fiber: 0,
        sugar: 0,
        goal: {
          protein: 150,
          carbs: 250,
          fats: 65,
          fiber: 25,
          sugar: 50,
        },
      },
    };
  }
}
