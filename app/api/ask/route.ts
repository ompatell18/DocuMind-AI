
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

function findRelevantChunks(text: string, question: string) {
  const chunkSize = 2000;
  const overlap = 300;
  const chunks: string[] = [];

  for (let i = 0; i < text.length; i += chunkSize - overlap) {
    chunks.push(text.slice(i, i + chunkSize));
  }

  const normalizedQuestion = question
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const questionWords = normalizedQuestion
    .split(" ")
    .filter((word) => word.length > 2);

  const stopWords = new Set([
    "the", "and", "for", "are", "was", "were",
    "what", "why", "how", "can", "does", "this",
    "that", "with", "from", "about", "into",
    "which", "where", "when", "who", "give",
    "explain", "describe", "tell", "please",
  ]);

  const importantWords = questionWords.filter(
    (word) => !stopWords.has(word)
  );

  const scoredChunks = chunks.map((chunk, index) => {
    const lowerChunk = chunk.toLowerCase();
    let score = 0;

    if (
      normalizedQuestion.length > 10 &&
      lowerChunk.includes(normalizedQuestion)
    ) {
      score += 10;
    }

    for (const word of importantWords) {
      const matches = lowerChunk.split(word).length - 1;
      if (matches > 0) score += Math.min(matches, 3) * 2;
    }

    const matchedWords = importantWords.filter((word) =>
      lowerChunk.includes(word)
    );

    if (matchedWords.length >= 2) {
      score += matchedWords.length * 2;
    }

    for (let i = 0; i < importantWords.length - 1; i++) {
      if (
        lowerChunk.includes(
          `${importantWords[i]} ${importantWords[i + 1]}`
        )
      ) {
        score += 4;
      }
    }

    return { chunk, index, score };
  });

  scoredChunks.sort((a, b) => b.score - a.score);

  return scoredChunks
    .slice(0, 7)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.chunk)
    .join("\n\n");
}

export async function POST(request: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured.");
    }

    const body = await request.json();
    const question = body.question;
    const context = body.context;

    if (
      typeof question !== "string" ||
      !question.trim() ||
      typeof context !== "string" ||
      !context.trim()
    ) {
      return NextResponse.json(
        { error: "Question and document text are required." },
        { status: 400 }
      );
    }

    const relevantContext = findRelevantChunks(context, question);

    const prompt = `
You are DocuMind AI, an intelligent document-based AI assistant.

Answer the user's question using the provided document context.

You may be asked about objectives, methodology, workflows, flowcharts,
architecture, modules, algorithms, technologies, SDG goals, summaries,
definitions, comparisons, or technical concepts.

IMPORTANT RULES:

1. Use only information supported by the document.
2. Never invent facts or unsupported details.
3. If information is missing, say:
"I could not find enough information to answer this question from the provided document."
4. Give useful, detailed educational answers.
5. Start with the main answer, then explain supporting details.
6. Use headings, numbered lists, and bullets when useful.
7. Explain methodology step by step.
8. Explain workflows in their correct sequence.
9. For SDG questions, explain the goal, relevance, project contribution,
   and expected impact only when supported by the document.
10. For comparisons, use tables when appropriate.
11. Avoid unnecessary repetition.
12. Keep answers suitable for students and academic presentations.

DOCUMENT CONTEXT:
${relevantContext}

USER QUESTION:
${question}

ANSWER:
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.3,
        maxOutputTokens: 4096,
      },
    });

    const answer = response.text;

    if (!answer) {
      throw new Error("The AI model returned an empty answer.");
    }

    return NextResponse.json({ answer });
  } catch (error) {
    console.error("AI processing error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to generate answer.",
      },
      { status: 500 }
    );
  }
}
