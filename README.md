# DocuMind AI
### Offline AI-Powered PDF Question Answering System

DocuMind AI is an AI-powered web application that allows users to interact with PDF documents using natural language. Users can upload PDF files, ask questions, generate summaries, and understand document content without manually searching through lengthy documents.

The application uses a locally running Large Language Model (LLM) through Ollama, helping keep document processing on the user's local machine.

---

## 1. Project Overview

Reading and understanding lengthy PDF documents can be time-consuming, especially for students and researchers working with textbooks, research papers, lecture notes, and technical documents.

DocuMind AI simplifies this process by providing an interactive chat-based interface where users can ask questions directly from uploaded PDF documents.

The system extracts text from PDF files and uses a locally running AI model to generate relevant answers based on the document content.

## 2. Objectives

- Develop an offline AI-powered PDF question-answering system.
- Allow users to interact with PDF documents using natural language.
- Generate meaningful answers based on uploaded document content.
- Provide automatic PDF summarization.
- Maintain conversation history for better interaction.
- Generate flowchart-style explanations when required.
- Support privacy-focused local AI processing.

## 3. Key Features

- **PDF Upload:** Upload PDF documents up to 10 MB.
- **Document Question Answering:** Ask questions and receive AI-generated answers based on PDF content.
- **Offline AI Processing:** Use Ollama with a locally installed language model.
- **PDF Summarization:** Generate summaries of uploaded documents.
- **Conversation History:** View previous questions and answers during the session.
- **Flowchart Generation:** Generate flowchart-style explanations when appropriate.
- **Interactive Interface:** Simple, user-friendly chat-based interface.

## 4. Technology Stack

| Component | Technology |
|---|---|
| Frontend | Next.js, React.js |
| Styling | Tailwind CSS |
| Backend | Next.js API Routes, Node.js |
| AI Model Runtime | Ollama |
| Language Model | Llama 3.2 (3B) |
| PDF Processing | pdf-parse |
| Programming Language | TypeScript |
| Package Manager | npm |

## 5. System Workflow

1. User uploads a PDF document.
2. The application extracts text from the PDF.
3. The extracted content is processed and made available as context.
4. User enters a question or requests a summary.
5. The application sends the relevant document context to the local Ollama model.
6. The AI model processes the request and generates a response.
7. The result is displayed in the application interface.

## 6. Project Structure

```text
documind-ai/
│
├── app/
│   ├── api/
│   │   ├── upload/
│   │   ├── ask/
│   │   └── summarize/
│   │
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
│
├── public/
│
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs
└── README.md
```

*Note: The API folder structure above illustrates the main modules; additional files may be present in the project.*

## 7. Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js
- npm
- Ollama
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/ompatell18/DocuMind-AI.git
```

### Step 2: Navigate to the Project

```bash
cd DocuMind-AI
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Download the AI Model

Install and run the Llama 3.2 model using Ollama:

```bash
ollama pull llama3.2:3b
```

### Step 5: Start Ollama

Make sure the Ollama application is running.

Alternatively, run:

```bash
ollama serve
```

If Ollama is already running, you do not need to start it again.

### Step 6: Start the Development Server

```bash
npm run dev
```

### Step 7: Open the Application

Visit:

```text
http://localhost:3000
```

The DocuMind AI application is now ready to use.

## 8. Usage

1. Open DocuMind AI in your browser.
2. Upload a PDF document.
3. Wait for the document text to be extracted.
4. Enter a question related to the uploaded document.
5. View the AI-generated answer.
6. Use the summarization feature to obtain a document summary.
7. Continue asking questions and view the conversation history.
8. Generate flowchart-style explanations when required.

## 9. Applications

- **Education:** Understanding textbooks, lecture notes, and study materials.
- **Research:** Exploring research papers and academic documents.
- **Information Management:** Finding information in lengthy PDF files.
- **Technical Learning:** Understanding technical manuals and documentation.
- **Self-Learning:** Making document-based learning easier and faster.

## 10. Advantages

- Reduces manual searching through lengthy documents.
- Provides natural-language interaction with PDF files.
- Supports local AI processing.
- Saves time during document analysis.
- Provides summaries and structured explanations.
- Offers a simple and interactive user experience.

## 11. Limitations

- The application requires Ollama and a compatible local AI model.
- Response speed depends on the available system hardware.
- Answer quality depends on the extracted PDF text and language model.
- Scanned PDFs may require OCR support.
- The application is designed primarily for local use and is not a publicly hosted cloud service.

## 12. Future Scope

- Support for additional document formats.
- OCR support for scanned PDF documents.
- Source page references for generated answers.
- Downloadable notes and summaries.
- Improved document retrieval for large PDF files.
- Support for multiple local language models.
- Enhanced document management features.

## 13. Author

**Developed as a College Academic Project**

Project: DocuMind AI  
Domain: Artificial Intelligence and Natural Language Processing

---

## 14. License

This project is developed for academic and educational purposes.