// frontend/src/pages/Register.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../api/axiosInstance";

const Register = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    course: "MCA",
    semester: "1",
    academicYear: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Extra safety: manual validation
    if (!form.name.trim()) {
      setError("Name is required.");
      setLoading(false);
      return;
    }
    if (!form.email.trim()) {
      setError("Email is required.");
      setLoading(false);
      return;
    }
    if (!form.password || form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }
    if (!form.course.trim()) {
      setError("Course is required.");
      setLoading(false);
      return;
    }
    if (!form.semester) {
      setError("Semester is required.");
      setLoading(false);
      return;
    }
    if (!form.academicYear.trim()) {
      setError("Academic year is required.");
      setLoading(false);
      return;
    }

    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        course: form.course.trim(),
        semester: Number(form.semester) || 1,
        academicYear: form.academicYear.trim(),
      };

      const { data } = await API.post("/auth/register", payload);
      localStorage.setItem("user", JSON.stringify(data));
      navigate("/quiz-workspace");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="page-card auth-card">
        <div className="form-title">Create your account</div>
        <div className="form-subtitle">
          Spin up an AI-style quiz workspace in a few clicks.
        </div>

        {error && <div className="error-text">{error}</div>}

        <form className="form" onSubmit={handleSubmit}>
          {/* Name */}
          <div className="form-row">
            <label className="label" htmlFor="name">
              Full name <span style={{ color: "#b91c1c" }}>*</span>
            </label>
            <input
              id="name"
              name="name"
              className="input"
              placeholder="Yasharth Singhal"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email */}
          <div className="form-row">
            <label className="label" htmlFor="email">
              Email <span style={{ color: "#b91c1c" }}>*</span>
            </label>
            <input
              id="email"
              name="email"
              className="input"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* Password */}
          <div className="form-row">
            <label className="label" htmlFor="password">
              Password <span style={{ color: "#b91c1c" }}>*</span>
            </label>
            <input
              id="password"
              name="password"
              className="input"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
            />
            <span className="helper-text">
              Use at least 6 characters to keep it safe.
            </span>
          </div>

          {/* Course */}
          <div className="form-row">
            <label className="label" htmlFor="course">
              Course <span style={{ color: "#b91c1c" }}>*</span>
            </label>
            <select
              id="course"
              name="course"
              className="input"
              value={form.course}
              onChange={handleChange}
              required
            >
              <option value="MCA">MCA</option>
              <option value="BCA">BCA</option>
              <option value="B.Tech (CSE)">B.Tech (CSE)</option>
              <option value="B.Sc (CS)">B.Sc (CS)</option>
              <option value="Other">Other</option>
            </select>
            <span className="helper-text">
              We&apos;ll use this to suggest relevant subjects.
            </span>
          </div>

          {/* Semester */}
          <div className="form-row">
            <label className="label" htmlFor="semester">
              Semester <span style={{ color: "#b91c1c" }}>*</span>
            </label>
            <select
              id="semester"
              name="semester"
              className="input"
              value={form.semester}
              onChange={handleChange}
              required
            >
              <option value="1">1st Semester</option>
              <option value="2">2nd Semester</option>
              <option value="3">3rd Semester</option>
              <option value="4">4th Semester</option>
              <option value="5">5th Semester</option>
              <option value="6">6th Semester</option>
            </select>
            <span className="helper-text">
              Subjects on the quiz page will adapt to this.
            </span>
          </div>

          {/* Academic Year */}
          <div className="form-row">
            <label className="label" htmlFor="academicYear">
              Academic year <span style={{ color: "#b91c1c" }}>*</span>
            </label>
            <input
              id="academicYear"
              name="academicYear"
              className="input"
              placeholder="e.g. 2024-2026"
              value={form.academicYear}
              onChange={handleChange}
              required
            />
            <span className="helper-text">
              This will be shown in your profile and reports.
            </span>
          </div>

          <button
            className="btn btn-primary"
            type="submit"
            disabled={loading}
            style={{ marginTop: 6 }}
          >
            {loading ? "Creating account..." : "Sign up & start quizzing"}
          </button>
        </form>

        <div style={{ marginTop: 14 }}>
          <span className="helper-text">
            Already have an account?{" "}
            <Link to="/login" style={{ color: "var(--accent)" }}>
              Log in
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Register;
