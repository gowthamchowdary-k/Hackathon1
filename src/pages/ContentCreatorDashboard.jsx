function ContentCreatorDashboard() {
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  const drafts = [
    { icon: "📝", name: "DS – Unit 3 Notes", status: "Draft" },
    { icon: "🎥", name: "OS – Deadlocks Video", status: "In Review" },
    { icon: "📄", name: "ML – Regression PDF", status: "Completed" },
  ];

  return (
    <div className="student-dashboard">
      <div className="sd-layout">

        {/* ---------------- SIDEBAR ---------------- */}
        <aside className="sd-sidebar">
          <h3 className="sd-sidebar-title">Content Creator Menu</h3>
          <ul className="sd-nav">
            <li className="sd-nav-item sd-nav-item--active">Dashboard</li>
            <li className="sd-nav-item">My Materials</li>
            <li className="sd-nav-item">Upload New Content</li>
            <li className="sd-nav-item">Content Reviews</li>
            <li className="sd-nav-item">Messages</li>
          </ul>
        </aside>

        {/* ---------------- MAIN CONTENT ---------------- */}
        <main className="sd-main">

          

          {/* GRID LAYOUT */}
          <section className="sd-grid">

            {/* ---- MY CONTENT ---- */}
            <div className="sd-card">
              <h2 className="sd-card-title">My Recent Content</h2>

              <div className="sd-courses">
                {drafts.map((item, index) => (
                  <article className="sd-course-card" key={index}>
                    <div className="sd-course-icon">{item.icon}</div>

                    <p className="sd-course-name">{item.name}</p>
                    <p className="sd-course-short">{item.status}</p>

                    <button className="sd-btn-small">Open</button>
                  </article>
                ))}
              </div>
            </div>

            {/* ---- TIPS / GUIDELINES ---- */}
            <div className="sd-card">
              <h2 className="sd-card-title">Content Tips</h2>

              <ul className="landing-features">
                <li>✔ Keep videos short (5–8 mins).</li>
                <li>✔ Add quizzes after each module.</li>
                <li>✔ Use images & examples in PDFs.</li>
                <li>✔ Update outdated topics regularly.</li>
                <li>✔ Maintain consistency in formatting.</li>
              </ul>
            </div>

          </section>

        </main>

      </div>
    </div>
  );
}

export default ContentCreatorDashboard;
