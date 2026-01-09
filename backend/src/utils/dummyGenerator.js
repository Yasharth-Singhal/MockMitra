// backend/utils/dummyGenerator.js

const DUMMY_TEMPLATES = [
  (subject) => `Which of the following is correct about ${subject}?`,
  (subject) => `In ${subject}, which statement is true?`,
  (subject) => `What is the main purpose of ${subject}?`,
  (subject) => `Which concept is most closely related to ${subject}?`,
];

const OPTION_PATTERNS = [
  (subject) => `It covers the fundamentals and core theory of ${subject}.`,
  (subject) => `It focuses on practical implementation aspects of ${subject}.`,
  (subject) => `It deals with performance and optimization in ${subject}.`,
  (subject) => `It is about real-world applications of ${subject}.`,
];

export const generateDummyQuestions = (subject, difficulty, numQuestions) => {
  const questions = [];

  for (let i = 0; i < numQuestions; i++) {
    const template =
      DUMMY_TEMPLATES[Math.floor(Math.random() * DUMMY_TEMPLATES.length)];
    const baseQuestion = template(subject);

    const options = OPTION_PATTERNS.map((pattern) => pattern(subject));
    const correctOptionIndex = Math.floor(Math.random() * options.length);

    questions.push({
      question: `(${difficulty.toUpperCase()}) ${baseQuestion}`,
      options,
      correctOptionIndex,
      explanation: `This is a demo explanation for a ${difficulty} level question on ${subject}.`,
    });
  }

  return questions;
};
