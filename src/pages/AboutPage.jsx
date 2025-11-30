function AboutPage() {
  return (
    <div className="page-container">
      <div className="landing-card">
        <h1 className="landing-title">About GLMS</h1>
        <p className="landing-sub">
          GLMS is a prototype{" "}
          <span className="highlight">Learning Management System</span> built
          using React + Vite to demonstrate role-based dashboards and subject
          management for different academic batches.
        </p>

        <ul className="landing-features">
          <li>
            <strong>Admin:</strong> Manages users, batches, and subject
            assignment for each year and semester.
          </li>
          <li>
            <strong>Instructor:</strong> Manages teaching courses, assignments,
            and evaluations (prototype).
          </li>
          <li>
            <strong>Student:</strong> Views subjects and courses assigned to
            their Program & Batch, and tracks activities.
          </li>
          <li>
            <strong>Content Creator:</strong> Designs and maintains learning
            materials (prototype).
          </li>
        </ul>
      </div>
    </div>
  );
}

export default AboutPage;
