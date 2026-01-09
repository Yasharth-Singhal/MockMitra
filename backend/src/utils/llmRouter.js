// backend/utils/llmRouter.js

import { generateGeminiQuestions } from "../config/geminiClient.js";
import { getPerplexityQuestions } from "./providers/perplexityProvider.js";

export const getQuestions = async (subject, difficulty, numQuestions) => {
  // 1) Try Gemini normally (no artificial timeout now)
  try {
    console.log(
      `🧠 Trying Gemini for subject="${subject}", difficulty="${difficulty}", count=${numQuestions}`
    );
    const questions = await generateGeminiQuestions(
      subject,
      difficulty,
      numQuestions
    );
    return {
      provider: "gemini",
      questions,
    };
  } catch (geminiErr) {
    console.error("Gemini failed:", geminiErr.message);

    // 2) Try Perplexity as backup
    try {
      console.log("🔁 Falling back to Perplexity...");
      const questions = await getPerplexityQuestions(
        subject,
        difficulty,
        numQuestions
      );
      return {
        provider: "perplexity",
        questions,
      };
    } catch (pplxErr) {
      console.error("Perplexity also failed:", pplxErr.message);
      // Let quizRoutes decide dummy fallback
      throw new Error(
        `Both Gemini and Perplexity failed: ${geminiErr.message} | ${pplxErr.message}`
      );
    }
  }
};
