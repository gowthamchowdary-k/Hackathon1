import { useEffect, useState } from "react";

function AdminDashboard() {
  const [users, setUsers] = useState([]);

  // which section is visible: dashboard / users / batches / subjects
  const [activeTab, setActiveTab] = useState("dashboard");

  // Subject assignment (cluster-based)
  const [program, setProgram] = useState("");
  const [yearLabel, setYearLabel] = useState("");
  const [semLabel, setSemLabel] = useState("");
  const [selectedSubjects, setSelectedSubjects] = useState([]);

  // Batch management
  const [batchList, setBatchList] = useState([]);
  const [newBatch, setNewBatch] = useState("");

  // User editing
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editRole, setEditRole] = useState("student");
  const [editProgram, setEditProgram] = useState("");
  const [editBatch, setEditBatch] = useState("");

  // Program options (codes stored, full names shown)
  const programOptions = [
    { code: "CSE", name: "Computer Science and Engineering (CSE)" },
    { code: "AI&DS", name: "Artificial Intelligence and Data Science (AI&DS)" },
    { code: "AI&ML", name: "Artificial Intelligence and Machine Learning (AI&ML)" },
    { code: "IT", name: "Information Technology (IT)" },
    { code: "ECE", name: "Electronics and Communication Engineering (ECE)" },
    { code: "EEE", name: "Electrical and Electronics Engineering (EEE)" },
  ];

  const yearOptions = ["Year 1", "Year 2", "Year 3", "Year 4"];

  // Year → valid semesters (cluster logic)
  const yearToSem = {
    "Year 1": ["Sem 1", "Sem 2"],
    "Year 2": ["Sem 3", "Sem 4"],
    "Year 3": ["Sem 5", "Sem 6"],
    "Year 4": ["Sem 7", "Sem 8"],
  };

  // Subjects per semester
  const subjectMap = {
    "Sem 1": [
      "Maths-1",
      "Physics",
      "Engineering Graphics",
      "English",
      "Basic Electronics",
    ],
    "Sem 2": [
      "Maths-2",
      "Chemistry",
      "BEEE",
      "Environmental Science",
      "C Programming",
    ],
    "Sem 3": [
      "Data Structures",
      "Operating Systems",
      "DAA",
      "Probability & Statistics",
      "Digital Logic",
    ],
    "Sem 4": [
      "DBMS",
      "Computer Networks",
      "COA",
      "Formal Languages & Automata Theory",
      "Software Engineering",
    ],
    "Sem 5": [
      "Artificial Intelligence",
      "Machine Learning",
      "Data Mining",
      "Web Technologies",
      "Big Data Analytics",
    ],
    "Sem 6": [
      "Cloud Computing",
      "Natural Language Processing",
      "Distributed Systems",
      "Deep Learning",
      "Internet of Things",
    ],
    "Sem 7": ["Elective 1", "Elective 2", "Seminar", "Project Phase 1"],
    "Sem 8": ["Internship", "Major Project", "Viva Voce"],
  };

  const CURRENT_ACADEMIC_YEAR = new Date().getFullYear();

  const getAcademicYearFromBatch = (batchYear) => {
    const by = parseInt(batchYear, 10);
    if (Number.isNaN(by)) return null;
    const diff = CURRENT_ACADEMIC_YEAR - by + 1;
    if (diff < 1 || diff > 4) return null;
    return diff; // 1..4
  };

  const getYearNumberFromLabel = (label) => {
    const m = label.match(/\d+/);
    return m ? parseInt(m[0], 10) : null;
  };

  useEffect(() => {
    const storedUsers = JSON.parse(localStorage.getItem("lmsUsers") || "[]");
    setUsers(storedUsers);

    const storedBatches = JSON.parse(localStorage.getItem("lmsBatches") || "[]");
    setBatchList(storedBatches);
  }, []);

  const filteredUsers =
    program && yearLabel
      ? users.filter((u) => {
          if (u.role !== "student") return false;
          if (u.program !== program) return false;
          const ay = getAcademicYearFromBatch(u.batch);
          const targetYear = getYearNumberFromLabel(yearLabel);
          return ay === targetYear;
        })
      : [];

  // Stats
  const totalUsers = users.length;
  const totalStudents = users.filter((u) => u.role === "student").length;
  const totalInstructors = users.filter((u) => u.role === "instructor").length;
  const totalBatches = batchList.length;

  // ------- Batch management -------
  const handleAddBatch = () => {
    const trimmed = newBatch.trim();
    if (!trimmed) return;
    if (batchList.includes(trimmed)) {
      alert("Batch already exists.");
      return;
    }
    const updated = [...batchList, trimmed];
    setBatchList(updated);
    localStorage.setItem("lmsBatches", JSON.stringify(updated));
    setNewBatch("");
    alert("Batch added.");
  };

  const handleDeleteBatch = (batchYear) => {
    const usedByStudents = users.some((u) => u.batch === batchYear);
    if (usedByStudents) {
      alert(
        `Cannot delete batch ${batchYear} because there are students registered in this batch.`
      );
      return;
    }
    const updated = batchList.filter((b) => b !== batchYear);
    setBatchList(updated);
    localStorage.setItem("lmsBatches", JSON.stringify(updated));
    alert(`Batch ${batchYear} deleted.`);
  };

  // ------- Subject assignment -------
  const handleYearChange = (year) => {
    setYearLabel(year);
    setSemLabel("");
    setSelectedSubjects([]);
  };

  const handleSemChange = (sem) => {
    setSemLabel(sem);
    setSelectedSubjects(subjectMap[sem] || []);
  };

  const toggleSubject = (sub) => {
    setSelectedSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  const handleAssignToCluster = () => {
    if (!program || !yearLabel || !semLabel) {
      alert("Please select Program, Year cluster, and Semester.");
      return;
    }

    if (selectedSubjects.length < 3) {
      alert("Select at least 3 subjects (ideally 5–6).");
      return;
    }

    if (filteredUsers.length === 0) {
      alert("No students found in this Program & Year cluster.");
      return;
    }

    const targetYearNumber = getYearNumberFromLabel(yearLabel);

    const updatedUsers = users.map((u) => {
      if (u.role !== "student" || u.program !== program) return u;

      const ay = getAcademicYearFromBatch(u.batch);
      if (ay !== targetYearNumber) return u;

      const plan = u.subjectsPlan || {};
      const yearPlan = plan[yearLabel] || {};
      yearPlan[semLabel] = selectedSubjects;

      return {
        ...u,
        subjectsPlan: {
          ...plan,
          [yearLabel]: yearPlan,
        },
      };
    });

    setUsers(updatedUsers);
    localStorage.setItem("lmsUsers", JSON.stringify(updatedUsers));

    alert(
      `Assigned ${selectedSubjects.length} subject(s) to ${filteredUsers.length} student(s) of ${program}, ${yearLabel} (${semLabel}).`
    );
  };

  // ------- User editing -------
  const handleSelectUserForEdit = (userId) => {
    setSelectedUserId(userId);
    const u = users.find((x) => x.id === userId);
    if (!u) return;

    setEditName(u.name || "");
    setEditEmail(u.email || "");
    setEditRole(u.role || "student");
    setEditProgram(u.program || "");
    setEditBatch(u.batch || "");
  };

  const handleSaveUserEdit = () => {
    if (!selectedUserId) return;

    if (!editName.trim() || !editEmail.trim()) {
      alert("Name and email are required.");
      return;
    }

    const emailClash = users.some(
      (u) => u.email === editEmail && u.id !== selectedUserId
    );
    if (emailClash) {
      alert("Another user with this email already exists.");
      return;
    }

    const updatedUsers = users.map((u) => {
      if (u.id === selectedUserId) {
        return {
          ...u,
          name: editName.trim(),
          email: editEmail.trim(),
          role: editRole,
          program: editProgram,
          batch: editBatch,
        };
      }
      return u;
    });

    setUsers(updatedUsers);
    localStorage.setItem("lmsUsers", JSON.stringify(updatedUsers));

    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    if (currentUser && currentUser.id === selectedUserId) {
      const updatedCurrent = updatedUsers.find((u) => u.id === selectedUserId);
      localStorage.setItem("currentUser", JSON.stringify(updatedCurrent));
    }

    alert("User details updated.");
  };

  const handleDeleteUser = (userId) => {
    const u = users.find((x) => x.id === userId);
    if (!u) return;

    const ok = window.confirm(
      `Are you sure you want to delete user ${u.name} (${u.email})?`
    );
    if (!ok) return;

    const updatedUsers = users.filter((x) => x.id !== userId);
    setUsers(updatedUsers);
    localStorage.setItem("lmsUsers", JSON.stringify(updatedUsers));

    if (selectedUserId === userId) {
      setSelectedUserId(null);
      setEditName("");
      setEditEmail("");
      setEditRole("student");
      setEditProgram("");
      setEditBatch("");
    }

    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
    if (currentUser && currentUser.id === userId) {
      localStorage.removeItem("currentUser");
    }

    alert("User deleted.");
  };

  const selectedUser = users.find((u) => u.id === selectedUserId);
  const semOptionsForYear = yearLabel ? yearToSem[yearLabel] || [] : [];

  /* ---------- SECTION HELPERS ---------- */

  const UsersSection = () => (
    <section className="admin-two-col">
      <div className="glass-card admin-card">
        <div className="admin-card-header">
          <h3 className="admin-card-title">Registered Users</h3>
          <p className="admin-card-subtitle">
            View all users. Click a row to edit.
          </p>
        </div>

        {users.length === 0 ? (
          <p className="dashboard-summary-text">No users registered yet.</p>
        ) : (
          <div className="user-table-wrapper">
            <table className="user-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Program</th>
                  <th>Batch</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{u.name}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>{u.program || "-"}</td>
                    <td>{u.batch || "-"}</td>
                    <td>
                      <button
                        className="btn-small"
                        onClick={() => handleSelectUserForEdit(u.id)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-small btn-small-danger"
                        onClick={() => handleDeleteUser(u.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="glass-card admin-card">
        <div className="admin-card-header">
          <h3 className="admin-card-title">Edit User</h3>
          <p className="admin-card-subtitle">
            Update role, program and batch for the selected user.
          </p>
        </div>

        {selectedUser ? (
          <div className="user-edit-form">
            <div className="subject-select-group">
              <label className="subject-label">Name</label>
              <input
                className="subject-select"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>

            <div className="subject-select-group">
              <label className="subject-label">Email</label>
              <input
                className="subject-select"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
              />
            </div>

            <div className="subject-select-group">
              <label className="subject-label">Role</label>
              <select
                className="subject-select"
                value={editRole}
                onChange={(e) => setEditRole(e.target.value)}
              >
                <option value="student">Student</option>
                <option value="admin">Admin</option>
                <option value="instructor">Instructor</option>
                <option value="creator">Content Creator</option>
              </select>
            </div>

            <div className="subject-select-group">
              <label className="subject-label">Program</label>
              <select
                className="subject-select"
                value={editProgram}
                onChange={(e) => setEditProgram(e.target.value)}
              >
                <option value="">-- Select Program --</option>
                {programOptions.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="subject-select-group">
              <label className="subject-label">Batch</label>
              <select
                className="subject-select"
                value={editBatch}
                onChange={(e) => setEditBatch(e.target.value)}
              >
                <option value="">-- Select Batch --</option>
                {batchList.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <button
              className="btn-primary"
              style={{ marginTop: 6 }}
              onClick={handleSaveUserEdit}
            >
              Save Changes
            </button>
          </div>
        ) : (
          <p className="dashboard-summary-text">
            Select a user from the table to edit.
          </p>
        )}
      </div>
    </section>
  );

  const BatchesCard = () => (
    <div className="glass-card admin-card">
      <div className="admin-card-header">
        <h3 className="admin-card-title">Batches</h3>
        <p className="admin-card-subtitle">
          Admission years used for academic year clusters.
        </p>
      </div>

      {batchList.length === 0 ? (
        <p className="dashboard-summary-text">No batches added yet.</p>
      ) : (
        <ul className="batch-list">
          {batchList.map((b) => (
            <li key={b} className="batch-item">
              <span>Batch {b}</span>
              <button
                className="batch-delete-btn"
                onClick={() => handleDeleteBatch(b)}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="subject-select-group" style={{ marginTop: 8 }}>
        <label className="subject-label">Add new batch year</label>
        <input
          className="subject-select"
          placeholder="e.g. 2026"
          value={newBatch}
          onChange={(e) => setNewBatch(e.target.value)}
        />
      </div>
      <button
        className="btn-secondary"
        style={{ marginTop: 6 }}
        onClick={handleAddBatch}
      >
        Add Batch
      </button>
    </div>
  );

  const SubjectsCard = () => (
    <div className="glass-card admin-card">
      <div className="admin-card-header">
        <h3 className="admin-card-title">Assign Subjects (Cluster)</h3>
        <p className="admin-card-subtitle">
          Choose program, academic year cluster and semester to assign subjects
          to all matching students.
        </p>
      </div>

      <div className="subject-select-group">
        <label className="subject-label">Program</label>
        <select
          className="subject-select"
          value={program}
          onChange={(e) => setProgram(e.target.value)}
        >
          <option value="">-- Select Program --</option>
          {programOptions.map((p) => (
            <option key={p.code} value={p.code}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div className="subject-select-group">
        <label className="subject-label">Academic Year Cluster</label>
        <select
          className="subject-select"
          value={yearLabel}
          onChange={(e) => handleYearChange(e.target.value)}
        >
          <option value="">-- Select Year --</option>
          {yearOptions.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>

      <div className="subject-select-group">
        <label className="subject-label">Semester</label>
        <select
          className="subject-select"
          value={semLabel}
          onChange={(e) => handleSemChange(e.target.value)}
          disabled={!yearLabel}
        >
          <option value="">-- Select Semester --</option>
          {semOptionsForYear.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {semLabel && (
        <>
          <p className="subject-label">Subjects in {semLabel}</p>
          <div className="subject-list">
            {subjectMap[semLabel].map((sub) => (
              <label key={sub} className="subject-item">
                <input
                  type="checkbox"
                  checked={selectedSubjects.includes(sub)}
                  onChange={() => toggleSubject(sub)}
                />
                <span>{sub}</span>
              </label>
            ))}
          </div>
        </>
      )}

      <button
        className="btn-primary"
        style={{ marginTop: 8 }}
        onClick={handleAssignToCluster}
      >
        Assign to all students in Program + Year cluster
      </button>

      {program && yearLabel && (
        <p className="dashboard-summary-text" style={{ marginTop: 8 }}>
          Matching students in this cluster: {filteredUsers.length}
        </p>
      )}
    </div>
  );

  const BatchesSection = () => (
    <section className="admin-one-col">
      <BatchesCard />
    </section>
  );

  const SubjectsSection = () => (
    <section className="admin-one-col">
      <SubjectsCard />
    </section>
  );

  const DashboardBottom = () => (
    <section className="admin-two-col">
      <BatchesCard />
      <SubjectsCard />
    </section>
  );

  /* ---------- RENDER ---------- */

  return (
    <div className="admin-layout admin-layout-glass">
      {/* SIDEBAR */}
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-logo-circle">AP</span>
          <div>
            <p className="admin-brand-title"></p>
            <p className="admin-brand-sub">Admin Panel</p>
          </div>
        </div>

        <nav className="admin-nav">
          <p className="admin-nav-label">NAVIGATION</p>

          <button
            className={
              "admin-nav-item " +
              (activeTab === "dashboard" ? "admin-nav-item--active" : "")
            }
            onClick={() => setActiveTab("dashboard")}
          >
            <span>📊</span>
            <span>Dashboard</span>
          </button>

          <button
            className={
              "admin-nav-item " +
              (activeTab === "users" ? "admin-nav-item--active" : "")
            }
            onClick={() => setActiveTab("users")}
          >
            <span>👥</span>
            <span>Users</span>
          </button>

          <button
            className={
              "admin-nav-item " +
              (activeTab === "batches" ? "admin-nav-item--active" : "")
            }
            onClick={() => setActiveTab("batches")}
          >
            <span>🎓</span>
            <span>Batches</span>
          </button>

          <button
            className={
              "admin-nav-item " +
              (activeTab === "subjects" ? "admin-nav-item--active" : "")
            }
            onClick={() => setActiveTab("subjects")}
          >
            <span>📚</span>
            <span>Subjects</span>
          </button>
        </nav>

        <div className="admin-sidebar-footer">
          <p className="admin-nav-label">YOU</p>
          <div className="admin-current-admin">
            <div className="admin-avatar">A</div>
            <div>
              <p className="admin-current-name">Admin</p>
              <p className="admin-current-role">System Administrator</p>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="admin-main">
        {/* HEADER */}
        <header className="admin-header glass-card">
          <div>
            <h1 className="admin-page-title">Dashboard Overview</h1>
            <p className="admin-page-subtitle">
              Soft, clean view to manage users, batches and semester subjects.
            </p>
          </div>
          <div className="admin-header-right">
            <div className="admin-header-pill">
              <span className="admin-status-dot" />
              <span className="admin-header-pill-text">
                Cluster-based subject mapping
              </span>
            </div>
          </div>
        </header>

        {/* STATS visible for all tabs */}
        <section className="admin-stats-grid">
          <div className="glass-card admin-stat-card">
            <p className="admin-stat-label">Total Users</p>
            <p className="admin-stat-value">{totalUsers}</p>
          </div>
          <div className="glass-card admin-stat-card">
            <p className="admin-stat-label">Students</p>
            <p className="admin-stat-value">{totalStudents}</p>
          </div>
          <div className="glass-card admin-stat-card">
            <p className="admin-stat-label">Instructors</p>
            <p className="admin-stat-value">{totalInstructors}</p>
          </div>
          <div className="glass-card admin-stat-card">
            <p className="admin-stat-label">Batches</p>
            <p className="admin-stat-value">{totalBatches}</p>
          </div>
        </section>

        {/* TAB CONTENT */}
        {activeTab === "dashboard" && (
          <>
            <UsersSection />
            <DashboardBottom />
          </>
        )}

        {activeTab === "users" && <UsersSection />}
        {activeTab === "batches" && <BatchesSection />}
        {activeTab === "subjects" && <SubjectsSection />}
      </div>
    </div>
  );
}

export default AdminDashboard;
