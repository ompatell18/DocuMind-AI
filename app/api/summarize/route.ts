
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

export async function POST(request: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured.");
    }

    const body = await request.json();
    const context = body.context;

    if (typeof context !== "string" || !context.trim()) {
      return NextResponse.json(
        { error: "Document text is required." },
        { status: 400 }
      );
    }

    const prompt = `
You are DocuMind AI, an educational document assistant.

Create a clear and useful summary of the provided document.

IMPORTANT RULES:

1. Use ONLY the information provided in the document.
2. Do not invent or add outside information.
3. Identify the main topics and important concepts.
4. Keep the summary detailed enough for a student to study from.
5. Organize the response using headings and bullet points.
6. Include important definitions, concepts, examples, and conclusions
   when present.
7. Do not repeat the same information.
8. If the document contains multiple chapters or sections,
   organize the summary by those sections.
9. Use clear and easy-to-understand language.

Use this structure when information is available:

## Overview
Briefly explain what the document is about.

## Main Topics
List and explain the major topics covered.

## Key Concepts
Explain the most important concepts.

## Important Points
List important facts, rules, methods, or ideas.

## Examples
Include important examples from the document when available.

## Conclusion
Give a short concluding summary based on the document.

DOCUMENT:
${context}

SUMMARY:
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.3,
        maxOutputTokens: 4096,
      },
    });

    const summary = response.text;

    if (!summary) {
      throw new Error("The AI model returned an empty summary.");
    }

    return NextResponse.json({ summary });
  } catch (error) {
    console.error("Summary generation error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate summary.",
      },
      { status: 500 }
    );
  }
}
