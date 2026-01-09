// models/Quiz.js
import mongoose from "mongoose";

const questionSchema = new mongoose.Schema(
  {
    questionText: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctOptionIndex: { type: Number, required: true },
    explanation: { type: String }
  },
  { _id: true }
);

const answerSchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
    selectedOptionIndex: { type: Number, required: true },
    isCorrect: { type: Boolean, required: true }
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    subject: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ["easy", "medium", "hard"],
      required: true
    },

    provider: { type: String, default: "dummy" },

    questions: [questionSchema], // all questions for this quiz
    answers: [answerSchema],     // user answers in order

    score: { type: Number, default: 0 }
  },
  { timestamps: true }
);

// speed up queries
quizSchema.index({ userId: 1, createdAt: -1 });
quizSchema.index({ userId: 1, subject: 1, createdAt: -1 });

const Quiz = mongoose.model("Quiz", quizSchema);
export default Quiz;
