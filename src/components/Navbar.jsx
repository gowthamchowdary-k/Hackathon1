import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  const isLoggedIn = !!currentUser;

  const roleToPath = {
    admin: "/admin",
    instructor: "/instructor",
    student: "/student",
    creator: "/creator",
  };

  const dashboardPath =
    isLoggedIn && roleToPath[currentUser.role]
      ? roleToPath[currentUser.role]
      : "/";

  const logout = () => {
    localStorage.removeItem("currentUser");
    navigate("/login");
  };

  return (
    <header className="navbar">
      <div className="navbar-brand">GLMS</div>

      <nav className="navbar-links">
        
        <Link className="navbar-link" to="/about">
          About
        </Link>

        {isLoggedIn ? (
          <>
            <Link className="navbar-link" to={dashboardPath}>
              Dashboard
            </Link>
            <button
              className="navbar-link navbar-link--danger"
              onClick={logout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link className="navbar-link" to="/login">
              Login
            </Link>
            <Link className="navbar-link navbar-link--primary" to="/signup">
              Signup
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
