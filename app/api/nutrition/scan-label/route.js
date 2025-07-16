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

function extractTextWithPositions(result) {
  const textAnnotations = result.textAnnotations || [];
  if (textAnnotations.length === 0) {
    return { fullText: "", positionedText: [] };
  }

  const fullText = textAnnotations[0]?.description || "";

  // Extract individual words/phrases with their positions
  const positionedText = textAnnotations.slice(1).map((annotation) => ({
    text: annotation.description,
    x: annotation.boundingPoly?.vertices?.[0]?.x || 0,
    y: annotation.boundingPoly?.vertices?.[0]?.y || 0,
  }));

  // Sort by reading order (top to bottom, left to right)
  positionedText.sort((a, b) => {
    const yDiff = a.y - b.y;
    if (Math.abs(yDiff) < 25) return a.x - b.x; // Same row
    return yDiff;
  });

  return { fullText, positionedText };
}

function organizeTextByLines(positionedText) {
  // Group text elements that are on approximately the same Y level
  const lines = [];
  const yThreshold = 20;

  positionedText.forEach((item) => {
    const existingLine = lines.find(
      (line) => Math.abs(line.avgY - item.y) < yThreshold
    );

    if (existingLine) {
      existingLine.items.push(item);
      existingLine.avgY = (existingLine.avgY + item.y) / 2;
    } else {
      lines.push({
        avgY: item.y,
        items: [item],
      });
    }
  });

  // Sort each line by X position and create line text
  const organizedLines = lines
    .sort((a, b) => a.avgY - b.avgY)
    .map((line, index) => {
      const sortedItems = line.items.sort((a, b) => a.x - b.x);
      const lineText = sortedItems.map((item) => item.text).join(" ");
      return {
        lineNumber: index + 1,
        text: lineText,
        items: sortedItems,
      };
    });

  return organizedLines;
}

function extractNumericValues(text) {
  // Extract all numeric values with their units
  const numericPattern = /(\d+[.,]?\d*)\s*(g|kcal|kj|mg|ml|%|)\b/gi;
  const matches = [];
  let match;

  while ((match = numericPattern.exec(text)) !== null) {
    const value = parseFloat(match[1].replace(",", "."));
    const unit = match[2].toLowerCase();

    if (!isNaN(value) && value >= 0) {
      matches.push({
        value,
        unit,
        originalText: match[0],
        fullMatch: match[0],
      });
    }
  }

  return matches;
}

function normalizeNutritionValues(raw) {
  const extractNumber = (value) => {
    if (!value) return 0;
    const match = value.toString().match(/[\d.,]+/);
    return match ? parseFloat(match[0].replace(",", ".")) : 0;
  };

  return {
    calories: extractNumber(raw.calories),
    protein: extractNumber(raw.protein),
    carbs: extractNumber(raw.carbs),
    fats: extractNumber(raw.fats),
    fiber: extractNumber(raw.fiber),
    sugar: extractNumber(raw.sugar),
    servingSize: raw.servingSize,
    measurementUnit: raw.measurementUnit,
  };
}

