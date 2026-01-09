// frontend/src/pages/Result.jsx
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import API from "../api/axiosInstance";

const Result = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const stateResult = location.state?.result;

    // 1️⃣ Agar Quiz.jsx ne result state ke through bheja hai, use hi use kar lo
    if (stateResult) {
      setResult(stateResult);
      setLoading(false);
      return;
    }

    // 2️⃣ Agar URL me id hi nahi mila to yahin stop
    if (!id) {
      setError("No quiz id provided for result.");
      setLoading(false);
      return;
    }

    // 3️⃣ Warna backend se fetch karo
    const fetchResult = async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await API.get(`/quiz/result/${id}`);
        setResult(data);
      } catch (err) {
        console.error("Result fetch error:", err);
        setError(
          err?.response?.data?.message ||
            "Unable to load quiz result. Try opening from history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, [id, location.state]);

  if (loading) {
    return (
      <div className="page-card">
        <p>Loading result…</p>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="page-card">
        <p className="error-text" style={{ marginBottom: 12 }}>
          {error || "Result not found."}
        </p>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => navigate("/history")}
        >
          Go to quiz history
        </button>
      </div>
    );
  }

  const {
    subject,
    difficulty,
    score,
    totalQuestions,
    percent,
    questions,
    answers,
    createdAt,
  } = result;

  const answerMap = {};
  (answers || []).forEach((a) => {
    answerMap[a.questionId] = a;
  });

  const formatDate = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="page-card">
      <div className="result-header">
        <div className="result-score-pill">
          <span>✔ Quiz summary</span>
          <span>
            {score}/{totalQuestions} ({percent}%)
          </span>
        </div>
        <div className="result-main-score">{percent}%</div>
        <div className="result-sub">
          {subject} · {difficulty} · Attempted on {formatDate(createdAt)}
        </div>
      </div>

      <div className="result-list">
        {(questions || []).map((q, index) => {
          const ans = answerMap[q._id] || {};
          const userIndex =
            typeof ans.selectedOptionIndex === "number"
              ? ans.selectedOptionIndex
              : null;
          const isCorrect = !!ans.isCorrect;

          const correctText =
            typeof q.correctOptionIndex === "number"
              ? q.options?.[q.correctOptionIndex]
              : "";

          const userText =
            userIndex !== null ? q.options?.[userIndex] || "" : "Not answered";

          return (
            <div key={q._id || index} className="result-item">
              <div className="result-question">
                Q{index + 1}. {q.questionText}
              </div>
              <div className="result-answer-row">
                <span>
                  Correct: <strong>{correctText}</strong>
                </span>
                <span>
                  Your answer: <strong>{userText}</strong>
                </span>
                <span
                  className={
                    "answer-tag " + (isCorrect ? "correct" : "wrong")
                  }
                >
                  {isCorrect ? "Correct" : "Incorrect"}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginTop: 16, display: "flex", gap: 8 }}>
        <button
          className="btn btn-ghost"
          type="button"
          onClick={() => navigate("/quiz-workspace")}
        >
          Take another quiz
        </button>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => navigate("/history")}
        >
          View full history
        </button>
      </div>
    </div>
  );
};

export default Result;
