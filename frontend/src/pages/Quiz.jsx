// frontend/src/pages/Quiz.jsx
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import API from "../api/axiosInstance";

const Quiz = () => {
  const { id: routeQuizId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [quizId, setQuizId] = useState(routeQuizId || null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  const [answers, setAnswers] = useState([]);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // 🔧 Helper: Clean & format question text so code appears line by line
  const formatQuestionText = (text) => {
    if (!text) return "";

    let cleaned = text;

    // Remove markdown code fences like ```c, ```java, ``` etc.
    cleaned = cleaned.replace(/```[a-zA-Z0-9]*\n?/g, "");
    cleaned = cleaned.replace(/```/g, "");

    // Convert literal "\n" into real newlines
    cleaned = cleaned.replace(/\\n/g, "\n");

    // Optional: convert "\t" to some spaces for better alignment
    cleaned = cleaned.replace(/\\t/g, "    ");

    return cleaned;
  };

  // Load quiz data
  useEffect(() => {
    try {
      setError("");
      let qs = [];
      let qid = routeQuizId || null;

      if (location.state?.questions && location.state?.quizId) {
        qs = location.state.questions;
        qid = location.state.quizId;
      } else {
        const stored = localStorage.getItem("activeQuiz");
        if (stored) {
          const parsed = JSON.parse(stored);
          qs = parsed.questions || [];
          qid = parsed.quizId || qid;
        }
      }

      if (!qid || !qs.length) {
        setError("No active quiz found. Please start a new quiz.");
        setLoading(false);
        return;
      }

      setQuizId(qid);
      setQuestions(qs);
      setCurrentIndex(0);
      setAnswers(Array(qs.length).fill(null));
      setSelectedOptionIndex(null);
    } catch (e) {
      console.error("Quiz load error:", e);
      setError("Unable to load quiz. Please start a new one.");
    } finally {
      setLoading(false);
    }
  }, [location.state, routeQuizId]);

  const currentQuestion = questions[currentIndex];

  const handleOptionClick = (idx) => {
    setSelectedOptionIndex(idx);
  };

  const handleNextOrSubmit = async () => {
    if (selectedOptionIndex === null) return;

    const updatedAnswers = [...answers];
    updatedAnswers[currentIndex] = selectedOptionIndex;
    setAnswers(updatedAnswers);

    if (currentIndex === questions.length - 1) {
      await submitQuiz(updatedAnswers);
    } else {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      const nextSelected =
        typeof updatedAnswers[nextIndex] === "number"
          ? updatedAnswers[nextIndex]
          : null;
      setSelectedOptionIndex(nextSelected);
    }
  };

  const handlePrevious = () => {
    if (currentIndex === 0 || submitting) return;
    const prevIndex = currentIndex - 1;
    setCurrentIndex(prevIndex);

    const prevSelected =
      typeof answers[prevIndex] === "number" ? answers[prevIndex] : null;
    setSelectedOptionIndex(prevSelected);
  };

  const submitQuiz = async (finalAnswers) => {
    if (!quizId) {
      setError("Quiz id missing. Please start again.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const payloadAnswers = questions.map((q, idx) => ({
        questionId: q._id,
        selectedOptionIndex:
          typeof finalAnswers[idx] === "number" ? finalAnswers[idx] : null,
      }));

      const { data } = await API.post(`/quiz/finish/${quizId}`, {
        answers: payloadAnswers,
      });

      localStorage.removeItem("activeQuiz");

      navigate(`/result/${quizId}`, {
        state: { result: data },
      });
    } catch (err) {
      console.error("Finish quiz error:", err);
      setError(
        err?.response?.data?.message ||
          "Unable to submit quiz. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const progressPercent =
    questions.length > 0
      ? Math.round(((currentIndex + 1) / questions.length) * 100)
      : 0;

  if (loading) {
    return (
      <div className="page-card">
        <p>Loading quiz…</p>
      </div>
    );
  }

  if (error && !questions.length) {
    return (
      <div className="page-card">
        <p className="error-text" style={{ marginBottom: 12 }}>
          {error}
        </p>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => navigate("/quiz-workspace")}
        >
          Go to quiz workspace
        </button>
      </div>
    );
  }

  return (
    <div className="page-card quiz-wrapper">
      <div className="quiz-meta">
        <div>Question {currentIndex + 1}</div>
        <div>
          {currentIndex + 1} / {questions.length}
        </div>
      </div>

      <div className="quiz-progress-outer">
        <div
          className="quiz-progress-inner"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {error && (
        <p className="error-text" style={{ marginTop: 8 }}>
          {error}
        </p>
      )}

      {currentQuestion && (
        <>
          {/* QUESTION CARD – AUTO HEIGHT */}
          <div className="fixed-question-card">
            <pre
              style={{
                margin: 0,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
                overflowWrap: "break-word",
                fontFamily: "monospace",
                fontSize: "0.95rem",
              }}
            >
              {formatQuestionText(currentQuestion.questionText)}
            </pre>
          </div>

          <ul className="options-list">
            {currentQuestion.options?.map((opt, idx) => (
              <li
                key={idx}
                className={
                  "option-tile " +
                  (selectedOptionIndex === idx ? "selected" : "")
                }
                onClick={() => handleOptionClick(idx)}
              >
                <div className="option-circle" />
                <div className="option-label">{opt}</div>
              </li>
            ))}
          </ul>

          <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
            <button
              className="btn btn-ghost"
              type="button"
              disabled={currentIndex === 0 || submitting}
              onClick={handlePrevious}
            >
              ← Previous
            </button>

            <button
              className="btn btn-primary"
              type="button"
              disabled={selectedOptionIndex === null || submitting}
              onClick={handleNextOrSubmit}
            >
              {submitting
                ? "Submitting…"
                : currentIndex === questions.length - 1
                ? "Submit quiz"
                : "Answer and continue →"}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default Quiz;