export async function POST(request) {
  try {
    const formData = await request.formData();
    const imageFile = formData.get("image");

    if (!imageFile) {
      return NextResponse.json({ error: "No image provided" }, { status: 400 });
    }

    const imageBuffer = await imageFile.arrayBuffer();
    const [result] = await visionClient.textDetection({
      image: { content: Buffer.from(imageBuffer) },
    });

    const { fullText, positionedText } = extractTextWithPositions(result);
    const organizedLines = organizeTextByLines(positionedText);
    const allNumericValues = extractNumericValues(fullText);

    console.log("=== FULL TEXT ===");
    console.log(fullText);
    console.log("\n=== ORGANIZED LINES ===");
    organizedLines.forEach((line) => {
      console.log(`Line ${line.lineNumber}: ${line.text}`);
    });
    console.log("\n=== ALL NUMERIC VALUES ===");
    console.log(allNumericValues);
    console.log("========================");

    const prompt = `
You are an expert at extracting nutrition information from food labels. I'll provide you with:

1. FULL TEXT from the label
2. TEXT ORGANIZED BY LINES 
3. ALL NUMERIC VALUES found

Your task: Extract nutrition values per 100g/100ml and return as JSON.

=== FULL TEXT ===
${fullText}

=== ORGANIZED LINES ===
${organizedLines
  .map((line) => `Line ${line.lineNumber}: ${line.text}`)
  .join("\n")}

=== ALL NUMERIC VALUES ===
${allNumericValues
  .map(
    (val, i) =>
      `${i + 1}. ${val.value}${val.unit} (from: "${val.originalText}")`
  )
  .join("\n")}

Return this exact JSON format:
{
  "servingSize": 100,
  "measurementUnit": either g or ml 
  "calories": number,
  "fats": number,
  "carbs": number,
  "sugar": number,
  "fiber": number,
  "protein": number
}

### ANALYSIS STRATEGY:
1. **Identify nutrition keywords** in any language (energy, fat, carbs, sugar, protein, fiber, etc.)
2. **Match values to keywords** by:
   - Proximity in text
   - Same line or nearby lines
   - Logical value ranges
3. **Extract values per 100g/100ml** (ignore serving sizes, daily values, percentages)
4. **Handle multi-language labels** (English, Romanian, German, French, etc.)
5. **Distinguish between main nutrients and sub-nutrients** (e.g., "of which sugars" vs "carbohydrates")

### VALIDATION:
- Calories: 0-900 kcal (convert kJ to kcal if needed: divide by 4.184)
- Fats, carbs, protein: 0-100g per 100g
- Sugar should be ≤ carbs
- Fiber: 0-50g per 100g
- All values should be reasonable for food products

### CRITICAL RULES:
- Look for keywords like: energy, calories, fat, carbohydrates, sugar, protein, fiber in ANY language
- Values should be for 100g/100ml portions (usually the first column of values)
- "Of which" values are sub-categories (e.g., "of which sugars" is part of carbs)
- If you see multiple similar values, pick the one that makes most sense for 100g

Return only the JSON object with numeric values.
`;

    const aiResponse = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.1,
      max_tokens: 500,
      response_format: { type: "json_object" },
    });

    const rawResponse = aiResponse.choices[0].message.content;
    console.log("=== AI RESPONSE ===");
    console.log(rawResponse);
    console.log("==================");

    let nutritionValues;
    try {
      const parsedJson = JSON.parse(rawResponse);
      nutritionValues = normalizeNutritionValues(parsedJson);
    } catch (error) {
      console.error("Error parsing AI Response: ", error);
      return NextResponse.json(
        {
          error: "Invalid JSON response",
          rawResponse,
          debug: {
            fullText,
            organizedLines: organizedLines.map((l) => l.text),
            numericValues: allNumericValues,
          },
        },
        { status: 500 }
      );
    }

    const requiredFields = ["calories", "fats", "carbs", "protein"];
    const hasAllRequired = requiredFields.every(
      (field) => nutritionValues[field] !== null && nutritionValues[field] >= 0
    );

    if (!hasAllRequired) {
      return NextResponse.json(
        {
          error: "Missing required nutrition values",
          nutritionValues,
          debug: {
            fullText,
            organizedLines: organizedLines.map((l) => l.text),
            numericValues: allNumericValues,
          },
        },
        { status: 400 }
      );
    }

    if (
      nutritionValues.calories > 900 ||
      nutritionValues.fats > 100 ||
      nutritionValues.carbs > 100 ||
      nutritionValues.protein > 100 ||
      nutritionValues.sugar > nutritionValues.carbs + 5
    ) {
      // Small tolerance for rounding
      return NextResponse.json(
        {
          error: "Values seem unrealistic",
          nutritionValues,
          debug: {
            fullText,
            organizedLines: organizedLines.map((l) => l.text),
            numericValues: allNumericValues,
          },
        },
        { status: 400 }
      );
    }

    return NextResponse.json({ nutritionValues });
  } catch (error) {
    console.error("Processing failed:", error);
    return NextResponse.json(
      { error: "Failed to process image" },
      { status: 500 }
    );
  }
}
