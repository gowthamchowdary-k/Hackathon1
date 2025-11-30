import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import LandingPage from "./pages/LandingPage";
import AboutPage from "./pages/AboutPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import InstructorDashboard from "./pages/InstructorDashboard";
import ContentCreatorDashboard from "./pages/ContentCreatorDashboard";
import CoursePage from "./pages/CoursePage";

function App() {
  const location = useLocation();

  // Hide navbar on auth pages if you want cleaner look
  const hideNavbar =
  location.pathname === "/login" ||
  location.pathname === "/signup" ||
  location.pathname === "/Admin";


  return (
    <>
      {!hideNavbar && <Navbar />}

      <div className="main-content">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Dashboards */}
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/instructor" element={<InstructorDashboard />} />
          <Route path="/creator" element={<ContentCreatorDashboard />} />
          <Route path="/course" element={<CoursePage />} />
        </Routes>
      </div>
    </>
  );
}

export default App;
