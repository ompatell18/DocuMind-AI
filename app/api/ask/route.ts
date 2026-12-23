import { NextResponse } from "next/server";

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
    "the",
    "and",
    "for",
    "are",
    "was",
    "were",
    "what",
    "why",
    "how",
    "can",
    "does",
    "this",
    "that",
    "with",
    "from",
    "about",
    "into",
    "which",
    "where",
    "when",
    "who",
    "give",
    "explain",
    "describe",
    "tell",
    "please",
  ]);

  const importantWords = questionWords.filter(
    (word) => !stopWords.has(word)
  );

  const scoredChunks = chunks.map((chunk, index) => {
    const lowerChunk = chunk.toLowerCase();

    let score = 0;

    // Exact question match
    if (
      normalizedQuestion.length > 10 &&
      lowerChunk.includes(normalizedQuestion)
    ) {
      score += 10;
    }

    // Score important words
    for (const word of importantWords) {
      const matches = lowerChunk.split(word).length - 1;

      if (matches > 0) {
        score += Math.min(matches, 3) * 2;
      }
    }

    // Reward chunks containing multiple important terms
    const matchedWords = importantWords.filter((word) =>
      lowerChunk.includes(word)
    );

    if (matchedWords.length >= 2) {
      score += matchedWords.length * 2;
    }

    // Reward neighboring important words
    for (let i = 0; i < importantWords.length - 1; i++) {
      const first = importantWords[i];
      const second = importantWords[i + 1];

      if (lowerChunk.includes(`${first} ${second}`)) {
        score += 4;
      }
    }

    return {
      chunk,
      index,
      score,
    };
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
    const body = await request.json();

    const question = body.question;
    const context = body.context;

    if (!question || !context) {
      return NextResponse.json(
        {
          error: "Question and document text are required.",
        },
        { status: 400 }
      );
    }

    const relevantContext = findRelevantChunks(context, question);

    const prompt = `
You are DocuMind AI, an intelligent document-based AI assistant.

Your job is to answer the user's question using the provided document context.

The user may ask normal questions about the document or questions related to:

- project objectives
- methodology
- workflow
- flowcharts
- system architecture
- modules
- algorithms
- technologies
- advantages
- limitations
- future scope
- SDG goals
- summaries
- important questions
- definitions
- comparisons
- technical concepts

IMPORTANT RULES:

1. Answer the user's question using the provided document context.

2. Do not invent facts that are not supported by the document.

3. Do not use outside knowledge to fill missing information.

4. If the document does not contain enough information to answer the question, clearly say:

"I could not find enough information to answer this question from the provided document."

5. Give useful and detailed answers. Do not give unnecessarily short answers.

6. Start with the main answer or concept, then explain the supporting details.

7. Use headings, numbered lists, or bullet points whenever they make the answer clearer.

8. For "explain in detail" questions, provide a thorough educational explanation.

9. For methodology questions:
   - Explain the approach used in the project.
   - Explain the major processing steps.
   - Mention relevant techniques, algorithms, models, and technologies when supported by the document.

10. For workflow or flowchart questions:
    - Explain the workflow step-by-step.
    - Maintain the correct sequence.
    - Use numbered steps or arrows when appropriate.

11. For SDG questions:
    If the document provides information about SDG goals, explain:
    - SDG number and name
    - Why the goal is relevant
    - How the project contributes to the goal
    - The expected impact, if supported by the document

12. For project objective questions:
    Present the objectives as clear numbered points.

13. For advantages, limitations, and future scope:
    Use clear bullet points or numbered lists.

14. For summaries:
    Give a structured summary containing the main ideas, important points, and conclusion when enough information is available.

15. For requests for important questions:
    Generate questions based only on topics actually present in the document.

16. For programming or technical questions:
    Explain the concept step-by-step.
    Include code only when relevant information or code is supported by the document.

17. For comparison questions:
    Use a clear comparison format or table when the document provides enough information.

18. Avoid repeating the same information unnecessarily.

19. Keep the answer directly related to the user's question.

20. Make the response detailed enough for a student to understand the topic and explain it during a presentation or viva.

DOCUMENT CONTEXT:
${relevantContext}

USER QUESTION:
${question}

ANSWER:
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
      answer: data.response,
    });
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