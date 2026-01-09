// TODO: Replace with actual OpenAI / Gemini integration later

export const generateQuestions = async (subject, difficulty, numQuestions, provider) => {
  const questions = [];

  for (let i = 0; i < numQuestions; i++) {
    questions.push({
      questionText: `Sample ${subject} question ${i + 1} (${difficulty})?`,
      options: ["Option A", "Option B", "Option C", "Option D"],
      correctOptionIndex: 1,
      explanation: "This is a dummy explanation. Will come from AI later."
    });
  }

  return questions;
};
