import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import AdminLayout from "./components/admin/AdminLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Courses from "./pages/Courses";
import Attendance from "./pages/Attendance";
import Results from "./pages/Results";
import Complaints from "./pages/Complaints";
import Announcements from "./pages/Announcements";
import Timetable from "./pages/Timetable";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManagePeople from "./pages/admin/ManagePeople";
import AdminCourses from "./pages/admin/AdminCourses";
import AdminTimetable from "./pages/admin/AdminTimetable";
import AdminComplaints from "./pages/admin/AdminComplaints";
import AdminAnnouncements from "./pages/admin/AdminAnnouncements";
import FacultyDashboard from "./pages/FacultyDashboard";
import FacultyRoute from "./components/FacultyRoute";
import NotFound from "./pages/NotFound";
import Loader from "./components/Loader";

export default function App() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) return <Loader />;

  const home = user
    ? (user.role === "admin" ? "/admin" : user.role === "faculty" ? "/faculty" : "/dashboard")
    : "/login";

  const showNavbar = user && user.role === "user" && !pathname.startsWith("/admin");

  return (
    <>
      {user && (
        <div className="floating-circles">
          {Array.from({ length: 12 }).map((_, index) => (
            <span key={index}></span>
          ))}
        </div>
      )}

      {showNavbar && <Navbar />}

      <Routes>
        <Route path="/" element={<Navigate to={home} />} />
        <Route path="/login" element={user ? <Navigate to={home} /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to={home} /> : <Register />} />

        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/faculty" element={<FacultyRoute><FacultyDashboard /></FacultyRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/courses" element={<ProtectedRoute><Courses /></ProtectedRoute>} />
        <Route path="/timetable" element={<ProtectedRoute><Timetable /></ProtectedRoute>} />
        <Route path="/attendance" element={<ProtectedRoute><Attendance /></ProtectedRoute>} />
        <Route path="/results" element={<ProtectedRoute><Results /></ProtectedRoute>} />
        <Route path="/complaints" element={<ProtectedRoute><Complaints /></ProtectedRoute>} />
        <Route path="/announcements" element={<ProtectedRoute><Announcements /></ProtectedRoute>} />

        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="students" element={<ManagePeople key="students" kind="students" />} />
          <Route path="faculty" element={<ManagePeople key="faculty" kind="faculty" />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="timetables" element={<AdminTimetable />} />
          <Route path="complaints" element={<AdminComplaints />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}