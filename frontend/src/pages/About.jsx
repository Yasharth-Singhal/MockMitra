// frontend/src/pages/About.jsx
import React from "react";

const About = () => {
  return (
    <div className="page-card">
      <div className="hero">
        <h1 className="hero-title">About Smart Quiz Studio</h1>
        <p className="hero-subtitle">
          Smart Quiz Studio is a subject-focused quiz platform designed to help
          students practice technical concepts with AI-generated questions and
          track their performance over time.
        </p>
      </div>

      {/* High-level overview */}
      <section className="section-block">
        <h2 className="section-title">What this project does</h2>
        <div className="about-grid">
          <div className="about-card">
            <h3>AI-based quiz generation</h3>
            <p>
              Based on the subject and difficulty selected by the user, the
              system generates multiple-choice questions using AI. Each quiz
              includes options, correct answers, and explanations.
            </p>
          </div>

          <div className="about-card">
            <h3>Subject-wise performance tracking</h3>
            <p>
              Every quiz attempt is stored with the subject, score, difficulty,
              and time. A user can see their performance summary subject-wise
              and review their quiz history later.
            </p>
          </div>

          <div className="about-card">
            <h3>Clean, minimal interface</h3>
            <p>
              The UI is intentionally simple and distraction-free so that the
              focus stays on concepts, not on flashy colors. Light and dark
              themes are supported.
            </p>
          </div>
        </div>
      </section>

      {/* Features & workflow */}
      <section className="section-block">
        <h2 className="section-title">Core features</h2>
        <div className="about-grid">
          <div className="about-card">
            <h3>User accounts</h3>
            <ul>
              <li>Secure login and registration</li>
              <li>Each user has their own quiz history</li>
              <li>Last attempted quiz is shown on the home page</li>
            </ul>
          </div>

          <div className="about-card">
            <h3>Quiz workspace</h3>
            <ul>
              <li>Select subject (pre-defined or custom)</li>
              <li>Choose difficulty and number of questions</li>
              <li>Answer questions one by one with progress tracking</li>
            </ul>
          </div>

          <div className="about-card">
            <h3>History and insights</h3>
            <ul>
              <li>Subject-wise average and best score</li>
              <li>Filter attempts by subject</li>
              <li>See when the user last attempted a quiz</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Tech stack */}
      <section className="section-block">
        <h2 className="section-title">Technology stack</h2>
        <div className="about-grid">
          <div className="about-card">
            <h3>Frontend</h3>
            <ul>
              <li>React (Vite) for SPA architecture</li>
              <li>Custom CSS for light/dark theme and layout</li>
              <li>Axios for API communication</li>
            </ul>
          </div>

          <div className="about-card">
            <h3>Backend</h3>
            <ul>
              <li>Node.js with Express</li>
              <li>JWT-based authentication</li>
              <li>REST APIs for auth, quiz, history, and summary</li>
            </ul>
          </div>

          <div className="about-card">
            <h3>Database & AI</h3>
            <ul>
              <li>MongoDB for user and quiz storage</li>
              <li>Quiz questions generated using AI APIs</li>
              <li>Quiz history stored per user and per subject</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
