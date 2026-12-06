import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Icon from "../Icon";

const links = [
  { to: "/admin", label: "Dashboard", icon: "grid", end: true },
  { to: "/admin/students", label: "Students", icon: "users" },
  { to: "/admin/faculty", label: "Faculty", icon: "userCheck" },
  { to: "/admin/courses", label: "Courses", icon: "book" },
  { to: "/admin/timetables", label: "Timetables", icon: "calendar" },
  { to: "/admin/complaints", label: "Complaints", icon: "message" },
  { to: "/admin/announcements", label: "Announcements", icon: "bell" },
];

export default function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const closeMenu = () => setMenuOpen(false);
  const handleLogout = () => { logout(); navigate("/login"); };

  return <div className="portal-shell">
    <aside className={`portal-sidebar ${menuOpen ? "is-open" : ""}`}>
      <div className="portal-brand"><div className="portal-logo">IIUI</div><div><strong>IIUI</strong><small>Admin Portal</small></div><button className="portal-mobile-close" onClick={closeMenu} aria-label="Close menu">×</button></div>
      <div className="portal-menu-label">WORKSPACE</div>
      <nav className="portal-nav">{links.map(link => <NavLink key={link.to} to={link.to} end={link.end} onClick={closeMenu} className={({isActive}) => isActive ? "portal-link active" : "portal-link"}><Icon name={link.icon}/><span>{link.label}</span></NavLink>)}</nav>
      <div className="portal-sidebar-bottom"><div className="portal-access"><span className="portal-access-dot"/><div><b>Administrator</b><small>Secure access</small></div></div><button className="portal-logout" onClick={handleLogout}><Icon name="logout"/><span>Sign out</span></button></div>
    </aside>
    {menuOpen && <button className="portal-overlay" aria-label="Close navigation" onClick={closeMenu}/>}
    <main className="portal-main">
      <header className="portal-topbar"><div className="portal-topbar-left"><button className="portal-menu-toggle" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Icon name="menu"/></button><div><strong>IIUI</strong></div></div><div className="portal-user"><span className="portal-user-avatar">{(user?.name || "A").charAt(0).toUpperCase()}</span><div><b>{user?.name || "Administrator"}</b><small>Admin</small></div></div></header>
      <section className="portal-content"><Outlet/></section>
    </main>
  </div>;
}
