// frontend/src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axiosInstance";

const DIFFICULTIES = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
];

const Dashboard = () => {
  const navigate = useNavigate();

  const [subjects, setSubjects] = useState([]);
  const [subjectsLoading, setSubjectsLoading] = useState(false);

  const [selectedSubject, setSelectedSubject] = useState("");
  const [customSubject, setCustomSubject] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("easy");
  const [numberOfQuestions, setNumberOfQuestions] = useState(5);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const effectiveSubject =
    selectedSubject === "custom" ? customSubject.trim() : selectedSubject;

  // 🔹 Load subjects from backend based on user's course + semester
  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        setSubjectsLoading(true);
        const { data } = await API.get("/quiz/subjects");
        // data: { course, semester, subjects: [...] }
        if (Array.isArray(data.subjects) && data.subjects.length > 0) {
          setSubjects(data.subjects);
        } else {
          // fallback generic subjects
          setSubjects([
            "Data Structures",
            "DBMS",
            "Operating Systems",
            "Computer Networks",
          ]);
        }
      } catch (err) {
        console.error("Error loading subjects:", err);
        // fallback in case API fails
        setSubjects([
          "Data Structures",
          "DBMS",
          "Operating Systems",
          "Computer Networks",
        ]);
      } finally {
        setSubjectsLoading(false);
      }
    };

    fetchSubjects();
  }, []);

  const handleSubjectClick = (subject) => {
    setError("");
    setSelectedSubject(subject);
    if (subject !== "custom") {
      setCustomSubject("");
    }
  };

  const handleDifficultyClick = (diff) => {
    setError("");
    setSelectedDifficulty(diff);
  };

  const handleQuestionsChange = (e) => {
    setError("");
    const val = parseInt(e.target.value, 10);
    if (isNaN(val)) {
      setNumberOfQuestions("");
    } else {
      setNumberOfQuestions(val);
    }
  };

  const handleStartQuiz = async () => {
    // basic validation
    if (!effectiveSubject) {
      setError("Please select or enter a subject.");
      return;
    }
    if (!selectedDifficulty) {
      setError("Please select a difficulty level.");
      return;
    }
    if (!numberOfQuestions || numberOfQuestions <= 0) {
      setError("Please enter a valid number of questions.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const payload = {
        subject: effectiveSubject,
        difficulty: selectedDifficulty,
        numQuestions: numberOfQuestions,
      };

      const { data } = await API.post("/quiz/start", payload);

      // localStorage for safety + refresh
      localStorage.setItem(
        "activeQuiz",
        JSON.stringify({ quizId: data.quizId, questions: data.questions })
      );

      // tum URL param use kar rahe ho, isko maintain rakha
      navigate(`/quiz/${data.quizId}`, {
        state: { quizId: data.quizId, questions: data.questions },
      });
    } catch (err) {
      console.error("Start quiz error:", err);
      setError(
        err?.response?.data?.message ||
          "Unable to start quiz. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-card">
      <div className="dashboard-header">
        <div className="dashboard-eyebrow">Quiz workspace</div>
        <h1 className="dashboard-title">Configure your quiz</h1>
        <p className="dashboard-subtitle">
          Choose a subject, difficulty and number of questions. We&apos;ll
          generate fresh MCQs for you.
        </p>
      </div>

      <div className="dashboard-grid">
        {/* LEFT: SUBJECT SELECTION */}
        <div>
          <div className="card-section-title">Select subject</div>

          {subjectsLoading && (
            <p className="helper-text" style={{ marginBottom: 8 }}>
              Loading subjects for your course & semester…
            </p>
          )}

          {!subjectsLoading && subjects.length === 0 && (
            <p className="helper-text" style={{ marginBottom: 8 }}>
              No subjects configured. Using generic CS subjects.
            </p>
          )}

          <div className="subject-grid">
            {subjects.map((subj) => {
              const isActive = selectedSubject === subj;
              return (
                <button
                  key={subj}
                  type="button"
                  className={
                    "subject-card " + (isActive ? "subject-card-active" : "")
                  }
                  onClick={() => handleSubjectClick(subj)}
                >
                  <div>
                    <div className="subject-card-title">{subj}</div>
                    <div className="subject-card-chip">Course subject</div>
                  </div>
                  <div className="subject-card-footer">
                    <span>Click to focus on this subject</span>
                    <div className="subject-card-icon">
                      {isActive ? "★" : "→"}
                    </div>
                  </div>
                </button>
              );
            })}

            {/* Custom / Other subject */}
            <button
              type="button"
              className={
                "subject-card " +
                (selectedSubject === "custom" ? "subject-card-active" : "")
              }
              onClick={() => handleSubjectClick("custom")}
            >
              <div>
                <div className="subject-card-title">Other / Custom</div>
                <div className="subject-card-chip">Any topic you want</div>
              </div>
              <div className="subject-card-footer">
                <span>Enter your own subject below</span>
                <div className="subject-card-icon">
                  {selectedSubject === "custom" ? "★" : "✎"}
                </div>
              </div>
            </button>
          </div>

          {selectedSubject === "custom" && (
            <div className="other-subject-wrapper">
              <div className="other-subject-label">Custom subject name</div>
              <input
                type="text"
                className="input"
                placeholder="e.g. Cloud Computing, AI, Machine Learning..."
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
              />
            </div>
          )}
        </div>

        {/* RIGHT: DIFFICULTY + QUESTION COUNT */}
        <div>
          <div className="card-section-title">Difficulty</div>
          <div className="chip-row" style={{ marginBottom: 14 }}>
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                className={
                  "chip " + (selectedDifficulty === d.id ? "active" : "")
                }
                onClick={() => handleDifficultyClick(d.id)}
              >
                {d.label}
              </button>
            ))}
          </div>

          <div className="card-section-title">Number of questions</div>
          <div style={{ maxWidth: 180 }}>
            <input
              type="number"
              min={1}
              max={50}
              className="input"
              value={numberOfQuestions}
              onChange={handleQuestionsChange}
              placeholder="e.g. 10"
            />
            <p className="helper-text" style={{ fontSize: 11, marginTop: 4 }}>
              Recommended: 5–20 questions for focused practice.
            </p>
          </div>

          {error && (
            <p className="error-text" style={{ marginTop: 8 }}>
              {error}
            </p>
          )}

          <div style={{ marginTop: 18 }}>
            <button
              className="btn btn-primary"
              type="button"
              onClick={handleStartQuiz}
              disabled={loading}
            >
              {loading ? "Preparing your quiz…" : "Start quiz"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
