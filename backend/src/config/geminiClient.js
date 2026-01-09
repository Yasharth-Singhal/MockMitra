// backend/config/geminiClient.js
import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  console.error("❌ GEMINI_API_KEY is missing in .env");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const generateGeminiQuestions = async (subject, difficulty, num) => {
  const count = Number(num) || 5;

  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
  });

  const lower = subject.toLowerCase();

  const isCodingSubject =
    lower.includes(" c ") ||
    lower.includes("c++") ||
    lower.includes("java") ||
    lower.includes("python") ||
    lower.includes("dsa") ||
    lower.includes("data structures") ||
    lower.includes("algorithms") ||
    lower.includes("programming") ||
    lower.includes("oops");

  const codingExtra = isCodingSubject
    ? `
ADDITIONAL CODING RULES:
- Do NOT return the code snippet in one line.
- You MUST break code lines and encode them using double escaped newline \\\\n inside the JSON.
- Each code snippet MUST look like the example below inside your JSON output:

Example:

{
  "question": "What will be the output of the following C code?\\\\n\\\\n#include <stdio.h>\\\\nint main() {\\\\n  int x = 5;\\\\n  printf(\\"%d\\", x++);\\\\n  return 0;\\\\n}",
  "options": ["5", "6", "Error", "Undefined"],
  "correctOptionIndex": 0,
  "explanation": "Postfix increment prints first then increases → 5."
}

- Again: Use \\\\n after every code line.
- Keep code small, clean and readable.
`
    : "";

  const prompt = `
You are an MCQ generator for CS college students.
Generate ${count} UNIQUE MCQs for "${subject}" at "${difficulty}" difficulty.

STRICT OUTPUT RULES:
- Return ONLY a JSON array, NOTHING else.
- Each question must be totally different from the others.
- Exactly 4 options.
- One correctOptionIndex between 0-3.
- Add a short explanation field.
${codingExtra}

Even for coding questions:
- The question text MUST contain line breaks encoded as \\\\n.
- Code snippet should NOT appear in a single physical line in your text.
- Use indentations and proper structure.

Return format MUST be exactly:

[
  {
    "question": "question here",
    "options": ["A", "B", "C", "D"],
    "correctOptionIndex": 1,
    "explanation": "explanation here"
  }
]
`.trim();

  const response = await model.generateContent({
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
  });

  const raw = response.response?.text()?.trim() || "";

  if (!raw) throw new Error("Empty response from Gemini");

  const cleaned = raw.replace(/```json|```/g, "").trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    console.error("Gemini raw:", raw);
    throw new Error("JSON Parse failed");
  }

  if (!Array.isArray(parsed)) throw new Error("Not array");

  return parsed.map((q, index) => ({
    question: q.question || `Question ${index + 1}?`,
    options: q.options || ["A", "B", "C", "D"],
    correctOptionIndex:
      typeof q.correctOptionIndex === "number" ? q.correctOptionIndex : 0,
    explanation: q.explanation || "",
  }));
};
