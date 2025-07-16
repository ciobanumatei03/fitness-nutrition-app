import { NextResponse } from "next/server";
import { auth } from "@/app/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { workoutData } = await request.json();
    const { userProfile, ...workoutInfo } = workoutData;

    if (!userProfile) {
      return NextResponse.json(
        { error: "User profile is required" },
        { status: 400 }
      );
    }

    const caloriesBurned = await calculateCaloriesWithAI(
      workoutInfo,
      userProfile
    );

    return NextResponse.json({ caloriesBurned });
  } catch (error) {
    console.error("Error calculating calories:", error);
    return NextResponse.json(
      { error: "Failed to calculate calories" },
      { status: 500 }
    );
  }
}

async function calculateCaloriesWithAI(workoutData, userProfile) {
  try {
    const prompt = `
Calculate the total calories burned during this workout session.

User Profile:
- Age: ${userProfile.age} years
- Sex: ${userProfile.sex}
- Weight: ${userProfile.weight} kg
- Height: ${userProfile.height} cm
- Activity Level: ${userProfile.activityLevel}

Workout Data:
- Workout Name: ${workoutData.workoutName}
- Total Duration: ${workoutData.duration} minutes
- Total Rest Time: ${workoutData.totalRestTime} minutes
- Active Time: ${workoutData.duration - workoutData.totalRestTime} minutes

Exercises Performed:
${workoutData.exercises
  .map((ex) => {
    const setsInfo = ex.sets
      .map(
        (set, index) => `Set ${index + 1}: ${set.reps} reps @ ${set.weight}kg`
      )
      .join(", ");
    return `- ${ex.name}: ${setsInfo}`;
  })
  .join("\n")}

Please calculate the total calories burned based on:
1. User's BMR (Basal Metabolic Rate)
2. Exercise intensity and duration
3. Weight used in exercises
4. Rest periods (lower calorie burn)
5. User's activity level

Return only the number of calories burned as a whole number.
`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content:
              "You are a fitness expert. Calculate calories burned based on the provided workout data and user profile. Return only the number as a response.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        max_tokens: 50,
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      throw new Error("OpenAI API request failed");
    }

    const data = await response.json();
    const caloriesText = data.choices[0].message.content.trim();

    const calories = parseInt(caloriesText.replace(/[^\d]/g, ""));

    return calories || 0;
  } catch (error) {
    console.error("Error calling OpenAI:", error);
    return calculateFallbackCalories(workoutData, userProfile);
  }
}

function calculateFallbackCalories(workoutData, userProfile) {
  const activeTime = workoutData.duration - workoutData.totalRestTime;

  const metValue = 6.0;

  const caloriesPerHour = metValue * userProfile.weight;
  const caloriesBurned = Math.round((caloriesPerHour * activeTime) / 60);

  return Math.max(caloriesBurned, 50);
}
