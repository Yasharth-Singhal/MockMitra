// frontend/src/pages/Home.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axiosInstance";

const Home = () => {
  const navigate = useNavigate();

  // 🔹 User ko localStorage se safe tarike se read karo
  const [user] = useState(() => {
    try {
      const userString = localStorage.getItem("user");
      return userString ? JSON.parse(userString) : null;
    } catch (e) {
      console.error("localStorage access error:", e);
      return null;
    }
  });

  const [lastQuiz, setLastQuiz] = useState(null);
  const [loadingLast, setLoadingLast] = useState(true);

  const [metrics, setMetrics] = useState(null);
  const [loadingMetrics, setLoadingMetrics] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      // guest user – koi analytics call nahi
      setLoadingLast(false);
      setLoadingMetrics(false);
      setMetrics(null);
      return;
    }

    const fetchLast = async () => {
      try {
        setLoadingLast(true);

        // 1️⃣ Try direct /quiz/last
        let normalized = null;
        try {
          const { data } = await API.get("/quiz/last");
          if (data && typeof data === "object") {
            if (data.subject) {
              normalized = data;
            } else if (data.last && data.last.subject) {
              normalized = data.last;
            }
          }
        } catch (err) {
          console.error("Last quiz API error:", err);
        }

        // 2️⃣ Fallback: use /quiz/history ka first item
        if (!normalized) {
          try {
            const { data: historyData } = await API.get("/quiz/history");
            const list = Array.isArray(historyData) ? historyData : [];
            if (list.length > 0) {
              const h = list[0]; // already latest (backend sort desc)
              normalized = {
                subject: h.subject,
                difficulty: h.difficulty,
                score: h.score,
                totalQuestions: h.totalQuestions,
                percent: h.percent,
                createdAt: h.createdAt,
              };
            }
          } catch (err) {
            console.error("History fallback error:", err);
          }
        }

        setLastQuiz(normalized);
      } finally {
        setLoadingLast(false);
      }
    };

    const fetchMetrics = async () => {
      try {
        setLoadingMetrics(true);
        setError("");
        const { data } = await API.get("/quiz/metrics");
        setMetrics(data);
      } catch (err) {
        console.error("Metrics fetch error:", err);
        setError("Unable to load performance metrics.");
        // safe default
        setMetrics({
          totalQuizzes: 0,
          totalQuestions: 0,
          totalCorrect: 0,
          overallPercent: 0,
          bestSubject: null,
          perSubject: [],
        });
      } finally {
        setLoadingMetrics(false);
      }
    };

    fetchLast();
    fetchMetrics();
  }, [user]);

  const handleStart = () => {
    if (!user) {
      navigate("/login");
    } else {
      navigate("/quiz-workspace");
    }
  };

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

  // ---------- Derived values from metrics ----------
  const safeOverallPercent =
    metrics && typeof metrics.overallPercent === "number"
      ? metrics.overallPercent
      : 0;

  const topSubjects =
    metrics?.perSubject && metrics.perSubject.length
      ? metrics.perSubject.slice(0, 4)
      : [];

  const bestSubject = metrics?.bestSubject || null;
  const bestPercent =
    bestSubject && typeof bestSubject.avgPercent === "number"
      ? bestSubject.avgPercent
      : 0;

  // 🔹 Subjects jahan practice chahiye (accuracy < 60%)
  const practiceSubjects =
    metrics?.perSubject && metrics.perSubject.length
      ? metrics.perSubject
          .filter(
            (s) =>
              (s.avgPercent ?? 0) < 60 && // threshold
              (s.attempts ?? 0) > 0
          )
          .sort(
            (a, b) => (a.avgPercent ?? 0) - (b.avgPercent ?? 0) // weakest first
          )
          .slice(0, 3)
      : [];

  return (
    <div className="page-card">
      <div className="home-layout">
        {/* LEFT: hero + last quiz + practice-needed subjects */}
        <div className="home-left">
          <div className="hero">
            <div className="dashboard-eyebrow">Smart practice</div>
            <h1 className="hero-title">
              AI-powered quiz studio for your semester prep.
            </h1>
            <p className="hero-subtitle">
              Choose your course subjects, generate fresh MCQs using AI, and
              track your performance over time – all aligned with your profile.
            </p>

            <div className="hero-actions">
              <button className="btn btn-primary" onClick={handleStart}>
                {user ? "Generate a new quiz" : "Login & start quizzing"}
              </button>

              {user && (
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => navigate("/history")}
                >
                  View quiz history
                </button>
              )}
            </div>

            <div className="hero-secondary-row">
              <div className="hero-feature">
                <span className="hero-pill-icon">⚡</span>
                <span>Questions generated on demand</span>
              </div>
              <div className="hero-feature">
                <span className="hero-pill-icon">🎯</span>
                <span>Subject & difficulty based practice</span>
              </div>
            </div>

            {/* -------- LAST QUIZ PILL -------- */}
            {user && (
              <>
                {loadingLast ? (
                  <div className="last-quiz-loading" style={{ marginTop: 10 }}>
                    Fetching your last quiz session…
                  </div>
                ) : lastQuiz ? (
                  <div className="home-last-pill">
                    <span className="home-last-pill-label">Last quiz</span>
                    <span className="home-last-pill-main">
                      {lastQuiz.subject || "—"} · {lastQuiz.difficulty || "—"} ·{" "}
                      {typeof lastQuiz.score === "number"
                        ? lastQuiz.score
                        : "—"}
                      /
                      {typeof lastQuiz.totalQuestions === "number"
                        ? lastQuiz.totalQuestions
                        : "—"}{" "}
                      (
                      {typeof lastQuiz.percent === "number"
                        ? `${lastQuiz.percent}%`
                        : "—"}
                      )
                    </span>
                    {lastQuiz.createdAt && (
                      <span className="home-last-pill-date">
                        {formatDate(lastQuiz.createdAt)}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="home-last-pill">
                    <span className="home-last-pill-label">Last quiz</span>
                    <span className="home-last-pill-text">
                      No quiz attempts yet. Generate your first quiz to see a
                      summary here.
                    </span>
                  </div>
                )}
              </>
            )}

            {/* -------- PRACTICE NEEDED SUBJECTS (below last quiz) -------- */}
            {user && !loadingMetrics && practiceSubjects.length > 0 && (
              <div className="section-block" style={{ marginTop: 16 }}>
                <div className="section-title">Subjects you should revisit</div>
                <div className="history-list">
                  {practiceSubjects.map((s) => (
                    <div key={s.subject} className="history-row">
                      <div>
                        <div className="history-title">
                          <span className="history-subject">{s.subject}</span>
                          <span className="history-difficulty">
                            Needs practice
                          </span>
                        </div>
                        <div className="history-meta">
                          <span>
                            Accuracy: {s.avgPercent ?? 0}% · Attempts:{" "}
                            {s.attempts ?? 0}
                          </span>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn small btn-ghost"
                        onClick={() =>
                          navigate("/quiz-workspace", {
                            state: { suggestedSubject: s.subject },
                          })
                        }
                      >
                        Practice →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: performance snapshot card */}
        <div className="home-right">
          <div className="home-insight-card">
            <div className="home-insight-header">
              <div className="home-insight-eyebrow">Performance snapshot</div>
              <div className="home-insight-title">
                Your quiz analytics at a glance
              </div>
            </div>

            {error && (
              <p className="error-text" style={{ marginTop: 4 }}>
                {error}
              </p>
            )}

            {/* Skeleton only jab logged in ho aur load ho raha ho */}
            {user && loadingMetrics && (
              <div className="home-insight-skeleton">
                <div className="skeleton-line w-60" />
                <div className="skeleton-line w-80" />
                <div className="skeleton-line w-40" />
              </div>
            )}

            {!user && (
              <div className="home-insight-empty" style={{ marginTop: 8 }}>
                <div className="home-insight-empty-title">
                  Sign in to see analytics
                </div>
                <div className="home-insight-empty-text">
                  Once you log in and attempt quizzes, we&apos;ll show your
                  performance trends here.
                </div>
              </div>
            )}

            {/* Logged in + metrics loaded */}
            {user && !loadingMetrics && metrics && (
              <>
                {/* Overall + BEST SUBJECT ONLY */}
                <div className="home-insight-main">
                  <div className="home-insight-score-ring">
                    <div className="home-insight-score-inner">
                      <div className="home-insight-score-value">
                        {safeOverallPercent}%
                      </div>
                      <div className="home-insight-score-label">Overall</div>
                    </div>
                  </div>

                  <div className="home-insight-meta">
                    <div className="home-insight-row">
                      <span className="home-insight-label">
                        Total quizzes
                      </span>
                      <span className="home-insight-value">
                        {metrics.totalQuizzes}
                      </span>
                    </div>
                    <div className="home-insight-row">
                      <span className="home-insight-label">
                        Questions answered
                      </span>
                      <span className="home-insight-value">
                        {metrics.totalQuestions}
                      </span>
                    </div>
                    <div className="home-insight-row">
                      <span className="home-insight-label">
                        Correct answers
                      </span>
                      <span className="home-insight-value">
                        {metrics.totalCorrect}
                      </span>
                    </div>
                    {bestSubject && (
                      <div className="home-insight-row">
                        <span className="home-insight-label">
                          Best subject
                        </span>
                        <span className="home-insight-value">
                          {bestSubject.subject} · {bestPercent}% (
                          {bestSubject.attempts} attempts)
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Subject-wise bars (optional, same as pehle) */}
                {topSubjects.length > 0 && (
                  <div className="metrics-chart">
                    <div className="metrics-chart-title">
                      Subject-wise accuracy
                    </div>
                    <div className="metrics-chart-sub">
                      Based on your quiz history
                    </div>
                    {topSubjects.map((s) => (
                      <div className="metrics-row" key={s.subject}>
                        <div className="metrics-label">{s.subject}</div>
                        <div className="metrics-bar-wrapper">
                          <div className="metrics-bar-outer">
                            <div
                              className="metrics-bar-inner"
                              style={{ width: `${s.avgPercent || 0}%` }}
                            />
                          </div>
                          <div className="metrics-bar-value">
                            {s.avgPercent || 0}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="home-insight-footer">
                  <span>
                    Data is calculated from your past quiz attempts stored in
                    MongoDB.
                  </span>
                  <button
                    type="button"
                    className="btn small btn-ghost"
                    onClick={() => navigate("/history")}
                  >
                    Open detailed history
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
