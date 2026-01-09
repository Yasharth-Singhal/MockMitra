// backend/routes/quizRoutes.js
import express from "express";
import Quiz from "../models/Quiz.js";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";
import { getQuestions } from "../utils/llmRouter.js"; // Gemini-based generator
import { buildSubjectsFromCourse } from "../utils/subjectHelper.js"; // central subject builder

const router = express.Router();

/* ==============================
   GET SUBJECTS FOR CURRENT USER
   GET /api/quiz/subjects
   -> Reads from user.subjects; recomputes if empty
============================== */
router.get("/subjects", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "course semester subjects"
    );

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    let subjects = Array.isArray(user.subjects) ? user.subjects : [];

    // Agar subjects empty hain (old user, ya first time) → recompute + save
    if (!subjects.length) {
      subjects = buildSubjectsFromCourse(user.course, user.semester);
      user.subjects = subjects;
      await user.save();
    }

    return res.json({
      course: user.course,
      semester: user.semester,
      subjects,
    });
  } catch (err) {
    console.error("Get subjects error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* ------------------------------
   Fallback dummy generator (if Gemini fails)
------------------------------ */
const generateDummyQuestions = (subject, difficulty, numQuestions) => {
  const questions = [];
  for (let i = 0; i < numQuestions; i++) {
    const idx = i + 1;
    questions.push({
      questionText: `(${difficulty.toUpperCase()}) Q${idx}: Sample question for ${subject}?`,
      options: [
        `Option A for Q${idx}`,
        `Option B for Q${idx}`,
        `Option C for Q${idx}`,
        `Option D for Q${idx}`,
      ],
      correctOptionIndex: idx % 4,
      explanation: `This is a demo explanation for question ${idx} on ${subject}.`,
    });
  }
  return questions;
};

/* ==============================
   START QUIZ  (Gemini + fallback)
   POST /api/quiz/start
   Body: { subject, difficulty, numQuestions }
============================== */
router.post("/start", protect, async (req, res) => {
  try {
    const { subject, difficulty, numQuestions } = req.body;

    if (!subject || !difficulty || !numQuestions) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const parsed = parseInt(numQuestions, 10);
    if (!parsed || parsed < 1) {
      return res
        .status(400)
        .json({ message: "Number of questions must be >= 1" });
    }

    let provider = "gemini";
    let rawQuestions;

    try {
      // Gemini se questions
      const aiRes = await getQuestions(subject, difficulty, parsed);
      provider = aiRes.provider || "gemini";
      rawQuestions = aiRes.questions;
    } catch (e) {
      console.error("Gemini failed, using dummy questions:", e.message);
      provider = "dummy";
      rawQuestions = generateDummyQuestions(subject, difficulty, parsed);
    }

    if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
      return res
        .status(500)
        .json({ message: "No questions generated from AI." });
    }

    // Normalize questions to our schema
    const mappedQuestions = rawQuestions.map((q, index) => ({
      questionText: q.question || q.questionText || `Question ${index + 1}?`,
      options: q.options || [],
      correctOptionIndex:
        typeof q.correctOptionIndex === "number" ? q.correctOptionIndex : 0,
      explanation: q.explanation || "",
    }));

    const quiz = await Quiz.create({
      userId: req.user._id,
      subject,
      difficulty,
      provider,
      questions: mappedQuestions,
      answers: [],
      score: 0,
    });

    // FRONTEND ab saare questions ek sath receive karega
    return res.json({
      quizId: quiz._id,
      subject: quiz.subject,
      difficulty: quiz.difficulty,
      totalQuestions: quiz.questions.length,
      provider,
      questions: quiz.questions.map((q) => ({
        _id: q._id,
        questionText: q.questionText,
        options: q.options,
      })),
    });
  } catch (err) {
    console.error("Start quiz error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* ==============================
   FINISH QUIZ (for timer-based flow)
   POST /api/quiz/finish/:id
   Body: { answers: [ { questionId, selectedOptionIndex, timeTaken } ] }
============================== */
router.post("/finish/:id", protect, async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    const { answers } = req.body;
    if (!Array.isArray(answers)) {
      return res.status(400).json({ message: "Answers array is required" });
    }

    // Reset old answers if any
    quiz.answers = [];
    let score = 0;

    answers.forEach((ans) => {
      const questionId = ans.questionId;
      const selectedIndex =
        typeof ans.selectedOptionIndex === "number"
          ? ans.selectedOptionIndex
          : null;

      const q = quiz.questions.id(questionId);
      if (!q) return;

      const isCorrect =
        selectedIndex !== null &&
        selectedIndex === Number(q.correctOptionIndex);

      quiz.answers.push({
        questionId: q._id,
        selectedOptionIndex: selectedIndex,
        isCorrect,
      });

      if (isCorrect) score += 1;
    });

    quiz.score = score;
    await quiz.save();

    const totalQuestions = quiz.questions.length || 0;
    const percent =
      totalQuestions > 0
        ? Math.round((quiz.score / totalQuestions) * 100)
        : 0;

    return res.json({
      quizId: quiz._id,
      subject: quiz.subject,
      difficulty: quiz.difficulty,
      score: quiz.score,
      totalQuestions,
      percent,
      createdAt: quiz.createdAt,
      updatedAt: quiz.updatedAt,
      questions: quiz.questions,
      answers: quiz.answers,
    });
  } catch (err) {
    console.error("Finish quiz error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* ==============================
   (OPTIONAL) ANSWER ONE-BY-ONE (old flow)
   POST /api/quiz/answer
============================== */
router.post("/answer", protect, async (req, res) => {
  try {
    const { quizId, questionId, selectedOptionIndex, currentIndex } = req.body;

    const quiz = await Quiz.findOne({ _id: quizId, userId: req.user._id });
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    const idx = Number(currentIndex);
    if (Number.isNaN(idx) || idx < 0 || idx >= quiz.questions.length) {
      return res.status(400).json({ message: "Invalid question index" });
    }

    const q = quiz.questions[idx];
    if (!q) {
      return res.status(400).json({ message: "Question not found" });
    }

    const isCorrect =
      Number(selectedOptionIndex) === Number(q.correctOptionIndex);

    quiz.answers.push({
      questionId: q._id,
      selectedOptionIndex,
      isCorrect,
    });

    if (isCorrect) quiz.score += 1;

    const finished = quiz.answers.length >= quiz.questions.length;
    await quiz.save();

    if (finished) {
      return res.json({ finished: true });
    }

    const nextIndex = idx + 1;
    const next = quiz.questions[nextIndex];

    return res.json({
      finished: false,
      currentIndex: nextIndex,
      question: {
        _id: next._id,
        questionText: next.questionText,
        options: next.options,
      },
    });
  } catch (err) {
    console.error("Answer quiz error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* ==============================
   RESULT DETAILS
   GET /api/quiz/result/:id
============================== */
router.get("/result/:id", protect, async (req, res) => {
  try {
    const quiz = await Quiz.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    const totalQuestions = quiz.questions.length || 0;
    const percent =
      totalQuestions > 0
        ? Math.round((quiz.score / totalQuestions) * 100)
        : 0;

    return res.json({
      subject: quiz.subject,
      difficulty: quiz.difficulty,
      score: quiz.score,
      totalQuestions,
      percent,
      createdAt: quiz.createdAt,
      updatedAt: quiz.updatedAt,
      questions: quiz.questions,
      answers: quiz.answers,
    });
  } catch (err) {
    console.error("Result error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* ==============================
   HISTORY LIST
   GET /api/quiz/history
============================== */
router.get("/history", protect, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    const history = quizzes.map((q) => {
      const totalQuestions = q.questions.length || 0;
      const percent =
        totalQuestions > 0
          ? Math.round((q.score / totalQuestions) * 100)
          : 0;

      return {
        id: q._id,
        subject: q.subject,
        difficulty: q.difficulty,
        score: q.score,
        totalQuestions,
        percent,
        createdAt: q.createdAt,
        updatedAt: q.updatedAt,
      };
    });

    return res.json(history);
  } catch (err) {
    console.error("Quiz history error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* ==============================
   SUBJECT SUMMARY
   GET /api/quiz/summary
============================== */
router.get("/summary", protect, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ userId: req.user._id });

    const bySubject = {};

    quizzes.forEach((q) => {
      const subject = q.subject;
      const totalQuestions = q.questions.length || 0;
      const percent =
        totalQuestions > 0 ? (q.score / totalQuestions) * 100 : 0;

      if (!bySubject[subject]) {
        bySubject[subject] = {
          subject,
          attempts: 0,
          totalCorrect: 0,
          totalQuestions: 0,
          bestPercent: 0,
          lastAttempt: null,
        };
      }

      const s = bySubject[subject];
      s.attempts += 1;
      s.totalCorrect += q.score;
      s.totalQuestions += totalQuestions;
      s.bestPercent = Math.max(s.bestPercent, Math.round(percent));
      if (!s.lastAttempt || q.createdAt > s.lastAttempt) {
        s.lastAttempt = q.createdAt;
      }
    });

    const summary = Object.values(bySubject).map((s) => ({
      subject: s.subject,
      attempts: s.attempts,
      avgPercent:
        s.totalQuestions > 0
          ? Math.round((s.totalCorrect / s.totalQuestions) * 100)
          : 0,
      bestPercent: s.bestPercent,
      lastAttempt: s.lastAttempt,
    }));

    return res.json(summary);
  } catch (err) {
    console.error("Summary error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* ==============================
   OVERALL METRICS (HOME DASHBOARD)
   GET /api/quiz/metrics
============================== */
router.get("/metrics", protect, async (req, res) => {
  try {
    const quizzes = await Quiz.find({ userId: req.user._id });

    if (!quizzes.length) {
      return res.json({
        totalQuizzes: 0,
        totalQuestions: 0,
        totalCorrect: 0,
        overallPercent: 0,
        bestSubject: null,
        perSubject: [],
      });
    }

    const totalQuizzes = quizzes.length;
    let totalQuestions = 0;
    let totalCorrect = 0;

    // subject-wise aggregation
    const bySubject = {};

    quizzes.forEach((q) => {
      const subject = q.subject || "Unknown";
      const qCount = q.questions?.length || 0;
      const correct = q.score || 0;

      totalQuestions += qCount;
      totalCorrect += correct;

      if (!bySubject[subject]) {
        bySubject[subject] = {
          subject,
          attempts: 0,
          totalQuestions: 0,
          totalCorrect: 0,
        };
      }

      const s = bySubject[subject];
      s.attempts += 1;
      s.totalQuestions += qCount;
      s.totalCorrect += correct;
    });

    const overallPercent =
      totalQuestions > 0
        ? Math.round((totalCorrect / totalQuestions) * 100)
        : 0;

    const perSubject = Object.values(bySubject).map((s) => ({
      subject: s.subject,
      attempts: s.attempts,
      totalQuestions: s.totalQuestions,
      totalCorrect: s.totalCorrect,
      avgPercent:
        s.totalQuestions > 0
          ? Math.round((s.totalCorrect / s.totalQuestions) * 100)
          : 0,
    }));

    // best subject = highest avgPercent, then by attempts
    let bestSubject = null;
    perSubject.forEach((s) => {
      if (!bestSubject) {
        bestSubject = s;
      } else if (s.avgPercent > bestSubject.avgPercent) {
        bestSubject = s;
      } else if (
        s.avgPercent === bestSubject.avgPercent &&
        s.attempts > bestSubject.attempts
      ) {
        bestSubject = s;
      }
    });

    return res.json({
      totalQuizzes,
      totalQuestions,
      totalCorrect,
      overallPercent,
      bestSubject,
      perSubject,
    });
  } catch (err) {
    console.error("Metrics error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

/* ==============================
   LAST QUIZ (HOME PAGE)
   GET /api/quiz/last
============================== */
router.get("/last", protect, async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select("subject difficulty score questions createdAt")
      .lean();

    // NOTE: always return an object with { lastQuiz: ... }
    if (!quiz) {
      return res.json({ lastQuiz: null });
    }

    const totalQuestions = quiz.questions?.length || 0;
    const percent =
      totalQuestions > 0
        ? Math.round((quiz.score / totalQuestions) * 100)
        : 0;

    return res.json({
      lastQuiz: {
        id: quiz._id,
        subject: quiz.subject,
        difficulty: quiz.difficulty,
        score: quiz.score,
        totalQuestions,
        percent,
        createdAt: quiz.createdAt,
      },
    });
  } catch (err) {
    console.error("Last quiz error:", err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;
