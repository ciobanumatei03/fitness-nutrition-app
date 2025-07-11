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

    const { analyticsData, goals, userProfile } = await request.json();

    const nutritionSummary = {
      averageIntake: {
        calories: Math.round(analyticsData.averages.calories),
        protein: Math.round(analyticsData.averages.protein),
        carbs: Math.round(analyticsData.averages.carbs),
        fats: Math.round(analyticsData.averages.fats),
        fiber: Math.round(analyticsData.averages.fiber),
        sugar: Math.round(analyticsData.averages.sugar),
        hydration: Math.round(analyticsData.averages.hydration),
      },
      goals: {
        calories: goals.dailyCalories,
        protein: goals.dailyProtein,
        carbs: goals.dailyCarbs,
        fats: goals.dailyFats,
        fiber: goals.dailyFiber,
        sugar: goals.dailySugar,
      },
      consistency: {
        score: analyticsData.consistencyScore,
        totalDays: analyticsData.totalDays,
        averageMealsPerDay:
          Math.round(analyticsData.averages.mealsLogged * 10) / 10,
      },
      topFoods: analyticsData.topFoods.slice(0, 5),
      userProfile: {
        name: userProfile.name || "User",
        goals: userProfile.goals || [],
        activityLevel: userProfile.activityLevel,
      },
    };

    const achievements = {
      calories: Math.round(
        (nutritionSummary.averageIntake.calories /
          nutritionSummary.goals.calories) *
          100
      ),
      protein: Math.round(
        (nutritionSummary.averageIntake.protein /
          nutritionSummary.goals.protein) *
          100
      ),
      carbs: Math.round(
        (nutritionSummary.averageIntake.carbs / nutritionSummary.goals.carbs) *
          100
      ),
      fats: Math.round(
        (nutritionSummary.averageIntake.fats / nutritionSummary.goals.fats) *
          100
      ),
      fiber: Math.round(
        (nutritionSummary.averageIntake.fiber / nutritionSummary.goals.fiber) *
          100
      ),
    };

    const prompt = `
You are a professional nutritionist and health coach. Analyze the following nutrition data for ${
      nutritionSummary.userProfile.name
    } and provide a comprehensive, personalized report.

USER PROFILE:
- Goals: ${nutritionSummary.userProfile.goals.join(", ") || "General health"}
- Activity Level: ${nutritionSummary.userProfile.activityLevel}

NUTRITION DATA (Last ${nutritionSummary.consistency.totalDays} days):

AVERAGE DAILY INTAKE:
- Calories: ${nutritionSummary.averageIntake.calories} kcal (Goal: ${
      nutritionSummary.goals.calories
    } kcal) - ${achievements.calories}% of goal
- Protein: ${nutritionSummary.averageIntake.protein}g (Goal: ${
      nutritionSummary.goals.protein
    }g) - ${achievements.protein}% of goal
- Carbs: ${nutritionSummary.averageIntake.carbs}g (Goal: ${
      nutritionSummary.goals.carbs
    }g) - ${achievements.carbs}% of goal
- Fats: ${nutritionSummary.averageIntake.fats}g (Goal: ${
      nutritionSummary.goals.fats
    }g) - ${achievements.fats}% of goal
- Fiber: ${nutritionSummary.averageIntake.fiber}g (Goal: ${
      nutritionSummary.goals.fiber
    }g) - ${achievements.fiber}% of goal
- Sugar: ${nutritionSummary.averageIntake.sugar}g (Goal: ${
      nutritionSummary.goals.sugar
    }g)
- Hydration: ${nutritionSummary.averageIntake.hydration}ml

CONSISTENCY METRICS:
- Meal logging consistency: ${nutritionSummary.consistency.score}%
- Average meals logged per day: ${
      nutritionSummary.consistency.averageMealsPerDay
    }

TOP FOODS CONSUMED:
${nutritionSummary.topFoods
  .map((food, index) => `${index + 1}. ${food.name} (${food.count} times)`)
  .join("\n")}

Please provide a comprehensive report that includes:

1. **OVERALL ASSESSMENT** (2-3 sentences)
   - Brief summary of their nutrition journey and overall progress

2. **GOAL ACHIEVEMENT ANALYSIS**
   - Which goals they're meeting well and which need attention
   - Specific percentage achievements and what they mean

3. **STRENGTHS & POSITIVE PATTERNS**
   - What they're doing well
   - Healthy habits to continue

4. **AREAS FOR IMPROVEMENT**
   - Specific nutritional gaps or concerns
   - Behavioral patterns that could be optimized

5. **PERSONALIZED RECOMMENDATIONS**
   - 3-4 specific, actionable recommendations
   - Food suggestions based on their current eating patterns
   - Hydration and meal timing advice if relevant

6. **MOTIVATIONAL MESSAGE**
   - Encouraging words based on their progress
   - Next steps to maintain momentum

Keep the tone encouraging, professional, and personalized. Use specific numbers from their data. Make recommendations practical and achievable. Format the response in clear sections with headers. Dont add other comments besides this sections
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
      max_tokens: 1500,
      temperature: 0.8,
    });

    const report = completion.choices[0].message.content;

    return NextResponse.json({
      report,
      generatedAt: new Date().toISOString(),
      dataAnalyzed: {
        days: nutritionSummary.consistency.totalDays,
        consistencyScore: nutritionSummary.consistency.score,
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
