"use client";

import { useEffect, useRef, useState } from "react";

type ChatMessage = {
  question: string;
  answer: string;
};

export default function Home() {
  const [fileName, setFileName] = useState("");
  const [text, setText] = useState("");
  const [pages, setPages] = useState<number | null>(null);

  const [loading, setLoading] = useState(false);
  const [asking, setAsking] = useState(false);
  const [summarizing, setSummarizing] = useState(false);

  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [summary, setSummary] = useState("");
  const [showText, setShowText] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Automatically scroll to the latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [chatHistory, asking]);

  // =========================
  // PDF UPLOAD
  // =========================
  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setText("");
    setPages(null);
    setChatHistory([]);
    setSummary("");
    setQuestion("");
    setShowText(false);

    const isPDF =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPDF) {
      setError("Please select a PDF file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("PDF file must be smaller than 10 MB.");
      return;
    }

    setFileName(file.name);
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to process PDF.");
      }

      setText(data.text);
      setPages(data.pages);
    } catch (err) {
      setFileName("");
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while processing the PDF."
      );
    } finally {
      setLoading(false);
    }
  };

  // =========================
  // ASK QUESTION
  // =========================
  const handleAskQuestion = async () => {
    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }

    if (!text) {
      setError("Please upload a PDF first.");
      return;
    }

    setError("");
    setAsking(true);

    const currentQuestion = question.trim();

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: currentQuestion,
          context: text,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate answer.");
      }

      setChatHistory((previousHistory) => [
        ...previousHistory,
        {
          question: currentQuestion,
          answer: data.answer,
        },
      ]);

      setQuestion("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while asking the AI."
      );
    } finally {
      setAsking(false);
    }
  };

  // =========================
  // CLEAR CHAT
  // =========================
  const handleClearChat = () => {
    setChatHistory([]);
    setQuestion("");
    setError("");
  };

  // =========================
  // SUMMARIZE PDF
  // =========================
  const handleSummarize = async () => {
    if (!text) {
      setError("Please upload a PDF first.");
      return;
    }

    setError("");
    setSummary("");
    setSummarizing(true);

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          context: text,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to generate summary.");
      }

      setSummary(data.summary);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while generating the summary."
      );
    } finally {
      setSummarizing(false);
    }
  };

  // =========================
  // UI
  // =========================
  return (
    <main className="min-h-screen bg-zinc-100 px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto flex min-h-[90vh] max-w-5xl flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">

        {/* ================= HEADER ================= */}
        <header className="border-b border-zinc-200 px-5 py-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900 text-xl">
              📄
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 sm:text-2xl">
                DocuMind AI
              </h1>

              <p className="text-xs text-zinc-500 sm:text-sm">
                Offline AI-Powered PDF Assistant
              </p>
            </div>
          </div>
        </header>

        {/* ================= MAIN ================= */}
        <section className="flex flex-1 flex-col px-4 py-6 sm:px-8 sm:py-8">

          {/* ================= UPLOAD AREA ================= */}
          {!text && (
            <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center text-center">

              <div className="mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-zinc-100 text-4xl">
                📄
              </div>

              <h2 className="text-2xl font-semibold text-zinc-900 sm:text-3xl">
                Upload your PDF
              </h2>

              <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
                Upload a document and ask DocuMind AI questions about its
                contents.
              </p>

              <label className="mt-8 flex w-full cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 px-6 py-10 transition hover:border-zinc-500 hover:bg-zinc-100">

                <span className="rounded-xl bg-zinc-900 px-7 py-3 text-sm font-medium text-white transition hover:bg-zinc-700">
                  {loading ? "Processing PDF..." : "Choose PDF"}
                </span>

                <span className="mt-3 text-xs text-zinc-500">
                  PDF files only • Maximum size 10 MB
                </span>

                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={loading}
                />
              </label>

              {loading && (
                <div className="mt-6 flex items-center gap-2 text-sm text-zinc-500">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-900" />
                  Extracting text from your PDF...
                </div>
              )}
            </div>
          )}

          {/* ================= DOCUMENT + CHAT ================= */}
          {text && (
            <div className="mx-auto flex w-full max-w-4xl flex-col">

              {/* Document information */}
              <div className="mb-5 flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-xl">
                    📕
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-800">
                      {fileName}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      {pages !== null ? `${pages} pages` : "PDF document"} •
                      Ready to chat
                    </p>
                  </div>
                </div>

                <label className="cursor-pointer rounded-lg border border-zinc-300 bg-white px-4 py-2 text-center text-xs font-medium text-zinc-700 transition hover:bg-zinc-100">
                  Change PDF

                  <input
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={handleFileChange}
                    className="hidden"
                    disabled={loading || asking || summarizing}
                  />
                </label>
              </div>

              {/* Error */}
              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              {/* ================= CHAT HEADER ================= */}
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-zinc-900">
                    Document Chat
                  </h2>

                  <p className="text-xs text-zinc-500">
                    Ask questions based on your uploaded PDF
                  </p>
                </div>

                {chatHistory.length > 0 && (
                  <button
                    onClick={handleClearChat}
                    className="rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 transition hover:bg-red-50 hover:text-red-600"
                  >
                    🗑 Clear Chat
                  </button>
                )}
              </div>

              {/* ================= CHAT WINDOW ================= */}
              <div className="min-h-[420px] rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:p-6">

                {chatHistory.length === 0 && !asking && (
                  <div className="flex min-h-[380px] flex-col items-center justify-center text-center">

                    <div className="mb-4 text-4xl">
                      🤖
                    </div>

                    <h3 className="text-lg font-semibold text-zinc-800">
                      How can I help you?
                    </h3>

                    <p className="mt-2 max-w-md text-sm leading-6 text-zinc-500">
                      Ask anything about the uploaded document. For example,
                      you can ask for explanations, definitions, summaries,
                      or specific information.
                    </p>

                    <div className="mt-5 flex flex-wrap justify-center gap-2">
                      <span className="rounded-full bg-white px-3 py-2 text-xs text-zinc-500 shadow-sm">
                        💡 Explain a concept
                      </span>

                      <span className="rounded-full bg-white px-3 py-2 text-xs text-zinc-500 shadow-sm">
                        🔍 Find information
                      </span>

                      <span className="rounded-full bg-white px-3 py-2 text-xs text-zinc-500 shadow-sm">
                        📝 Give an example
                      </span>
                    </div>
                  </div>
                )}

                <div className="space-y-6">

                  {chatHistory.map((chat, index) => (
                    <div key={index} className="space-y-5">

                      {/* USER MESSAGE */}
                      <div className="flex justify-end">
                        <div className="max-w-[90%] sm:max-w-[75%]">

                          <div className="mb-1 flex justify-end">
                            <span className="text-[11px] font-medium text-zinc-400">
                              You
                            </span>
                          </div>

                          <div className="rounded-2xl rounded-br-md bg-zinc-900 px-4 py-3 text-sm leading-6 text-white">
                            {chat.question}
                          </div>

                        </div>
                      </div>

                      {/* AI MESSAGE */}
                      <div className="flex justify-start">
                        <div className="max-w-[95%] sm:max-w-[80%]">

                          <div className="mb-1 flex items-center gap-2">
                            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-900 text-xs">
                              🤖
                            </div>

                            <span className="text-[11px] font-semibold text-zinc-500">
                              DocuMind AI
                            </span>
                          </div>

                          <div className="rounded-2xl rounded-bl-md border border-zinc-200 bg-white px-4 py-4 shadow-sm">
                            <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-700">
                              {chat.answer}
                            </p>
                          </div>

                        </div>
                      </div>

                    </div>
                  ))}

                  {/* AI THINKING */}
                  {asking && (
                    <div className="flex justify-start">
                      <div>

                        <div className="mb-1 flex items-center gap-2">
                          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-900 text-xs">
                            🤖
                          </div>

                          <span className="text-[11px] font-semibold text-zinc-500">
                            DocuMind AI
                          </span>
                        </div>

                        <div className="rounded-2xl rounded-bl-md border border-zinc-200 bg-white px-5 py-4 shadow-sm">
                          <div className="flex items-center gap-1">
                            <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400" />
                            <span
                              className="h-2 w-2 animate-bounce rounded-full bg-zinc-400"
                              style={{ animationDelay: "150ms" }}
                            />
                            <span
                              className="h-2 w-2 animate-bounce rounded-full bg-zinc-400"
                              style={{ animationDelay: "300ms" }}
                            />
                          </div>
                        </div>

                      </div>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>
              </div>

              {/* ================= INPUT ================= */}
              <div className="mt-4">

                <div className="flex items-end gap-2 rounded-2xl border border-zinc-300 bg-white p-2 shadow-sm focus-within:border-zinc-500">

                  <textarea
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (
                        e.key === "Enter" &&
                        !e.shiftKey &&
                        !asking
                      ) {
                        e.preventDefault();
                        handleAskQuestion();
                      }
                    }}
                    placeholder="Ask something about your PDF..."
                    rows={1}
                    className="max-h-32 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-zinc-800 outline-none placeholder:text-zinc-400"
                    disabled={asking}
                  />

                  <button
                    onClick={handleAskQuestion}
                    disabled={asking || !question.trim()}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-lg text-white transition hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Send question"
                  >
                    {asking ? "…" : "➤"}
                  </button>

                </div>

                <p className="mt-2 text-center text-[11px] text-zinc-400">
                  Press Enter to send • Shift + Enter for a new line
                </p>

              </div>

              {/* ================= TOOLS ================= */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">

                <button
                  onClick={handleSummarize}
                  disabled={summarizing || asking}
                  className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {summarizing
                    ? "⏳ Generating Summary..."
                    : "📋 Summarize PDF"}
                </button>

                <button
                  onClick={() => setShowText(!showText)}
                  className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
                >
                  {showText ? "▲ Hide Extracted Text" : "▼ View Extracted Text"}
                </button>

              </div>

              {/* ================= SUMMARY ================= */}
              {summary && (
                <div className="mt-6">

                  <div className="mb-2 flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-semibold text-zinc-900">
                        📋 Document Summary
                      </h3>

                      <p className="text-xs text-zinc-500">
                        Generated from your uploaded PDF
                      </p>
                    </div>

                    <button
                      onClick={() => setSummary("")}
                      className="text-xs text-zinc-400 transition hover:text-red-600"
                    >
                      Clear
                    </button>
                  </div>

                  <div className="max-h-[500px] overflow-y-auto rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                    <p className="whitespace-pre-wrap text-sm leading-7 text-zinc-700">
                      {summary}
                    </p>
                  </div>

                </div>
              )}

              {/* ================= EXTRACTED TEXT ================= */}
              {showText && (
                <div className="mt-6">

                  <h3 className="mb-2 text-base font-semibold text-zinc-900">
                    Extracted PDF Text
                  </h3>

                  <div className="max-h-80 overflow-y-auto rounded-2xl border border-zinc-200 bg-zinc-50 p-5">
                    <p className="whitespace-pre-wrap text-xs leading-6 text-zinc-600">
                      {text}
                    </p>
                  </div>

                </div>
              )}

            </div>
          )}

          {/* Error before PDF upload */}
          {!text && error && (
            <div className="mx-auto mt-6 w-full max-w-2xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
              {error}
            </div>
          )}

        </section>

        {/* ================= FOOTER ================= */}
        <footer className="border-t border-zinc-200 px-6 py-4 text-center text-xs text-zinc-400">
          DocuMind AI • Local AI Document Assistant
        </footer>

      </div>
    </main>
  );
}