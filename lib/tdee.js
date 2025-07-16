import { calculateAge } from "@/utils/generate-nutrition-plan";

export function calculateBMR(weight, height, age, sex) {
  if (!weight || !height || !age || !sex) {
    return null;
  }

  let bmr;
  if (sex === "male") {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  }

  return Math.round(bmr);
}

export const ACTIVITY_MULTIPLIERS = {
  sedentary: {
    value: 1.2,
    label: "Sedentary",
    description: "Little or no exercise",
  },
  lightly_active: {
    value: 1.375,
    label: "Lightly Active",
    description: "Light exercise 1-3 days/week",
  },
  moderately_active: {
    value: 1.55,
    label: "Moderately Active",
    description: "Moderate exercise 3-5 days/week",
  },
  very_active: {
    value: 1.725,
    label: "Very Active",
    description: "Hard exercise 6-7 days/week",
  },
  extra_active: {
    value: 1.9,
    label: "Extra Active",
    description: "Very hard exercise, physical job, or training twice a day",
  },
};

export function detectActivityLevel(activityLevelText) {
  if (!activityLevelText) return "moderately_active";

  const text = activityLevelText.toLowerCase();

  if (text.includes("sedentary")) return "sedentary";
  if (text.includes("lightly")) return "lightly_active";
  if (text.includes("moderately")) return "moderately_active";
  if (text.includes("very")) return "very_active";
  if (text.includes("super") || text.includes("extra")) return "extra_active";

  return "moderately_active";
}

export function calculateTDEE(bmr, activityLevelText) {
  if (!bmr) return null;

  const activityKey = detectActivityLevel(activityLevelText);
  const multiplier = ACTIVITY_MULTIPLIERS[activityKey]?.value || 1.55;

  console.log(
    `🏃 Activity: "${activityLevelText}" → ${activityKey} → ${multiplier}x`
  );

  return Math.round(bmr * multiplier);
}

export function detectGoalTypes(goalsArray) {
  if (!goalsArray || !Array.isArray(goalsArray)) return [];

  const detectedGoals = [];

  goalsArray.forEach((goal) => {
    const goalText = goal.toLowerCase();

    if (
      goalText.includes("lose") ||
      goalText.includes("weight_loss") ||
      goalText.includes("fat_loss")
    ) {
      detectedGoals.push("weight_loss");
    }

    if (
      goalText.includes("build") ||
      goalText.includes("muscle") ||
      goalText.includes("muscle_gain")
    ) {
      detectedGoals.push("muscle_gain");
    }

    if (goalText.includes("strength")) {
      detectedGoals.push("strength");
    }

    if (goalText.includes("endurance")) {
      detectedGoals.push("endurance");
    }
  });

  return [...new Set(detectedGoals)];
}

export function adjustCaloriesForGoals(tdee, goalsArray) {
  const detectedGoals = detectGoalTypes(goalsArray);

  console.log(
    `🎯 Goals: ${JSON.stringify(goalsArray)} → detected: ${JSON.stringify(
      detectedGoals
    )}`
  );

  if (detectedGoals.includes("weight_loss")) {
    return Math.round(tdee * 0.8);
  } else if (detectedGoals.includes("muscle_gain")) {
    return Math.round(tdee * 1.15);
  }
  return tdee;
}

export function calculateMetabolicData(profile) {
  if (!profile) return null;

  const age = calculateAge(profile.dob);
  const bmr = calculateBMR(profile.weight, profile.height, age, profile.sex);
  const tdee = calculateTDEE(bmr, profile.activityLevel);

  return {
    age,
    bmr,
    tdee,
    activityLevel: profile.activityLevel,
    activityInfo:
      ACTIVITY_MULTIPLIERS[detectActivityLevel(profile.activityLevel)] || null,
  };
}

export function getCalorieRecommendations(tdee, goals) {
  if (!tdee) return null;

  const recommendations = {
    maintenance: tdee,
    cutting: Math.round(tdee * 0.8),
    bulking: Math.round(tdee * 1.15),
    recomp: tdee,
  };

  let suggested = "maintenance";
  if (goals && goals.length > 0) {
    const detectedGoals = detectGoalTypes(goals);
    if (detectedGoals.includes("weight_loss")) {
      suggested = "cutting";
    } else if (detectedGoals.includes("muscle_gain")) {
      suggested = "bulking";
    }
  }

  return {
    ...recommendations,
    suggested,
    suggestedCalories: recommendations[suggested],
  };
}
