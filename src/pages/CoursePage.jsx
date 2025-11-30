import { useLocation, useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";

function CoursePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  const { subjectName, yearLabel, semLabel } = location.state || {};

  // If user somehow comes directly to /course without state
  if (!subjectName) {
    return (
      <div className="app-root">
        <div className="auth-card">
          <h2 className="auth-title">No Course Selected</h2>
          <p className="auth-subtitle">
            Please go to your Student Dashboard and choose a subject to view its
            course details.
          </p>
          <button className="btn-primary" onClick={() => navigate("/student")}>
            Go to Student Dashboard
          </button>
        </div>
      </div>
    );
  }

  // ----- Dummy course meta based on subject -----
  const courseCode = useMemo(() => {
    if (!subjectName) return "COURSE-001";
    const prefix = subjectName
      .split(" ")
      .map((w) => w[0])
      .join("")
      .toUpperCase()
      .slice(0, 4);
    return `${prefix}-2025`;
  }, [subjectName]);

  const instructorName = "Prof. A. Kumar";
  const credits = 4;

  // ----- Modules -----
  const baseModules = [
    "Overview & Fundamentals",
    "Core Concepts and Theory",
    "Hands-on Practice / Lab",
    "Advanced Topics & Use Cases",
    "Revision & Exam Preparation",
  ];

  const [completedModules, setCompletedModules] = useState([]);

  const toggleModuleCompletion = (index) => {
    setCompletedModules((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const progressPercent = useMemo(() => {
    if (baseModules.length === 0) return 0;
    return Math.round((completedModules.length / baseModules.length) * 100);
  }, [completedModules, baseModules.length]);

  // ----- Assignments -----
  const [assignments, setAssignments] = useState([
    {
      id: 1,
      title: "Assignment 1: Basics & Concepts",
      due: "Due in 3 days",
      submitted: false,
    },
    {
      id: 2,
      title: "Assignment 2: Problem Solving / Mini Project",
      due: "Due in 10 days",
      submitted: false,
    },
  ]);

  const toggleAssignmentSubmit = (id) => {
    setAssignments((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, submitted: !a.submitted } : a
      )
    );
  };

  // ----- Doubts / Q&A -----
  const [newDoubt, setNewDoubt] = useState("");
  const [doubts, setDoubts] = useState([]);

  const handleAddDoubt = () => {
    const trimmed = newDoubt.trim();
    if (!trimmed) return;
    setDoubts((prev) => [
      ...prev,
      {
        id: Date.now(),
        text: trimmed,
      },
    ]);
    setNewDoubt("");
  };

  // ----- Resources -----
  const resources = [
    {
      label: "Lecture Notes (PDF)",
      hint: "Sample notes link (placeholder)",
      href: "https://www.geeksforgeeks.org",
    },
    {
      label: "Concept Video (YouTube)",
      hint: "External resource for deeper learning",
      href: "https://www.youtube.com",
    },
    {
      label: "Reference – NPTEL",
      hint: "Academic level content",
      href: "https://nptel.ac.in/",
    },
  ];

  // ----- Announcements -----
  const announcements = [
    "Quiz scheduled next week based on Unit 1 & 2.",
    "Lab evaluation will be based on last two experiments.",
    "Project idea discussion in the upcoming class.",
  ];

  // ----- Mini Gradebook (static demo) -----
  const gradeItems = [
    { component: "Assignments", weight: "20%", score: "18 / 20" },
    { component: "Mid Exam", weight: "30%", score: "25 / 30" },
    { component: "Final Exam", weight: "50%", score: "40 / 50" },
  ];

  return (
    <div className="course-page">
      <div className="course-header">
        <div>
          <p className="course-breadcrumb">
            {yearLabel || "Year ?"} • {semLabel || "Sem ?"}
          </p>
          <h1 className="course-title">{subjectName}</h1>
          <p className="course-subtitle">
            Course code <span className="course-highlight">{courseCode}</span> •
            Instructor <span className="course-highlight">{instructorName}</span> •
            Credits <span className="course-highlight">{credits}</span>
          </p>
        </div>

        <div className="course-header-right">
          <p className="course-student-name">
            {currentUser?.name ? `Logged in as ${currentUser.name}` : ""}
          </p>
          <button className="btn-secondary" onClick={() => navigate("/student")}>
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="course-layout">
        {/* LEFT: Main columns */}
        <div className="course-main">
          {/* Progress + Modules */}
          <section className="course-section">
            <div className="course-section-header">
              <h2>Course Progress</h2>
              <span className="course-progress-label">{progressPercent}%</span>
            </div>
            <div className="course-progress-bar">
              <div
                className="course-progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="course-section-text">
              Mark modules as completed as you study. Progress is local to this
              browser session.
            </p>

            <div className="course-modules">
              {baseModules.map((m, index) => {
                const done = completedModules.includes(index);
                return (
                  <button
                    key={index}
                    className={
                      "course-module-pill " +
                      (done ? "course-module-pill--done" : "")
                    }
                    onClick={() => toggleModuleCompletion(index)}
                  >
                    <span className="course-module-check">
                      {done ? "✅" : "⬜"}
                    </span>
                    <span>{m}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Assignments */}
          <section className="course-section">
            <div className="course-section-header">
              <h2>Assignments</h2>
            </div>
            <ul className="course-assignment-list">
              {assignments.map((a) => (
                <li key={a.id} className="course-assignment-item">
                  <div>
                    <p className="course-assignment-title">{a.title}</p>
                    <p className="course-assignment-due">{a.due}</p>
                  </div>
                  <button
                    className={
                      "course-assignment-btn " +
                      (a.submitted ? "course-assignment-btn--submitted" : "")
                    }
                    onClick={() => toggleAssignmentSubmit(a.id)}
                  >
                    {a.submitted ? "Submitted" : "Mark as Submitted"}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {/* Doubts / Q&A */}
          <section className="course-section">
            <div className="course-section-header">
              <h2>Doubts & Q&A</h2>
            </div>
            <p className="course-section-text">
              This is a simple prototype discussion area. You can type your doubt and
              see it listed below.
            </p>
            <div className="course-doubt-box">
              <textarea
                className="course-doubt-input"
                rows={3}
                placeholder="Type your question or doubt here..."
                value={newDoubt}
                onChange={(e) => setNewDoubt(e.target.value)}
              />
              <button className="btn-primary" onClick={handleAddDoubt}>
                Post Doubt
              </button>
            </div>

            {doubts.length > 0 && (
              <ul className="course-doubt-list">
                {doubts.map((d) => (
                  <li key={d.id} className="course-doubt-item">
                    💬 {d.text}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* RIGHT: Sidebar column */}
        <aside className="course-sidebar">
          {/* Announcements */}
          <section className="course-section course-sidebar-section">
            <div className="course-section-header">
              <h2>Announcements</h2>
            </div>
            <ul className="course-announcement-list">
              {announcements.map((a, idx) => (
                <li key={idx} className="course-announcement-item">
                  📢 {a}
                </li>
              ))}
            </ul>
          </section>

          {/* Resources */}
          <section className="course-section course-sidebar-section">
            <div className="course-section-header">
              <h2>Resources</h2>
            </div>
            <ul className="course-resource-list">
              {resources.map((r, idx) => (
                <li key={idx} className="course-resource-item">
                  <a
                    href={r.href}
                    target="_blank"
                    rel="noreferrer"
                    className="course-resource-link"
                  >
                    {r.label}
                  </a>
                  <p className="course-resource-hint">{r.hint}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* Gradebook */}
          <section className="course-section course-sidebar-section">
            <div className="course-section-header">
              <h2>Grade Overview</h2>
            </div>
            <table className="course-grade-table">
              <thead>
                <tr>
                  <th>Component</th>
                  <th>Weight</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {gradeItems.map((g, idx) => (
                  <tr key={idx}>
                    <td>{g.component}</td>
                    <td>{g.weight}</td>
                    <td>{g.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default CoursePage;
