// frontend/src/pages/Contact.jsx
import React, { useState } from "react";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setStatus({ type: "", text: "" });

      // 🔹 Build FormData for Web3Forms
      const formDataToSend = new FormData();
      formDataToSend.append("access_key", "a5da0511-8be9-4c6c-bc8c-862adf74a557");
      formDataToSend.append("subject", "QuizMitra User Request");
      formDataToSend.append("name", formData.name);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("Course-subject", formData.subject);
      formDataToSend.append("message", formData.message);

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formDataToSend,
      });

      const data = await response.json();

      if (data.success) {
        setStatus({
          type: "success",
          text: "Your message has been delivered 🚀",
        });
        setFormData({ name: "", email: "", subject: "", message: "" });
      } else {
        setStatus({
          type: "error",
          text: "Oops! Something went sideways ❌ Try again later.",
        });
        console.error("Web3Forms error:", data);
      }
    } catch (err) {
      console.error("Contact form error:", err);
      setStatus({
        type: "error",
        text: "Oops! Something went sideways ❌ Try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-card main-container">
      <div className="hero text-center" style={{ marginBottom: 14 }}>
        <h1 className="hero-title">Contact Us</h1>
        <p className="hero-subtitle">
          Got feedback or doubts? Shoot a message, we got your back.
        </p>
      </div>

      {/* Grid Layout: Form + Details */}
      <div className="contact-layout">
        {/* LEFT → Contact Form */}
        <div className="contact-card">
          <div className="contact-card-title">Send us a message</div>
          <form onSubmit={handleSubmit} className="form">
            <div className="form-row">
              <label className="label">Name</label>
              <input
                className="input"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your good name"
                required
              />
            </div>

            <div className="form-row">
              <label className="label">Email</label>
              <input
                className="input"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
                required
              />
            </div>

            <div className="form-row">
              <label className="label">Subject</label>
              <input
                className="input"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Topic (e.g. OS, DBMS, AI…)"
                required
              />
            </div>

            <div className="form-row">
              <label className="label">Message</label>
              <textarea
                className="input"
                name="message"
                value={formData.message}
                onChange={handleChange}
                rows="5"
                placeholder="Type your message here…"
                required
              />
            </div>

            <button
              className="btn btn-primary small"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sending…" : "Send Message"}
            </button>

            {status.text && (
              <p
                className={
                  status.type === "success" ? "helper-text" : "error-text"
                }
                style={{ fontSize: 12 }}
              >
                {status.text}
              </p>
            )}
          </form>
        </div>

        {/* RIGHT → My Details */}
        <div className="contact-card">
          <div
            className="contact-card-title"
            style={{ marginBottom: 10 }}
          >
            My Profile & Project Snapshot
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div className="user-avatar">Y</div>
            <div>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: 15,
                  color: "var(--text-main)",
                }}
              >
                Yasharth Singhal
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "var(--text-muted)",
                }}
              >
                MCA Student • MERN Developer
              </div>
            </div>
          </div>

          <div className="contact-card-row">
            <span>📧 Email</span>
            <strong className="helper-text">
              yasharth.24m0141059@abes.ac.in
            </strong>
          </div>

          <div className="contact-card-row">
            <span>📱 Phone</span>
            <strong className="helper-text">+91 97202-77774</strong>
          </div>

          <div className="contact-card-row">
            <span>💼 Project</span>
            <strong className="helper-text">
              Smart Quiz Studio (AI Powered)
            </strong>
          </div>

          <div className="contact-card-row">
            <span>🧠 Tech Stack</span>
            <strong className="helper-text">
              HTML • CSS • React • Node • MongoDB
            </strong>
          </div>

          <div className="contact-card-row">
            <span>⏱ Last Update</span>
            <strong className="helper-text">
              27 Nov 2025 • 08:45 PM
            </strong>
          </div>

          <div className="contact-card-row">
            <span>🌍 Location</span>
            <strong className="helper-text">India (UTC+5:30)</strong>
          </div>

          <div className="contact-card-row">
            <span>🎯 Goal</span>
            <strong className="helper-text">
              Concept mastery + placements grind
            </strong>
          </div>

          <div
            style={{
              marginTop: 12,
              fontSize: 12,
              color: "var(--text-muted)",
              lineHeight: 1.6,
            }}
          >
            Built this platform to make study sessions smarter, interactive and
            score-trackable with AI generated MCQs. Planning to deploy with
            failover routing and analytics layer next.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
