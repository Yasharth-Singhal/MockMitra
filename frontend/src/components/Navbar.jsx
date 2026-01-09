import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userString = localStorage.getItem("user");
  const user = userString ? JSON.parse(userString) : null;

  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return "light";
    return localStorage.getItem("theme") || "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  const isAuthPage =
    location.pathname === "/login" || location.pathname === "/register";

  const themeIcon = theme === "dark" ? "🌙" : "☀️";
  const themeLabel = theme === "dark" ? "Dark" : "Light";

  const navLinkClass = ({ isActive }) =>
    "nav-link-pill" + (isActive ? " nav-link-pill-active" : "");

  return (
    <header className="navbar">
      <div className="navbar-inner">
        {/* LEFT: Logo + nav links */}
        <div className="nav-left">
          <button
            onClick={() => navigate("/")}
            style={{
              border: "none",
              background: "transparent",
              padding: 0,
              display: "flex",
              alignItems: "center",
              gap: 12,
              cursor: "pointer",
            }}
          >
            <div className="brand-mark">Q</div>
            <div className="brand-text">
              <span>AI POWERED</span>
              <span>Smart Quiz Studio</span>
            </div>
          </button>

          <nav className="nav-links">
            <NavLink to="/" className={navLinkClass} end>
              Home
            </NavLink>

            {user && (
              <>
                <NavLink to="/quiz-workspace" className={navLinkClass}>
                  Quiz
                </NavLink>
                <NavLink to="/history" className={navLinkClass}>
                  History
                </NavLink>
              </>
            )}

            <NavLink to="/about" className={navLinkClass}>
              About
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>
        </div>

        {/* RIGHT: Theme toggle + user + auth buttons */}
        <div className="nav-right">
          <button type="button" className="theme-toggle" onClick={toggleTheme}>
            <span>{themeIcon}</span>
            <span>{themeLabel}</span>
          </button>

          {user && !isAuthPage && (
            <div
              className="user-chip"
              onClick={() => navigate("/profile")}
              style={{ cursor: "pointer" }}
              title="View profile"
            >
              <div className="user-avatar">
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <span>{user.name}</span>
            </div>
          )}

          {user ? (
            <button className="btn btn-ghost" onClick={handleLogout}>
              Logout
            </button>
          ) : !isAuthPage ? (
            <>
              <Link to="/login">
                <button className="btn btn-ghost">Login</button>
              </Link>
              <Link to="/register">
                <button className="btn btn-primary">Sign up</button>
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
