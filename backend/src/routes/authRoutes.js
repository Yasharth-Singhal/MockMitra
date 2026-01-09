// backend/routes/authRoutes.js
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { protect } from "../middleware/authMiddleware.js";
import { buildSubjectsFromCourse } from "../utils/subjectHelper.js";

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      course,
      semester,
      academicYear,
    } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required" });

    const normalizedEmail = email.trim().toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing)
      return res.status(400).json({ message: "Email already registered" });

    const finalCourse = course || "MCA";
    const finalSemester = Number(semester) || 1;

    // 🔹 Course + sem ke basis pe subjects build karo
    const subjects = buildSubjectsFromCourse(finalCourse, finalSemester);

    // Raw password de, hashing pre-save hook karega
    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      course: finalCourse,
      semester: finalSemester,
      academicYear: academicYear || "",
      subjects,
    });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      course: user.course,
      semester: user.semester,
      academicYear: user.academicYear,
      subjects: user.subjects,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error("Register error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    let { email, password } = req.body;
    email = email?.trim().toLowerCase();
    console.log("Login attempt:", { email, password });

    const user = await User.findOne({ email });
    console.log("User found:", user);
    if (!user)
      return res.status(400).json({ message: "Invalid email or password" });

    const match = await bcrypt.compare(password, user.password);
    console.log("Password match:", match);
    if (!match)
      return res.status(400).json({ message: "Invalid email or password" });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      course: user.course,
      semester: user.semester,
      academicYear: user.academicYear,
      subjects: user.subjects,
      token: generateToken(user._id),
    });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// CURRENT USER DETAILS
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.error("Me error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});

// UPDATE PROFILE (course, semester, year, name) + subjects sync
router.put("/profile", protect, async (req, res) => {
  try {
    const { course, semester, academicYear, name } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (name) user.name = name;

    if (course) user.course = course;
    if (semester) user.semester = Number(semester) || user.semester;
    if (academicYear !== undefined) user.academicYear = academicYear;

    // 🔹 Har profile update ke baad subjects recompute
    const finalCourse = user.course;
    const finalSem = user.semester;
    user.subjects = buildSubjectsFromCourse(finalCourse, finalSem);

    await user.save();

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      course: user.course,
      semester: user.semester,
      academicYear: user.academicYear,
      subjects: user.subjects,
    });
  } catch (err) {
    console.error("Profile update error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
});
router.post("/contact", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: "All fields are required." });
    }

    // Abhi simple version: sirf console pe log kar do / future me DB ya email
    console.log("📩 New contact message received:");
    console.log("Name   :", name);
    console.log("Email  :", email);
    console.log("Subject:", subject);
    console.log("Message:", message);

    // Yahan baad me nodemailer ya DB insert add kar sakte ho
    return res.status(200).json({
      message: "Your message has been delivered 🚀",
    });
  } catch (err) {
    console.error("Contact form error:", err);
    return res.status(500).json({
      message: "Server error while sending your message.",
    });
  }
});

export default router;
