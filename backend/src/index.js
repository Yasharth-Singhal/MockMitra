// server.js
import 'dotenv/config';
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";

// DB connect
connectDB();

const app = express();

// ---------- MIDDLEWARES ---------- //

// CORS – allow frontend
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173", // Vite default
    credentials: true,
  })
);

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------- HEALTHCHECK ---------- //

app.get("/", (req, res) => {
  res.send("API is running...");
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// ---------- ROUTES ---------- //

app.use("/api/auth", authRoutes);
app.use("/api/quiz", quizRoutes);

// ---------- 404 HANDLER ---------- //

app.use((req, res, next) => {
  res.status(404).json({
    message: `Route ${req.originalUrl} not found`,
  });
});

// ---------- ERROR HANDLER (BASIC) ---------- //

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);

  const statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    message: err.message || "Server error",
    // stack sirf development me
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
});

// ---------- SERVER START ---------- //

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
});
