import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

function InstructorDashboard() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  // 🔒 allow only instructors
  useEffect(() => {
    if (!currentUser || currentUser.role !== "instructor") {
      alert("Please login as an instructor to view this page.");
      navigate("/login");
    }
  }, [currentUser, navigate]);

  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard | courses | gradebook | messages
  const [submissions, setSubmissions] = useState([]);

  const courses = [
    { icon: "📘", name: "DS – Section A", short: "40 students" },
    { icon: "🧮", name: "Probability & Stats", short: "35 students" },
  ];

  // load submissions from localStorage
  useEffect(() => {
    const stored = JSON.parse(
      localStorage.getItem("assignmentSubmissions") || "[]"
    ).map((s) => ({
      ...s,
      // default values if missing
      grade: s.grade ?? "",
      locked: !!s.locked,
    }));
    setSubmissions(stored);
  }, []);

  const latestSubmissions = useMemo(() => {
    const sorted = [...submissions].sort(
      (a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)
    );
    return sorted.slice(0, 5);
  }, [submissions]);

  const totalSubmissions = submissions.length;

  // 🔹 change grade (but not yet locked)
  const handleGradeChange = (index, newGrade) => {
    setSubmissions((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], grade: newGrade };
      localStorage.setItem("assignmentSubmissions", JSON.stringify(updated));
      return updated;
    });
  };

  // 🔹 save & lock grade (0–10 only, then cannot change)
  const handleSaveGrade = (index) => {
    setSubmissions((prev) => {
      const updated = [...prev];
      const row = updated[index];

      if (row.locked) {
        return prev; // already locked
      }

      const value = parseFloat(row.grade);
      if (isNaN(value) || value < 0 || value > 10) {
        alert("Please enter a valid grade between 0 and 10.");
        return prev;
      }

      updated[index] = { ...row, grade: value, locked: true };
      localStorage.setItem("assignmentSubmissions", JSON.stringify(updated));
      return updated;
    });
  };

  /* ---------------- SECTION RENDERERS ---------------- */

  const renderDashboard = () => (
    <section className="sd-grid">
      {/* Teaching courses */}
      <div className="sd-card">
        <h2 className="sd-card-title">My Teaching Courses</h2>
        <div className="sd-courses">
          {courses.map((c) => (
            <article className="sd-course-card" key={c.name}>
              <div className="sd-course-icon">{c.icon}</div>
              <p className="sd-course-name">{c.name}</p>
              <p className="sd-course-short">{c.short}</p>
              <button className="sd-btn-small">Open Course</button>
            </article>
          ))}
        </div>
      </div>

      {/* Recent activity from real submissions */}
      <div className="sd-card">
        <h2 className="sd-card-title">Recent Activity</h2>
        {totalSubmissions === 0 ? (
          <p className="sd-empty-text">No assignment submissions yet.</p>
        ) : (
          <ul className="sd-task-list">
            <li className="sd-task-item">
              <div>
                <p className="sd-task-name">Total submissions</p>
                <p className="sd-task-due">
                  {totalSubmissions} assignment
                  {totalSubmissions > 1 ? "s" : ""} received
                </p>
              </div>
              <span className="sd-task-arrow">📥</span>
            </li>

            {latestSubmissions.map((s, idx) => (
              <li className="sd-task-item" key={idx}>
                <div>
                  <p className="sd-task-name">{s.title}</p>
                  <p className="sd-task-due">
                    {s.studentName} • {s.course} •{" "}
                    {new Date(s.uploadedAt).toLocaleString()}
                  </p>
                </div>
                <span className="sd-task-arrow">➡️</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );

  const renderCourses = () => (
    <section className="sd-card">
      <h2 className="sd-card-title">My Courses</h2>
      <div className="sd-courses">
        {courses.map((c) => (
          <article className="sd-course-card" key={c.name}>
            <div className="sd-course-icon">{c.icon}</div>
            <p className="sd-course-name">{c.name}</p>
            <p className="sd-course-short">{c.short}</p>
            <button className="sd-btn-small">Open Course</button>
          </article>
        ))}
      </div>
    </section>
  );

  // ⭐ GRADEBOOK WITH DOWNLOAD + GRADE + SAVE
  const renderGradebook = () => (
    <section
      className="sd-card"
      style={{ minHeight: "60vh", display: "flex", flexDirection: "column" }}
    >
      <h2 className="sd-card-title">Assignment Submissions</h2>
      {submissions.length === 0 ? (
        <p className="sd-empty-text">No submissions yet.</p>
      ) : (
        <div
          className="gradebook-table-wrapper"
          style={{ flex: 1, overflowY: "auto" }}
        >
          <table className="gradebook-table" style={{ width: "100%" }}>
            <thead>
              <tr>
                <th>Student</th>
                <th>Course</th>
                <th>Assignment</th>
                <th>Year / Sem</th>
                <th>File</th>
                <th>Submitted At</th>
                <th>Grade (0–10)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s, idx) => {
                const locked = !!s.locked;
                return (
                  <tr key={idx}>
                    <td>{s.studentName}</td>
                    <td>{s.course}</td>
                    <td>{s.title}</td>
                    <td>
                      {s.yearLabel} • {s.semLabel}
                    </td>
                    <td>
                      {s.fileDataUrl ? (
                        <a href={s.fileDataUrl} download={s.fileName}>
                          Download
                        </a>
                      ) : (
                        s.fileName || "—"
                      )}
                    </td>
                    <td>{new Date(s.uploadedAt).toLocaleString()}</td>
                    <td>
                      <input
                        className="grade-input"
                        type="number"
                        min="0"
                        max="10"
                        step="0.5"
                        style={{ width: "70px", padding: "4px" }}
                        value={s.grade}
                        disabled={locked}
                        onChange={(e) =>
                          handleGradeChange(idx, e.target.value)
                        }
                        placeholder="0-10"
                      />
                    </td>
                    <td>
                      <button
                        className="sd-btn-small"
                        onClick={() => handleSaveGrade(idx)}
                        disabled={locked}
                      >
                        {locked ? "Saved" : "Save"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  const renderMessages = () => (
    <section className="sd-card">
      <h2 className="sd-card-title">Messages</h2>
      <p className="sd-empty-text">
        Messaging is not configured in this demo. You can use this section later
        for announcements or student queries.
      </p>
    </section>
  );

  /* ---------------- MAIN LAYOUT ---------------- */

  if (!currentUser || currentUser.role !== "instructor") {
    return null; // redirect handled by useEffect
  }

  return (
    <div className="student-dashboard">
      <div className="sd-layout">
        {/* Sidebar */}
        <aside className="sd-sidebar">
          <h3 className="sd-sidebar-title">Instructor Menu</h3>
          <ul className="sd-nav">
            <li
              className={
                "sd-nav-item " +
                (activeTab === "dashboard" ? "sd-nav-item--active" : "")
              }
              onClick={() => setActiveTab("dashboard")}
            >
              Dashboard
            </li>
            <li
              className={
                "sd-nav-item " +
                (activeTab === "courses" ? "sd-nav-item--active" : "")
              }
              onClick={() => setActiveTab("courses")}
            >
              My Courses
            </li>
            <li
              className={
                "sd-nav-item " +
                (activeTab === "gradebook" ? "sd-nav-item--active" : "")
              }
              onClick={() => setActiveTab("gradebook")}
            >
              Gradebook
            </li>
            <li
              className={
                "sd-nav-item " +
                (activeTab === "messages" ? "sd-nav-item--active" : "")
              }
              onClick={() => setActiveTab("messages")}
            >
              Messages
            </li>
          </ul>
        </aside>

        {/* Main */}
        <main className="sd-main">
          <section className="sd-banner">
            <h1 className="sd-banner-title">
              Welcome, {currentUser?.name || "Instructor"} 👋
            </h1>
            <p className="sd-banner-sub">
              Track your courses, assignments and student activity from this
              dashboard.
            </p>
          </section>

          {activeTab === "dashboard" && renderDashboard()}
          {activeTab === "courses" && renderCourses()}
          {activeTab === "gradebook" && renderGradebook()}
          {activeTab === "messages" && renderMessages()}
        </main>
      </div>
    </div>
  );
}

export default InstructorDashboard;
