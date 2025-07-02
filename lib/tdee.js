// TDEE Calculation Functions

/**
 * Calculate BMR (Basal Metabolic Rate) using Mifflin-St Jeor Equation
 * @param {number} weight - Weight in kg
 * @param {number} height - Height in cm
 * @param {number} age - Age in years
 * @param {string} sex - 'male' or 'female'
 * @returns {number} BMR in calories
 */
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

/**
 * Activity level multipliers for TDEE calculation
 */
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

/**
 * Calculate TDEE (Total Daily Energy Expenditure)
 * @param {number} bmr - Basal Metabolic Rate
 * @param {string} activityLevel - Activity level key
 * @returns {number} TDEE in calories
 */
export function calculateTDEE(bmr, activityLevel) {
  if (!bmr || !activityLevel || !ACTIVITY_MULTIPLIERS[activityLevel]) {
    return null;
  }

  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel].value);
}

/**
 * Calculate age from date of birth
 * @param {Date} dob - Date of birth
 * @returns {number} Age in years
 */
export function calculateAge(dob) {
  if (!dob) return null;

  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }

  return age;
}

/**
 * Calculate complete metabolic data for a user
 * @param {Object} profile - User profile data
 * @returns {Object} Complete metabolic data
 */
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
    activityInfo: ACTIVITY_MULTIPLIERS[profile.activityLevel] || null,
  };
}

/**
 * Get recommended calorie goals based on fitness goals
 * @param {number} tdee - Total Daily Energy Expenditure
 * @param {Array} goals - User fitness goals
 * @returns {Object} Calorie recommendations
 */
export function getCalorieRecommendations(tdee, goals) {
  if (!tdee) return null;

  const recommendations = {
    maintenance: tdee,
    cutting: Math.round(tdee * 0.8), // 20% deficit
    bulking: Math.round(tdee * 1.15), // 15% surplus
    recomp: tdee, // Body recomposition
  };

  // Suggest based on goals
  let suggested = "maintenance";
  if (goals && goals.length > 0) {
    if (goals.includes("weight_loss") || goals.includes("fat_loss")) {
      suggested = "cutting";
    } else if (goals.includes("muscle_gain") || goals.includes("weight_gain")) {
      suggested = "bulking";
    }
  }

  return {
    ...recommendations,
    suggested,
    suggestedCalories: recommendations[suggested],
  };
}
