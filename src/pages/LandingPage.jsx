import { useNavigate } from "react-router-dom";
import { useEffect } from "react";

function LandingPage() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const isLoggedIn = !!currentUser;

  useEffect(() => {
  // Always redirect to login when opening the site fresh
  // Remove this line if you later want auto-login again
    navigate("/login");
  }, []);


  const roleNice = {
    admin: "Admin",
    instructor: "Instructor",
    student: "Student",
    creator: "Content Creator",
  };

  const roleToPath = {
    admin: "/admin",
    instructor: "/instructor",
    student: "/student",
    creator: "/creator",
  };

  return (
    <div className="page-container">
      <div className="landing-card">
        <p className="landing-badge">GLMS</p>

        {isLoggedIn ? (
          <>
            <h1 className="landing-title">Welcome, {currentUser.name} 👋</h1>
            <h2 className="landing-role">
              You are logged in as{" "}
              {roleNice[currentUser.role] || currentUser.role}
            </h2>
            <p className="landing-sub">
              Continue your learning journey with your personalised dashboard,
              subjects, and courses.
            </p>

            <div className="landing-buttons">
              <button
                className="btn-primary"
                onClick={() =>
                  navigate(roleToPath[currentUser.role] || "/student")
                }
              >
                Go to Dashboard
              </button>
              <button
                className="btn-secondary"
                onClick={() => navigate("/about")}
              >
                About LMS
              </button>
            </div>
          </>
        ) : (
          <>
            <h1 className="landing-title">
              Manage Online Learning in One Place
            </h1>
            <p className="landing-sub">
              GLMS is a role-based Learning Management System for Admins,
              Instructors, Students and Content Creators to collaborate on
              courses, assignments and learning content.
            </p>

            <ul className="landing-features">
              <li>📚 Course creation & management</li>
              <li>🧑‍🏫 Instructor and admin dashboards</li>
              <li>🎓 Student progress and subject-wise tracking</li>
              <li>🧩 Content creation and updates</li>
            </ul>

            <div className="landing-buttons">
              <button
                className="btn-primary"
                onClick={() => navigate("/login")}
              >
                Login
              </button>
              <button
                className="btn-secondary"
                onClick={() => navigate("/signup")}
              >
                Signup
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default LandingPage;
