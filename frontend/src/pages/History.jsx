// frontend/src/pages/History.jsx
import React, { useEffect, useState } from "react";
import API from "../api/axiosInstance";

const History = () => {
  const [summary, setSummary] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");

  const [selectedSubject, setSelectedSubject] = useState(null);

  // Detailed quiz state
  const [detailQuiz, setDetailQuiz] = useState(null); // result object from /quiz/result/:id
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setErrMsg("");

        const [summaryRes, historyRes] = await Promise.all([
          API.get("/quiz/summary"),
          API.get("/quiz/history"),
        ]);

        setSummary(summaryRes.data || []);
        setHistory(historyRes.data || []);
      } catch (err) {
        console.error("History load error:", err);
        setErrMsg(
          err?.response?.data?.message || "Failed to load quiz history."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredHistory = selectedSubject
    ? history.filter((h) => h.subject === selectedSubject)
    : history;

  const handleSubjectClick = (subject) => {
    // reset detailed view when subject changes
    setDetailQuiz(null);
    setDetailError("");
    if (subject === selectedSubject) {
      setSelectedSubject(null);
    } else {
      setSelectedSubject(subject);
    }
  };

  const handleViewDetails = async (quizId) => {
    try {
      setLoadingDetail(true);
      setDetailError("");
      setDetailQuiz(null);

      const { data } = await API.get(`/quiz/result/${quizId}`);
      setDetailQuiz(data);
    } catch (err) {
      console.error("Detail result error:", err);
      setDetailError(
        err?.response?.data?.message || "Failed to load quiz details."
      );
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleBackToHistory = () => {
    setDetailQuiz(null);
    setDetailError("");
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    return d.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderSummarySection = () => {
    if (loading) {
      return (
        <p className="helper-text" style={{ fontSize: 13 }}>
          Loading your stats…
        </p>
      );
    }

    if (errMsg) {
      return (
        <p className="error-text" style={{ fontSize: 13 }}>
          {errMsg}
        </p>
      );
    }

    if (!summary.length) {
      return (
        <p className="helper-text" style={{ fontSize: 13 }}>
          No quiz data yet. Start your first quiz to see stats here.
        </p>
      );
    }

    return (
      <div className="summary-grid">
        {summary.map((s) => {
          const isActive = selectedSubject === s.subject;
          return (
            <button
              key={s.subject}
              className={`summary-card ${isActive ? "summary-card-active" : ""}`}
              onClick={() => handleSubjectClick(s.subject)}
            >
              <div className="summary-card-header">
                <span className="summary-subject">{s.subject}</span>
                <span className="summary-attempts">
                  {s.attempts} attempt{s.attempts !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="summary-card-body">
                <div className="summary-metric">
                  <span className="summary-label">Avg score</span>
                  <span className="summary-value">{s.avgPercent}%</span>
                </div>
                <div className="summary-metric">
                  <span className="summary-label">Best</span>
                  <span className="summary-value">{s.bestPercent}%</span>
                </div>
              </div>
              {s.lastQuiz && (
                <div className="summary-footer">
                  Last: {formatDate(s.lastQuiz)}
                </div>
              )}
              <div className="summary-hint">
                Click for detailed attempts
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  const renderHistoryList = () => {
    if (loading) return null;
    if (!filteredHistory.length) {
      return (
        <p className="helper-text" style={{ fontSize: 13 }}>
          No quiz attempts found for{" "}
          {selectedSubject ? `"${selectedSubject}"` : "this filter"}.
        </p>
      );
    }

    return (
      <div className="history-list">
        {filteredHistory.map((q) => (
          <div key={q.id} className="history-row">
            <div className="history-main">
              <div className="history-title">
                <span className="history-subject">{q.subject}</span>
                <span className="history-difficulty">
                  {q.difficulty?.toUpperCase()}
                </span>
              </div>
              <div className="history-meta">
                <span>
                  Score: {q.score}/{q.totalQuestions} ({q.percent}%)
                </span>
                <span>Attempted: {formatDate(q.createdAt)}</span>
              </div>
            </div>
            <div className="history-actions">
              <button
                className="btn btn-ghost small"
                onClick={() => handleViewDetails(q.id)}
              >
                View details
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderDetailView = () => {
    if (loadingDetail) {
      return (
        <p className="helper-text" style={{ fontSize: 13 }}>
          Loading quiz details…
        </p>
      );
    }

    if (detailError) {
      return (
        <p className="error-text" style={{ fontSize: 13 }}>
          {detailError}
        </p>
      );
    }

    if (!detailQuiz) return null;

    const { subject, difficulty, score, totalQuestions, percent, questions, answers } =
      detailQuiz;

    const getAnswerForQuestion = (questionId) => {
      if (!answers) return null;
      return answers.find(
        (a) => a.questionId?.toString() === questionId?.toString()
      );
    };

    return (
      <div className="detail-wrapper">
        <div className="detail-header">
          <div className="detail-header-main">
            <h2 className="detail-title">{subject}</h2>
            <span className="detail-pill">{difficulty?.toUpperCase()}</span>
          </div>
          <div className="detail-header-meta">
            <span>
              Score: {score}/{totalQuestions} ({percent}%)
            </span>
          </div>
          <button
            className="btn btn-ghost small"
            onClick={handleBackToHistory}
            style={{ marginTop: 8 }}
          >
            ⬅ Back to history
          </button>
        </div>

        <div className="detail-questions">
          {questions && questions.length ? (
            questions.map((q, idx) => {
              const ans = getAnswerForQuestion(q._id);
              return (
                <div key={q._id || idx} className="detail-question-card">
                  <div className="detail-question-header">
                    <span className="detail-q-index">
                      Q{idx + 1}
                    </span>
                    <span className="detail-q-text">{q.questionText}</span>
                  </div>

                  <div className="detail-options">
                    {q.options.map((opt, i) => {
                      const isCorrect = i === q.correctOptionIndex;
                      const isUser = ans && i === ans.selectedOptionIndex;
                      const isWrongUser = isUser && !isCorrect;
                      const isRightUser = isUser && isCorrect;

                      let className = "option-pill";
                      if (isCorrect) className += " option-correct";
                      if (isWrongUser) className += " option-user-wrong";
                      if (isRightUser) className += " option-user-correct";

                      return (
                        <div key={i} className={className}>
                          <span className="option-label">
                            {String.fromCharCode(65 + i)}.
                          </span>
                          <span>{opt}</span>
                          {isCorrect && (
                            <span className="option-tag correct-tag">
                              Correct
                            </span>
                          )}
                          {isWrongUser && (
                            <span className="option-tag your-answer-tag">
                              Your answer
                            </span>
                          )}
                          {isRightUser && (
                            <span className="option-tag your-answer-tag">
                              You chose this
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation && (
                    <div className="detail-explanation">
                      <span className="detail-expl-label">Explanation:</span>
                      <span className="detail-expl-text">
                        {q.explanation}
                      </span>
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <p className="helper-text" style={{ fontSize: 13 }}>
              No question data available for this quiz.
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="page-card">
      <div className="hero">
        <h1 className="hero-title">Quiz history & insights</h1>
        <p className="hero-subtitle">
          Review your performance, revisit questions, and understand where you
          went right or wrong.
        </p>
      </div>

      {/* Subject summary cards */}
      {!detailQuiz && (
        <section className="section-block">
          <h2 className="section-title">Subject-wise overview</h2>
          {renderSummarySection()}
        </section>
      )}

      {/* Quiz list (filtered) */}
      {!detailQuiz && (
        <section className="section-block">
          <h2 className="section-title">
            {selectedSubject
              ? `Attempts in ${selectedSubject}`
              : "All quiz attempts"}
          </h2>
          {renderHistoryList()}
        </section>
      )}

      {/* Detailed quiz view */}
      {detailQuiz && (
        <section className="section-block">
          <h2 className="section-title">Quiz details</h2>
          {renderDetailView()}
        </section>
      )}
    </div>
  );
};

export default History;
