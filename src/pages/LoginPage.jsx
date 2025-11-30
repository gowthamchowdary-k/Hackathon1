import { useState } from "react";
import { useNavigate } from "react-router-dom";

function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    const users = JSON.parse(localStorage.getItem("lmsUsers") || "[]");
    const user = users.find((u) => u.email === email);

    if (!user) {
      alert("User not found. Please sign up first.");
      return;
    }

    if (user.password !== password) {
      alert("Incorrect password.");
      return;
    }

    localStorage.setItem("currentUser", JSON.stringify(user));

    const roleToPath = {
      admin: "/admin",
      instructor: "/instructor",
      student: "/student",
      creator: "/creator",
    };

    navigate(roleToPath[user.role] || "/student");
  };

  return (
    <>
      {/* 🔹 TOP WHITE HEADER BAR */}
      <div
        style={{
          width: "100%",
          background: "white",
          padding: "12px 0",
          textAlign: "center",
          fontSize: "22px",
          fontWeight: "600",
          color: "#1e3a8a", // blue
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 1000,
        }}
      >
        GLMS (Global Learning Management System)
      </div>

      {/* 🔹 LOGIN BACKGROUND SECTION */}
      <div
        className="auth-wrapper"
        style={{
          backgroundImage: "url('/img1.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          minHeight: "100vh",
          paddingTop: "100px",
        }}
      >
        {/* 🔹 LOGIN CARD (moved 2cm up) */}
        <div
          className="auth-card"
          style={{
            marginTop: "-4cm",
                 // ⭐ moves login box 2cm up
          }}
        >
          <div className="auth-logo-row">
            <div className="auth-logo-circle"></div>
            <span className="auth-logo-text"></span>
          </div>

          <h2 className="auth-title">Welcome Back 👋</h2>
          <p className="auth-subtitle">
            Login to continue your learning journey.
          </p>

          <form className="auth-form" onSubmit={handleLogin}>
            <div className="input-group">
              <label className="input-label">Email</label>
              <input
                className="input-field"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>

            <div className="input-group">
              <label className="input-label">Password</label>
              <input
                className="input-field"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>

            <button type="submit" className="auth-btn">
              Login
            </button>
          </form>

          <div className="auth-footer">
            Don&apos;t have an account?{" "}
            <span className="auth-link" onClick={() => navigate("/signup")}>
              Signup
            </span>
          </div>
        </div>
      </div>
    </>
  );
}

export default LoginPage;
