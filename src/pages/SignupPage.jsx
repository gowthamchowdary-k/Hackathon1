import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function SignupPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [role, setRole] = useState("student"); // 👈 NEW: dynamic role
  const [program, setProgram] = useState("");
  const [batch, setBatch] = useState("");

  const [batchList, setBatchList] = useState([]);

  const programList = [
    { code: "CSE", name: "Computer Science and Engineering (CSE)" },
    { code: "AI&DS", name: "Artificial Intelligence and Data Science (AI&DS)" },
    { code: "AI&ML", name: "Artificial Intelligence and Machine Learning (AI&ML)" },
    { code: "IT", name: "Information Technology (IT)" },
    { code: "ECE", name: "Electronics and Communication Engineering (ECE)" },
    { code: "EEE", name: "Electrical and Electronics Engineering (EEE)" },
  ];

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("lmsBatches") || "[]");

    if (stored.length === 0) {
      const defaults = ["2021", "2022", "2023", "2024", "2025"];
      localStorage.setItem("lmsBatches", JSON.stringify(defaults));
      setBatchList(defaults);
    } else {
      setBatchList(stored);
    }
  }, []);

  const handleSignup = (e) => {
    e.preventDefault();

    // 🔹 Only validate program & batch for students
    if (role === "student" && (!program || !batch)) {
      alert("Please select Program and Batch");
      return;
    }

    const users = JSON.parse(localStorage.getItem("lmsUsers") || "[]");
    const exists = users.some((u) => u.email === email);

    if (exists) {
      alert("User already exists. Please login.");
      navigate("/login");
      return;
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      password,
      role,
      program: role === "student" ? program : null,
      batch: role === "student" ? batch : null,
      subjectsPlan: role === "student" ? {} : null,
    };

    users.push(newUser);
    localStorage.setItem("lmsUsers", JSON.stringify(users));

    alert("Signup successful! Please login.");
    navigate("/login");
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <div className="auth-logo-row">
          <div className="auth-logo-circle"></div>
          <span className="auth-logo-text"></span>
        </div>

        <h2 className="auth-title">Create Account ✨</h2>
        <p className="auth-subtitle">
          Register to access your personalised LMS space.
        </p>

        <form className="auth-form" onSubmit={handleSignup}>
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <input
              className="input-field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
          </div>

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
              placeholder="Create a password"
              required
            />
          </div>

          {/* 🔹 ROLE SELECTION */}
          <div className="input-group">
            <label className="input-label">Role</label>
            <select
              className="input-field"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            >
              <option value="student">Student</option>
              <option value="instructor">Instructor</option>
              <option value="creator">Content Creator</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          {/* 🔹 SHOW ONLY IF STUDENT */}
          {role === "student" && (
            <>
              <div className="input-group">
                <label className="input-label">Program</label>
                <select
                  className="input-field"
                  value={program}
                  onChange={(e) => setProgram(e.target.value)}
                  required
                >
                  <option value="">-- Select Program --</option>
                  {programList.map((p) => (
                    <option key={p.code} value={p.code}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label className="input-label">Batch (Admission Year)</label>
                <select
                  className="input-field"
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  required
                >
                  <option value="">-- Select Batch --</option>
                  {batchList.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          <button type="submit" className="auth-btn">Signup</button>
        </form>

        <div className="auth-footer">
          Already have an account?{" "}
          <span className="auth-link" onClick={() => navigate("/login")}>
            Login
          </span>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;
