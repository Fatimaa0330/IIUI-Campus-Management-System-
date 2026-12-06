
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const links = [
    { name: "Dashboard", path: "/dashboard" },
    { name: "Profile", path: "/profile" },
    { name: "Courses", path: "/courses" },
    { name: "Timetable", path: "/timetable" },
    { name: "Attendance", path: "/attendance" },
    { name: "Results", path: "/results" },
    { name: "Complaints", path: "/complaints" },
    { name: "Notices", path: "/announcements" },
  ];

  return (
    <header className="university-navbar">

      <div className="university-brand">
        <div className="university-logo">
          IIUI
        </div>

        <div className="university-title">
          <h2>IIUI </h2>
          <p>International Islamic University Islamabad</p>
        </div>
      </div>

      <button
        className="menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        {menuOpen ? "✕ Close" : "☰ Menu"}
      </button>

      <nav className={menuOpen ? "university-links open" : "university-links"}>
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              isActive ? "nav-pill active" : "nav-pill"
            }
          >
            {link.name}
          </NavLink>
        ))}

        {user?.role === "admin" && (
          <NavLink
            to="/admin"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              isActive ? "nav-pill active" : "nav-pill"
            }
          >
            Admin Panel
          </NavLink>
        )}

        <button className="nav-logout" onClick={handleLogout}>
          Logout ↗
        </button>
      </nav>

    </header>
  );
}
