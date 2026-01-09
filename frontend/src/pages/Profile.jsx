// frontend/src/pages/Profile.jsx
import React, { useEffect, useState } from "react";
import API from "../api/axiosInstance";

const KNOWN_COURSES = ["MCA", "BCA", "B.Tech (CSE)", "B.Sc (CS)"];

const Profile = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    course: "",
    semester: "",
    academicYear: "",
  });

  const [initialForm, setInitialForm] = useState(null);
  const [customCourse, setCustomCourse] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load current user details
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");
        const { data } = await API.get("/auth/me");

        const rawCourse = data.course || "MCA";
        let courseValue = rawCourse;
        let customCourseValue = "";

        if (!KNOWN_COURSES.includes(rawCourse)) {
          courseValue = "Other";
          customCourseValue = rawCourse;
        }

        const loaded = {
          name: data.name || "",
          email: data.email || "",
          course: courseValue,
          semester: String(data.semester || 1),
          academicYear: data.academicYear || "",
        };

        setForm(loaded);
        setInitialForm(loaded);
        setCustomCourse(customCourseValue);
      } catch (err) {
        console.error("Profile load error:", err);
        setError(
          err?.response?.data?.message ||
            "Unable to load profile. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    if (!isEditing) return;
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
    setSuccess("");
  };

  const handleCustomCourseChange = (e) => {
    if (!isEditing) return;
    setCustomCourse(e.target.value);
    setError("");
    setSuccess("");
  };

  const handleEditClick = () => {
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    if (initialForm) {
      setForm(initialForm);
      const rawCourse = initialForm.course;
      setCustomCourse(
        !KNOWN_COURSES.includes(rawCourse || "") ? rawCourse || "" : ""
      );
    }
    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isEditing) return;

    // Manual validation – sab mandatory
    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!form.course.trim()) {
      setError("Course is required.");
      return;
    }
    if (form.course === "Other" && !customCourse.trim()) {
      setError("Please enter your custom course name.");
      return;
    }
    if (!form.semester) {
      setError("Semester is required.");
      return;
    }
    if (!form.academicYear.trim()) {
      setError("Academic year is required.");
      return;
    }

    setError("");
    setSuccess("");
    setSaving(true);

    try {
      let finalCourse = form.course;
      if (form.course === "Other") {
        finalCourse = customCourse.trim();
      }

      const payload = {
        name: form.name.trim(),
        course: finalCourse,
        semester: Number(form.semester) || 1,
        academicYear: form.academicYear.trim(),
      };

      const { data } = await API.put("/auth/profile", payload);

      const updatedForm = {
        name: data.name || "",
        email: data.email || form.email,
        course: KNOWN_COURSES.includes(data.course) ? data.course : "Other",
        semester: String(data.semester || 1),
        academicYear: data.academicYear || "",
      };

      setForm(updatedForm);
      setInitialForm(updatedForm);
      setCustomCourse(
        KNOWN_COURSES.includes(data.course) ? "" : data.course || ""
      );

      // localStorage user update
      try {
        const stored = localStorage.getItem("user");
        if (stored) {
          const parsed = JSON.parse(stored);
          const updatedUser = {
            ...parsed,
            name: data.name,
            course: data.course,
            semester: data.semester,
            academicYear: data.academicYear,
          };
          localStorage.setItem("user", JSON.stringify(updatedUser));
        }
      } catch (e) {
        console.warn("Failed to update localStorage user:", e);
      }

      setSuccess("Profile updated successfully.");
      setIsEditing(false);
    } catch (err) {
      console.error("Profile update error:", err);
      setError(
        err?.response?.data?.message ||
          "Unable to update profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page-card">
        <p className="helper-text">Loading your profile…</p>
      </div>
    );
  }

  return (
    <div className="page-card">
      <div className="dashboard-header">
        <div className="dashboard-eyebrow">Profile</div>
        <h1 className="dashboard-title">Your academic profile</h1>
        <p className="dashboard-subtitle">
          View and manage your course, semester and academic year. Quiz
          subjects are personalised based on these details.
        </p>
      </div>

      <div
        className="contact-card"
        style={{ maxWidth: 520, marginTop: 10, paddingBottom: 16 }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 8,
            alignItems: "center",
            marginBottom: 6,
          }}
        >
          <div>
            <div className="contact-card-title">Profile details</div>
            <div className="contact-card-sub">
              {isEditing
                ? "Editing mode – update your details and save."
                : "Read-only mode – click Edit to modify your details."}
            </div>
          </div>
          {!isEditing && (
            <button
              type="button"
              className="btn small btn-primary"
              onClick={handleEditClick}
            >
              Edit profile
            </button>
          )}
        </div>

        {error && (
          <div className="error-text" style={{ marginBottom: 6 }}>
            {error}
          </div>
        )}
        {success && (
          <div className="success-text" style={{ marginBottom: 6 }}>
            {success}
          </div>
        )}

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
              value={form.name}
              onChange={handleChange}
              disabled={!isEditing}
              required={isEditing}
            />
          </div>

          {/* Email (read-only) */}
          <div className="form-row">
            <label className="label" htmlFor="email">
              Email
            </label>
            <input
              id="email"
              name="email"
              className="input"
              value={form.email}
              disabled
            />
            <span className="helper-text">
              Email is fixed for this account.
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
              disabled={!isEditing}
              required={isEditing}
            >
              <option value="MCA">MCA</option>
              <option value="BCA">BCA</option>
              <option value="B.Tech (CSE)">B.Tech (CSE)</option>
              <option value="B.Sc (CS)">B.Sc (CS)</option>
              <option value="Other">Other</option>
            </select>
            <span className="helper-text">
              We&apos;ll use this to suggest subjects on the quiz page.
            </span>
          </div>

          {/* Custom course when "Other" selected */}
          {form.course === "Other" && (
            <div className="form-row">
              <label className="label" htmlFor="customCourse">
                Custom course name{" "}
                <span style={{ color: "#b91c1c" }}>*</span>
              </label>
              <input
                id="customCourse"
                name="customCourse"
                className="input"
                placeholder="e.g. M.Sc (CS), Diploma in IT..."
                value={customCourse}
                onChange={handleCustomCourseChange}
                disabled={!isEditing}
                required={isEditing}
              />
              <span className="helper-text">
                This value will be stored as your course.
              </span>
            </div>
          )}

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
              disabled={!isEditing}
              required={isEditing}
            >
              <option value="1">1st Semester</option>
              <option value="2">2nd Semester</option>
              <option value="3">3rd Semester</option>
              <option value="4">4th Semester</option>
              <option value="5">5th Semester</option>
              <option value="6">6th Semester</option>
            </select>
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
              disabled={!isEditing}
              required={isEditing}
            />
          </div>

          {isEditing && (
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <button
                className="btn btn-primary"
                type="submit"
                disabled={saving}
              >
                {saving ? "Saving…" : "Save changes"}
              </button>
              <button
                className="btn btn-ghost"
                type="button"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Profile;
