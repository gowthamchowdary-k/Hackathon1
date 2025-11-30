import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";

function StudentDashboard() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  useEffect(() => {
    if (!currentUser || currentUser.role !== "student") {
      navigate("/login");
    }
  }, [currentUser, navigate]);

  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard | courses | assignments | profile | support

  // ----- Year & Semester -----
  const yearOptions = ["Year 1", "Year 2", "Year 3", "Year 4"];
  const yearToSem = {
    "Year 1": ["Sem 1", "Sem 2"],
    "Year 2": ["Sem 3", "Sem 4"],
    "Year 3": ["Sem 5", "Sem 6"],
    "Year 4": ["Sem 7", "Sem 8"],
  };

  const subjectsPlan = currentUser?.subjectsPlan || {};

  const initialYear = useMemo(() => {
    const keys = Object.keys(subjectsPlan);
    if (keys.length > 0) return keys[0];
    return "Year 1";
  }, [subjectsPlan]);

  const initialSem = useMemo(() => {
    if (subjectsPlan[initialYear]) {
      const semKeys = Object.keys(subjectsPlan[initialYear]);
      if (semKeys.length > 0) return semKeys[0];
    }
    const sems = yearToSem[initialYear] || [];
    return sems[0] || "Sem 1";
  }, [subjectsPlan, initialYear, yearToSem]);

  const [selectedYear, setSelectedYear] = useState(initialYear);
  const [selectedSem, setSelectedSem] = useState(initialSem);

  const handleChangeYear = (year) => {
    setSelectedYear(year);
    const sems = yearToSem[year] || [];
    if (sems.length > 0) {
      setSelectedSem(sems[0]);
    } else {
      setSelectedSem("");
    }
  };

  const semOptions = yearToSem[selectedYear] || [];

  const currentSubjects = useMemo(() => {
    const yearBlock = subjectsPlan[selectedYear] || {};
    const semList = yearBlock[selectedSem] || [];
    return semList;
  }, [subjectsPlan, selectedYear, selectedSem]);

  const allCourses = useMemo(() => {
    const result = [];
    for (const [yearLabel, sems] of Object.entries(subjectsPlan)) {
      for (const [semLabel, subs] of Object.entries(sems)) {
        subs.forEach((s) => {
          result.push({
            yearLabel,
            semLabel,
            subject: s,
          });
        });
      }
    }
    return result;
  }, [subjectsPlan]);

  const derivedAssignments = useMemo(() => {
    const base = allCourses.slice(0, 6);
    if (base.length === 0) {
      return [
        {
          id: 1,
          title: "Sample Assignment: Intro Topic",
          course: "Sample Course",
          due: "Due in 3 days",
        },
      ];
    }
    return base.map((item, idx) => ({
      id: idx + 1,
      title: `Assignment for ${item.subject}`,
      course: item.subject,
      yearLabel: item.yearLabel,
      semLabel: item.semLabel,
      due: idx % 2 === 0 ? "Due in 3 days" : "Due next week",
    }));
  }, [allCourses]);

  // ----- Assignment upload + status -----
  const [assignmentStatus, setAssignmentStatus] = useState({});
  const [assignmentFiles, setAssignmentFiles] = useState({}); // { [id]: { name, uploadedAt, dataUrl } }

  // grade map for this student { assignmentId: grade }
  const [assignmentGrades, setAssignmentGrades] = useState({});

  useEffect(() => {
    if (!currentUser) return;

    const storedStatus = JSON.parse(
      localStorage.getItem(`assignmentStatus_${currentUser.id}`) || "{}"
    );
    const storedFiles = JSON.parse(
      localStorage.getItem(`assignmentFiles_${currentUser.id}`) || "{}"
    );
    setAssignmentStatus(storedStatus);
    setAssignmentFiles(storedFiles);

    // Load grades from all submissions
    const allSubs = JSON.parse(
      localStorage.getItem("assignmentSubmissions") || "[]"
    );
    const mySubs = allSubs.filter((s) => s.studentId === currentUser.id);
    const gradeMap = {};
    mySubs.forEach((s) => {
      if (s.grade !== null && s.grade !== undefined && s.grade !== "") {
        gradeMap[s.assignmentId] = s.grade;
      }
    });
    setAssignmentGrades(gradeMap);
  }, [currentUser]);

  const saveAssignmentStatus = (updated) => {
    if (!currentUser) return;
    localStorage.setItem(
      `assignmentStatus_${currentUser.id}`,
      JSON.stringify(updated)
    );
  };

  const saveAssignmentFiles = (updated) => {
    if (!currentUser) return;
    localStorage.setItem(
      `assignmentFiles_${currentUser.id}`,
      JSON.stringify(updated)
    );
  };

  const saveAssignmentSubmissions = (updated) => {
    localStorage.setItem("assignmentSubmissions", JSON.stringify(updated));
  };

  // read file as data URL so instructor can download
  const handleFileSelect = (id, event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;

      setAssignmentFiles((prev) => {
        const updated = {
          ...prev,
          [id]: {
            name: file.name,
            uploadedAt: new Date().toISOString(),
            dataUrl,
          },
        };
        saveAssignmentFiles(updated);
        return updated;
      });
    };
    reader.readAsDataURL(file);
  };

  const handleMarkAssignmentComplete = (id) => {
    if (!assignmentFiles[id]) {
      alert("Please upload your assignment file before marking as completed.");
      return;
    }

    const assignment = derivedAssignments.find((a) => a.id === id);
    if (!assignment) return;

    setAssignmentStatus((prev) => {
      const updated = {
        ...prev,
        [id]: true,
      };
      saveAssignmentStatus(updated);
      return updated;
    });

    const allSubmissions = JSON.parse(
      localStorage.getItem("assignmentSubmissions") || "[]"
    );

    const filtered = allSubmissions.filter(
      (s) => !(s.assignmentId === id && s.studentId === currentUser.id)
    );

    const fileInfo = assignmentFiles[id];

    const newSubmission = {
      assignmentId: id,
      studentId: currentUser.id,
      studentName: currentUser.name,
      course: assignment.course,
      title: assignment.title,
      yearLabel: assignment.yearLabel,
      semLabel: assignment.semLabel,
      uploadedAt: fileInfo?.uploadedAt || new Date().toISOString(),
      fileName: fileInfo?.name || "",
      fileDataUrl: fileInfo?.dataUrl || "",
      grade: null,
      locked: false,
    };

    filtered.push(newSubmission);
    saveAssignmentSubmissions(filtered);
  };

  // ----- Profile editable fields -----
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || "");
  const [profileBio, setProfileBio] = useState(currentUser?.bio || "");

  const handleSaveProfile = () => {
    if (!currentUser) return;

    const updatedUser = {
      ...currentUser,
      phone: profilePhone,
      bio: profileBio,
    };

    localStorage.setItem("currentUser", JSON.stringify(updatedUser));

    const allUsers = JSON.parse(localStorage.getItem("lmsUsers") || "[]");
    const updatedUsers = allUsers.map((u) =>
      u.id === currentUser.id ? updatedUser : u
    );
    localStorage.setItem("lmsUsers", JSON.stringify(updatedUsers));

    alert("Profile updated successfully.");
  };

  const handleViewCourse = (subjectName, yearLabel, semLabel) => {
    navigate("/course", {
      state: {
        subjectName,
        yearLabel,
        semLabel,
      },
    });
  };

  if (!currentUser || currentUser.role !== "student") {
    return null;
  }

  /* --------- RENDER SECTIONS --------- */

  const renderDashboardSection = () => {
    const totalSubjects = allCourses.length;
    const uniqueSemesters = new Set(
      allCourses.map((c) => `${c.yearLabel}-${c.semLabel}`)
    ).size;

    return (
      <>
        <section className="sd-filters">
          <div className="sd-filter-group">
            <label className="sd-filter-label">Year:</label>
            <select
              className="sd-filter-select"
              value={selectedYear}
              onChange={(e) => handleChangeYear(e.target.value)}
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="sd-filter-group">
            <label className="sd-filter-label">Semester:</label>
            <select
              className="sd-filter-select"
              value={selectedSem}
              onChange={(e) => setSelectedSem(e.target.value)}
            >
              {semOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section className="sd-grid">
          <div className="sd-card">
            <h2 className="sd-card-title">
              Current Subjects – {selectedYear} • {selectedSem}
            </h2>

            {currentSubjects.length === 0 ? (
              <p className="sd-empty-text">
                No subjects assigned for this semester yet.
              </p>
            ) : (
              <div className="sd-courses">
                {currentSubjects.map((sub) => (
                  <article className="sd-course-card" key={sub}>
                    <div className="sd-course-icon">📘</div>
                    <p className="sd-course-name">{sub}</p>
                    <p className="sd-course-short">
                      {selectedYear} • {selectedSem}
                    </p>
                    <button
                      className="sd-btn-small"
                      onClick={() =>
                        handleViewCourse(sub, selectedYear, selectedSem)
                      }
                    >
                      View Course
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>

          <div className="sd-card">
            <h2 className="sd-card-title">Overview</h2>
            <p className="sd-overview-text">
              Total registered subjects: <strong>{totalSubjects}</strong>
              <br />
              Across <strong>{uniqueSemesters}</strong> semester(s).
            </p>

            <h3 className="sd-subheading">Upcoming Assignments</h3>
            {derivedAssignments.length === 0 ? (
              <p className="sd-empty-text">No assignments configured yet.</p>
            ) : (
              <ul className="sd-task-list">
                {derivedAssignments.slice(0, 3).map((a) => (
                  <li className="sd-task-item" key={a.id}>
                    <div>
                      <p className="sd-task-name">{a.title}</p>
                      <p className="sd-task-due">
                        {a.course} • {a.due}
                      </p>
                    </div>
                    <button
                      className="sd-btn-link"
                      onClick={() =>
                        handleViewCourse(
                          a.course,
                          a.yearLabel || selectedYear,
                          a.semLabel || selectedSem
                        )
                      }
                    >
                      View Course
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </>
    );
  };

  const renderCoursesSection = () => (
    <>
      <section className="sd-filters">
        <div className="sd-filter-group">
          <label className="sd-filter-label">Filter by Year:</label>
          <select
            className="sd-filter-select"
            value={selectedYear}
            onChange={(e) => handleChangeYear(e.target.value)}
          >
            {yearOptions.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <div className="sd-filter-group">
          <label className="sd-filter-label">Filter by Semester:</label>
          <select
            className="sd-filter-select"
            value={selectedSem}
            onChange={(e) => setSelectedSem(e.target.value)}
          >
            {semOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </section>

      <section className="sd-card">
        <h2 className="sd-card-title">All Registered Courses</h2>
        {allCourses.length === 0 ? (
          <p className="sd-empty-text">
            No registered subjects found for your account.
          </p>
        ) : (
          <div className="sd-courses">
            {allCourses.map((c, idx) => (
              <article className="sd-course-card" key={idx}>
                <div className="sd-course-icon">📘</div>
                <p className="sd-course-name">{c.subject}</p>
                <p className="sd-course-short">
                  {c.yearLabel} • {c.semLabel}
                </p>
                <button
                  className="sd-btn-small"
                  onClick={() =>
                    handleViewCourse(c.subject, c.yearLabel, c.semLabel)
                  }
                >
                  View Course
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );

  // ⭐ Assignments with grade highlight + no re-upload after completion
    // ⭐ Assignments with grade highlight + no re-upload after completion
  const renderAssignmentsSection = () => (
    <section className="sd-card">
      <h2 className="sd-card-title">My Assignments</h2>
      {derivedAssignments.length === 0 ? (
        <p className="sd-empty-text">
          No assignments found. Once subjects are configured, assignment items
          will appear here.
        </p>
      ) : (
        <ul className="sd-task-list">
          {derivedAssignments.map((a) => {
            const isDone = !!assignmentStatus[a.id];
            const fileInfo = assignmentFiles[a.id];
            const grade = assignmentGrades[a.id];

            return (
              <li className="sd-task-item" key={a.id}>
                <div>
                  <p className="sd-task-name">{a.title}</p>
                  <p className="sd-task-due">
                    {a.course} • {a.yearLabel} • {a.semLabel} • {a.due}
                  </p>

                  {fileInfo && (
                    <p className="sd-task-due">
                      Uploaded file: <strong>{fileInfo.name}</strong>
                    </p>
                  )}

                  {/* 🔹 Grade badge with inline styling so it always shows */}
                  <p className="sd-task-due">
                    <strong>Grade: </strong>
                    <span
                      className={
                        "grade-badge " +
                        (grade !== undefined
                          ? "grade-badge--scored"
                          : "grade-badge--pending")
                      }
                      style={{
                        display: "inline-block",
                        padding: "3px 10px",
                        borderRadius: "999px",
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        background:
                          grade !== undefined ? "#dcfce7" : "#fef3c7",
                        color: grade !== undefined ? "#15803d" : "#b45309",
                      }}
                    >
                      {grade !== undefined ? `${grade} / 10` : "Not graded yet"}
                    </span>
                  </p>
                </div>

                <div className="sd-assignment-actions">
                  {/* Once completed, hide file input & show only Completed */}
                  {!isDone ? (
                    <>
                      <input
                        className="sd-file-input"
                        type="file"
                        onChange={(e) => handleFileSelect(a.id, e)}
                      />
                      <button
                        className="sd-btn-small"
                        onClick={() => handleMarkAssignmentComplete(a.id)}
                      >
                        Save &amp; Mark Completed
                      </button>
                    </>
                  ) : (
                    <button
                      className="sd-btn-small sd-btn-small--success"
                      disabled
                    >
                      Completed
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );

  const renderProfileSection = () => (
    <section className="sd-card profile-section">
      <h2 className="sd-card-title">My Profile</h2>

      <div className="profile-container">
        <div className="profile-box">
          <h3 className="profile-heading">Student Info</h3>

          <p>
            <span className="profile-label">Name:</span> {currentUser.name}
          </p>
          <p>
            <span className="profile-label">Email:</span> {currentUser.email}
          </p>
          <p>
            <span className="profile-label">Program:</span>{" "}
            {currentUser.program || "Not assigned"}
          </p>
          <p>
            <span className="profile-label">Batch:</span>{" "}
            {currentUser.batch || "Not assigned"}
          </p>
        </div>

        <div className="profile-box">
          <h3 className="profile-heading">Edit Personal Info</h3>

          <label className="profile-label">Phone</label>
          <input
            className="profile-input"
            type="text"
            value={profilePhone}
            onChange={(e) => setProfilePhone(e.target.value)}
            placeholder="Enter phone number"
          />

          <label className="profile-label">Bio</label>
          <textarea
            className="profile-input profile-textarea"
            rows={3}
            value={profileBio}
            onChange={(e) => setProfileBio(e.target.value)}
            placeholder="Write something about yourself..."
          />

          <button className="btn-primary" onClick={handleSaveProfile}>
            Update Profile
          </button>
        </div>
      </div>
    </section>
  );

  const renderSupportSection = () => (
    <section className="sd-card">
      <h2 className="sd-card-title">Support & Help</h2>
      <p className="sd-overview-text">
        If you face any issues with course access, subject registration or
        assignment submission, please use the details below.
      </p>

      <ul className="sd-task-list">
        <li className="sd-task-item">
          <div>
            <p className="sd-task-name">Academic Support</p>
            <p className="sd-task-due">Reach out to your instructor / mentor</p>
          </div>
          <span className="sd-task-arrow">🎓</span>
        </li>
        <li className="sd-task-item">
          <div>
            <p className="sd-task-name">Technical / LMS Support</p>
            <p className="sd-task-due">Email: support@lms.com</p>
          </div>
          <span className="sd-task-arrow">💻</span>
        </li>
        <li className="sd-task-item">
          <div>
            <p className="sd-task-name">Admin Office</p>
            <p className="sd-task-due">
              Contact your department coordinator for escalation.
            </p>
          </div>
          <span className="sd-task-arrow">🏫</span>
        </li>
      </ul>
    </section>
  );

  return (
    <div className="student-dashboard">
      <div className="sd-layout">
        <aside className="sd-sidebar">
          <h3 className="sd-sidebar-title">Student Menu</h3>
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
                (activeTab === "assignments" ? "sd-nav-item--active" : "")
              }
              onClick={() => setActiveTab("assignments")}
            >
              Assignments
            </li>
            <li
              className={
                "sd-nav-item " +
                (activeTab === "profile" ? "sd-nav-item--active" : "")
              }
              onClick={() => setActiveTab("profile")}
            >
              Profile
            </li>
            <li
              className={
                "sd-nav-item " +
                (activeTab === "support" ? "sd-nav-item--active" : "")
              }
              onClick={() => setActiveTab("support")}
            >
              Support
            </li>
          </ul>
        </aside>

        <main className="sd-main">
          <section className="sd-banner">
            <h1 className="sd-banner-title">
              Welcome, {currentUser?.name || "Student"} 👋
            </h1>
            <p className="sd-banner-sub">
              Manage your subjects, assignments and profile from your personal
              dashboard.
            </p>
          </section>

          {activeTab === "dashboard" && renderDashboardSection()}
          {activeTab === "courses" && renderCoursesSection()}
          {activeTab === "assignments" && renderAssignmentsSection()}
          {activeTab === "profile" && renderProfileSection()}
          {activeTab === "support" && renderSupportSection()}
        </main>
      </div>
    </div>
  );
}

export default StudentDashboard;
