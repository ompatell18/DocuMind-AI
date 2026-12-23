import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const context = body.context;

    if (!context) {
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
6. Include important definitions, concepts, examples, and conclusions when they are present.
7. Do not repeat the same information.
8. If the document contains multiple chapters or major sections, organize the summary by those sections.
9. Keep the language clear and easy to understand.

Use this structure when the information is available:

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

    const ollamaResponse = await fetch(
      "http://localhost:11434/api/generate",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama3.2:3b",
          prompt,
          stream: false,
          options: {
            temperature: 0.3,
            num_ctx: 8192,
          },
        }),
      }
    );

    if (!ollamaResponse.ok) {
      throw new Error("Could not connect to Ollama.");
    }

    const data = await ollamaResponse.json();

    return NextResponse.json({
      summary: data.response,
    });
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