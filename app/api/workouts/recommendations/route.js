import { NextResponse } from "next/server";
import { auth } from "@/app/auth";

export async function POST(request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { Type, BodyPart, Equipment, Level, Force, Mechanic } = body;

    const requiredFields = [
      "Type",
      "BodyPart",
      "Equipment",
      "Level",
      "Force",
      "Mechanic",
    ];
    for (const field of requiredFields) {
      if (!body[field]) {
        return NextResponse.json(
          { error: `Field ${field} is required` },
          { status: 400 }
        );
      }
    }

    const mlApiUrl = process.env.ML_API_URL;

    let recommendations = [];

    try {
      const mlResponse = await fetch(`${mlApiUrl}/api/recommend`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Type,
          BodyPart,
          Equipment,
          Level,
          Force,
          Mechanic,
        }),
      });

      if (!mlResponse.ok) {
        throw new Error(`ML API responded with status: ${mlResponse.status}`);
      }

      const mlData = await mlResponse.json();
      console.log(mlData);

      if (mlData.success && mlData.recommendations) {
        recommendations = mlData.recommendations;
      } else {
        throw new Error("Invalid ML API response format");
      }
    } catch (mlError) {
      console.error("ML API Error:", mlError);
    }

    return NextResponse.json({
      success: true,
      recommendations,
      input: body,
      source: "ml_model",
    });
  } catch (error) {
    console.error("Error fetching recommendations:", error);
    return NextResponse.json(
      { error: "Failed to fetch recommendations" },
      { status: 500 }
    );
  }
}
