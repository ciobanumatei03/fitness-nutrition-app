import { NextResponse } from "next/server";
import { auth } from "@/app/auth";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request) {
  try {
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { analyticsData, goals, userProfile, periodLabel } =
      await request.json();

    const nutritionSummary = {
      // User Profile Information
      userProfile: {
        name: userProfile.name || "User",
        sex: userProfile.sex,
        age: userProfile.age,
        country: userProfile.country,
        height: userProfile.height,
        weight: userProfile.weight,
        goalWeight: userProfile.goalWeight,
        activityLevel: userProfile.activityLevel,
        goals: userProfile.goals || [],
        preferences: userProfile.preferences,
        medicalConditions: userProfile.medicalConditions || [],
        dailyWaterGoal: userProfile.dailyWaterGoal,
      },

      // Period Information
      period: {
        label: periodLabel,
        startDate: analyticsData.periodInfo.startDate,
        endDate: analyticsData.periodInfo.endDate,
        totalDays: analyticsData.periodInfo.totalDays,
        activeDays: analyticsData.activeDays,
        participationRate: analyticsData.participationRate,
      },

      // Nutrition Goals
      goals: {
        calories: goals.dailyCalories,
        protein: goals.dailyProtein,
        carbs: goals.dailyCarbs,
        fats: goals.dailyFats,
        fiber: goals.dailyFiber,
        sugar: goals.dailySugar,
      },

      // Raw Daily Data (let AI calculate averages and patterns)
      dailyData: analyticsData.dailyData,

      // Raw Hydration Data
      hydrationData: analyticsData.hydrationData,
    };

    const prompt = `
You are a professional nutritionist and health coach with expertise in personalized nutrition analysis. Analyze the following nutrition data for ${
      nutritionSummary.userProfile.name
    } and provide a comprehensive, actionable report.

## USER PROFILE & CONTEXT
- **Name**: ${nutritionSummary.userProfile.name}
- **Age**: ${nutritionSummary.userProfile.age} years old
- **Sex**: ${nutritionSummary.userProfile.sex}
- **Country**: ${nutritionSummary.userProfile.country}
- **Height**: ${nutritionSummary.userProfile.height}cm
- **Current Weight**: ${nutritionSummary.userProfile.weight}kg
- **Goal Weight**: ${nutritionSummary.userProfile.goalWeight}kg
- **Activity Level**: ${nutritionSummary.userProfile.activityLevel}
- **Health Goals**: ${
      nutritionSummary.userProfile.goals.join(", ") ||
      "General health and wellness"
    }
- **Medical Conditions**: ${
      nutritionSummary.userProfile.medicalConditions.join(", ") ||
      "None reported"
    }
- **Dietary Preferences**: ${JSON.stringify(
      nutritionSummary.userProfile.preferences
    )}
- **Daily Water Goal**: ${nutritionSummary.userProfile.dailyWaterGoal}ml

## ANALYSIS PERIOD
- **Period**: ${nutritionSummary.period.label}
- **Date Range**: ${nutritionSummary.period.startDate} to ${
      nutritionSummary.period.endDate
    }
- **Total Days**: ${analyticsData.periodInfo.totalDays}
- **Active Days**: ${analyticsData.activeDays} (${
      analyticsData.participationRate
    }% participation)

## NUTRITION TARGETS
- **Calories**: ${nutritionSummary.goals.calories} kcal/day
- **Protein**: ${nutritionSummary.goals.protein}g/day
- **Carbs**: ${nutritionSummary.goals.carbs}g/day
- **Fats**: ${nutritionSummary.goals.fats}g/day
- **Fiber**: ${nutritionSummary.goals.fiber}g/day
- **Sugar**: ${nutritionSummary.goals.sugar}g/day

## RAW DAILY DATA
${nutritionSummary.dailyData
  .map(
    (day) =>
      `**${day.date}**: ${day.calories} kcal, ${day.protein}g protein, ${day.carbs}g carbs, ${day.fats}g fats, ${day.fiber}g fiber, ${day.sugar}g sugar, ${day.mealsLogged} meals logged`
  )
  .join("\n")}

## RAW HYDRATION DATA
${Object.entries(nutritionSummary.hydrationData)
  .map(([date, amount]) => `**${date}**: ${amount}ml`)
  .join("\n")}

---

Please analyze this raw data and provide a comprehensive nutrition report that includes:

## 1. **EXECUTIVE SUMMARY** (3-4 sentences)
- Calculate and analyze their average daily intake vs goals
- Overall assessment of their nutrition journey
- Key achievements and areas of concern

## 2. **NUTRITIONAL ANALYSIS**
- **Calorie Analysis**: Calculate average calories and compare to goal
- **Macronutrient Balance**: Analyze protein, carbs, and fats distribution
- **Micronutrient Assessment**: Evaluate fiber and sugar intake
- **Hydration Analysis**: Calculate average water intake vs goal
- **Meal Frequency**: Analyze their meal logging patterns

## 3. **PATTERN ANALYSIS**
- **Consistency**: Identify patterns in their daily intake
- **Trends**: Analyze if they're improving over time
- **Variability**: Assess day-to-day consistency
- **Meal Patterns**: Identify which meals they log most/least

## 4. **STRENGTHS & POSITIVE HABITS**
- **What They're Doing Well**: Specific positive patterns you identify
- **Healthy Behaviors**: Habits they should continue
- **Progress Indicators**: Signs of improvement

## 5. **AREAS FOR IMPROVEMENT**
- **Nutritional Gaps**: Specific deficiencies or excesses you identify
- **Behavioral Patterns**: Habits that could be optimized
- **Goal Alignment**: How well their intake aligns with their goals

## 6. **PERSONALIZED RECOMMENDATIONS**
- **Immediate Actions** (3-4 specific, actionable steps)
- **Food Suggestions** (based on their patterns and goals)
- **Meal Planning** (strategies to improve consistency)
- **Hydration Strategy** (if needed)

## 7. **PROGRESS TRACKING & NEXT STEPS**
- **Short-term Goals** (next 2-4 weeks)
- **Medium-term Milestones** (next 2-3 months)
- **Motivational Message** (encouraging words based on their progress)

## 8. **SPECIAL CONSIDERATIONS**
- **Medical Conditions**: How their conditions affect recommendations
- **Dietary Preferences**: Respecting their food preferences
- **Lifestyle Factors**: How their activity level impacts nutrition needs

**IMPORTANT**: Calculate all averages, percentages, and patterns yourself from the raw data. Don't rely on pre-calculated values. Provide specific numbers and insights based on your analysis of the daily data.

Keep the tone encouraging, professional, and highly personalized. Use specific numbers from your calculations. Make all recommendations practical and achievable. Format with clear headers and bullet points.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content:
            "You are a professional nutritionist providing personalized nutrition analysis and recommendations. Be encouraging, specific, and actionable in your advice.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 2500,
      temperature: 0.8,
    });

    const report = completion.choices[0].message.content;

    return NextResponse.json({
      report,
      generatedAt: new Date().toISOString(),
      dataAnalyzed: {
        days: analyticsData.periodInfo.totalDays,
        activeDays: analyticsData.activeDays,
      },
    });
  } catch (error) {
    console.error("Error generating AI report:", error);

    const fallbackReport = `
# Nutrition Analysis Report

## Overall Assessment
Based on your recent nutrition data, you're making progress on your health journey! Your consistency in logging meals shows dedication to tracking your nutrition.

## Key Insights
- **Meal Consistency**: You've been logging meals regularly, which is excellent for building healthy habits
- **Nutrition Balance**: Continue focusing on meeting your daily macro and micronutrient goals
- **Hydration**: Remember to stay hydrated throughout the day

## Recommendations
1. **Consistency**: Keep up the great work with meal logging
2. **Balance**: Aim to include a variety of foods from all food groups
3. **Hydration**: Try to drink water regularly throughout the day
4. **Planning**: Consider meal planning to help meet your nutrition goals

## Next Steps
Continue tracking your nutrition and stay consistent with your healthy eating patterns. Small, sustainable changes lead to long-term success!


    `;

    return NextResponse.json({
      report: fallbackReport,
      generatedAt: new Date().toISOString(),
      fallback: true,
    });
  }
}
