import { NextResponse } from "next/server";
import { ImageAnnotatorClient } from "@google-cloud/vision";
import OpenAI from "openai";

const visionClient = new ImageAnnotatorClient({
  credentials: {
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  },
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

function normalizeNutritionValues(raw) {
  const extractNumber = (value) => {
    if (!value) return null;
    const match = value.toString().match(/[\d.,]+/);
    return match ? parseFloat(match[0].replace(",", ".")) : null;
  };

  return {
    calories: extractNumber(raw.calories),
    protein: extractNumber(raw.protein),
    carbs: extractNumber(raw.carbs),
    fats: extractNumber(raw.fats),
    fiber: extractNumber(raw.fiber),
    sugar: extractNumber(raw.sugar),
    servingSize: extractNumber(raw.servingSize),
    measurementUnit:
      raw.measurementUnit?.toLowerCase().replace(/[^a-z]/g, "") || "g",
  };
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    console.log("form data: ", formData);
    const imageFile = formData.get("image");

    if (!imageFile) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const imageBuffer = await imageFile.arrayBuffer();

    const [result] = await visionClient.documentTextDetection({
      image: { content: Buffer.from(imageBuffer) },
    });

    const blocks = result.fullTextAnnotation?.pages?.[0]?.blocks || [];

    const lines = [];

    for (const block of blocks) {
      for (const paragraph of block.paragraphs) {
        let line = "";
        for (const word of paragraph.words) {
          const wordText = word.symbols.map((s) => s.text).join("");
          line += wordText + " ";
        }
        if (line.trim()) {
          lines.push({
            text: line.trim(),
            y: paragraph.boundingBox.vertices[0]?.y || 0,
          });
        }
      }
    }

    lines.sort((a, b) => a.y - b.y);

    const structuredText = lines
      .map((l, i) => `line ${i + 1}: ${l.text}`)
      .join("\n");

    console.log("structured text: ", structuredText);

    const prompt = `
   You are given OCR-extracted text from a food label. Your task is to extract nutrition information and return a valid JSON object with the following fields:

- servingSize (numeric, e.g., 100)
- measurementUnit (e.g., g, ml)
- calories (in kcal)
- fats (g)
- carbs (g)
- sugar (g) — must be the value from “of which sugars” or similar
- fiber (g)
- protein (g)

### Important rules:
- Never confuse **sugar** with **salt** ("sare", "sool") or **saturated fat**.
- If values appear **on separate lines** from their labels, **use position to associate them**.
- The order of values likely matches the order of labels above them.
- Look out for **multi-language rows** (e.g., Romanian, Hungarian, Latvian).
- If two values like '6.9' and '1.09' follow “fats” and “saturated fat”, **assign the first to fats**, ignore saturated.
- When value ends in g, ml , kcal, extract only the number.
- If value is <0.014 or similar, treat it as 0.01.
- If you see 2 decimals on the values, use only the first one because vision api sometimes sees g as 9

### Return ONLY this valid JSON object:
{
  "servingSize": ...,
  "measurementUnit": "...",
  "calories": ...,
  "fats": ...,
  "carbs": ...,
  "sugar": ...,
  "fiber": ...,
  "protein": ...
}

OCR text:
"""
${structuredText}
"""

    `;

    const aiResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      max_tokens: 300,
    });

    let responseText = aiResponse.choices[0].message.content;
    responseText = responseText
      .replace(/[\s\S]*?({[\s\S]*})[\s\S]*?/, "$1")
      .trim();

    console.log("ai response: ", responseText);

    let nutritionValues;
    console.log("nutrition values: ", nutritionValues);

    try {
      nutritionValues = normalizeNutritionValues(JSON.parse(responseText));
    } catch (error) {
      console.error("Error parsing AI Response: ", error);
      return NextResponse.json(
        { error: "Invalid JSON response", rawResponse: responseText },
        { status: 500 }
      );
    }

    console.log("nutrition values: ", nutritionValues);
    return NextResponse.json({ nutritionValues });
  } catch (error) {
    console.error("Vision API error:", error);
    return NextResponse.json(
      { error: "Failed to process image" },
      { status: 500 }
    );
  }
}
