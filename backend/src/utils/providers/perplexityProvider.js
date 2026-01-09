// backend/utils/providers/perplexityProvider.js

import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.PERPLEXITY_API_KEY,
  baseURL: "https://api.perplexity.ai",
});

export const getPerplexityQuestions = async (
  subject,
  difficulty,
  numQuestions
) => {
  if (!process.env.PERPLEXITY_API_KEY) {
    throw new Error("PERPLEXITY_API_KEY is not set");
  }

  const prompt = `
You are an exam MCQ generator.

Generate ${numQuestions} UNIQUE multiple-choice questions (MCQs)
for the subject "${subject}" with difficulty "${difficulty}".

Each question must:
- Be technically correct and suitable for college-level CS students.
- Have exactly 4 options.
- Have exactly one correct option.
- Include a short explanation.

Return ONLY a JSON array in this exact structure:

[
  {
    "question": "Question text here",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctOptionIndex": 0,
    "explanation": "Short explanation..."
  }
]
`.trim();

  const response = await client.chat.completions.create({
    model: "sonar", // ✅ correct Perplexity model
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    max_tokens: 2000,
  });

  const raw = response.choices?.[0]?.message?.content?.trim();
  if (!raw) {
    throw new Error("Empty response from Perplexity");
  }

  const cleaned = raw
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    console.error("Perplexity JSON parse failed:", err.message);
    console.error("Raw content from Perplexity:\n", raw);
    throw new Error("Failed to parse Perplexity JSON");
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error("Perplexity returned invalid questions array");
  }

  return parsed.map((q, index) => ({
    question: q.question || `Question ${index + 1} on ${subject}?`,
    options:
      Array.isArray(q.options) && q.options.length === 4
        ? q.options
        : ["Option A", "Option B", "Option C", "Option D"],
    correctOptionIndex:
      typeof q.correctOptionIndex === "number" &&
      q.correctOptionIndex >= 0 &&
      q.correctOptionIndex <= 3
        ? q.correctOptionIndex
        : 0,
    explanation:
      typeof q.explanation === "string" && q.explanation.trim().length > 0
        ? q.explanation.trim()
        : "This is the correct option based on the concept of the question.",
  }));
};
