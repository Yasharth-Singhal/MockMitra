import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Quiz from "./pages/Quiz";
import Result from "./pages/Result";
import History from "./pages/History";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Profile from "./pages/Profile";


const App = () => {
  return (
    <div className="app-root">
      <Navbar />
      <main className="main-container">
        <Routes>
          {/* Public pages */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />


          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />


          {/* Protected pages */}
          <Route
            path="/quiz-workspace"
            element={
              <ProtectedRoute>
                <div className="page-card">
                  <Dashboard />
                </div>
              </ProtectedRoute>
            }
          />

          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <div className="page-card">
                  <History />
                </div>
              </ProtectedRoute>
            }
          />

          <Route
            path="/quiz/:quizId"
            element={
              <ProtectedRoute>
                <div className="page-card">
                  <Quiz />
                </div>
              </ProtectedRoute>
            }
          />

          <Route
            path="/result/:quizId"
            element={
              <ProtectedRoute>
                <div className="page-card">
                  <Result />
                </div>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </div>
  );
};

export default App;
