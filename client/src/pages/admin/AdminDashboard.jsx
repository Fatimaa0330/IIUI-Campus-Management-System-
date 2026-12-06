import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import EmptyState from "../../components/EmptyState";
import Icon from "../../components/Icon";
import StatCard from "../../components/admin/StatCard";
import AdminHeader from "../../components/admin/AdminHeader";

const quickLinks = [
  { to: "/admin/students", icon: "users", title: "Manage students", text: "Add, edit, search and remove student records." },
  { to: "/admin/faculty", icon: "userCheck", title: "Manage faculty", text: "Keep faculty member details up to date." },
  { to: "/admin/courses", icon: "book", title: "Manage courses", text: "Create courses and assign teachers." },
  { to: "/admin/timetables", icon: "calendar", title: "Manage timetables", text: "Schedule classes with clash checking." },
  { to: "/admin/complaints", icon: "message", title: "Review complaints", text: "Reply to students and update status." },
  { to: "/admin/announcements", icon: "bell", title: "Announcements", text: "Publish notices for students or faculty." }
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/admin/stats").then(setStats).catch(err => setError(err.message));
  }, []);

  if (!stats && !error) return <Loader />;
  const total = stats?.complaints.total || 0;
  const percent = value => (total ? Math.round((value / total) * 100) : 0);
  const maxDept = Math.max(1, ...(stats?.byDepartment.map(d => d.count) || [1]));

  return (
    <>
      <AdminHeader title={`Welcome back, ${user.name}`} subtitle="Here is what is happening on campus today." />
      <Message text={error} />
      {stats && <>
        <div className="stat-grid">
          <StatCard icon="users" label="Students" value={stats.students} note={`${stats.activeStudents} active`} />
          <StatCard icon="userCheck" label="Faculty" value={stats.faculty} note="Teaching staff" tone="gold" />
          <StatCard icon="book" label="Courses" value={stats.courses} note={`${stats.classes} scheduled classes`} tone="blue" />
          <StatCard icon="message" label="Open complaints" value={stats.complaints.pending + stats.complaints.inProgress} note={`${stats.complaints.resolved} resolved`} tone="red" />
        </div>

        <div className="two-col">
          <section className="card-block">
            <h2 className="block-title">Complaint status</h2>
            {total === 0 ? <EmptyState text="No complaints yet." /> : <div className="bars">
              {[["Pending", stats.complaints.pending, "bar-red"], ["In Progress", stats.complaints.inProgress, "bar-gold"], ["Resolved", stats.complaints.resolved, "bar-green"]].map(([label, value, cls]) => (
                <div className="bar-row" key={label}>
                  <div className="bar-label"><span>{label}</span><b>{value}</b></div>
                  <div className="bar-track"><div className={`bar-fill ${cls}`} style={{ width: `${percent(value)}%` }} /></div>
                </div>
              ))}
            </div>}
          </section>

          <section className="card-block">
            <h2 className="block-title">Students by department</h2>
            {stats.byDepartment.length === 0 ? <EmptyState text="No students yet." /> : <div className="bars">
              {stats.byDepartment.map(item => (
                <div className="bar-row" key={item.department}>
                  <div className="bar-label"><span>{item.department}</span><b>{item.count}</b></div>
                  <div className="bar-track"><div className="bar-fill bar-green" style={{ width: `${(item.count / maxDept) * 100}%` }} /></div>
                </div>
              ))}
            </div>}
          </section>
        </div>

        <div className="two-col">
          <section className="card-block">
            <div className="block-head"><h2 className="block-title">Recent complaints</h2><Link to="/admin/complaints">View all</Link></div>
            {stats.recentComplaints.length === 0 ? <EmptyState text="No complaints received." /> :
              stats.recentComplaints.map(item => (
                <div className="mini-row" key={item._id}>
                  <div><b>{item.subject}</b><small>{item.user?.name || "Student"} • {new Date(item.createdAt).toLocaleDateString()}</small></div>
                  <span className={`badge badge-${item.status.replace(" ", "").toLowerCase()}`}>{item.status}</span>
                </div>
              ))}
          </section>

          <section className="card-block">
            <div className="block-head"><h2 className="block-title">Newest students</h2><Link to="/admin/students">View all</Link></div>
            {stats.recentStudents.length === 0 ? <EmptyState text="No students yet." /> :
              stats.recentStudents.map(item => (
                <div className="mini-row" key={item._id}>
                  <div className="person"><div className="avatar sm">{item.name.charAt(0)}</div><div><b>{item.name}</b><small>{item.rollNo || item.email}</small></div></div>
                  <span className={`badge badge-${item.status.toLowerCase()}`}>{item.status}</span>
                </div>
              ))}
          </section>
        </div>

        <h2 className="section-heading">Quick actions</h2>
        <div className="quick-grid">
          {quickLinks.map(item => (
            <Link className="quick-card" to={item.to} key={item.to}>
              <div className="quick-icon"><Icon name={item.icon} size={22} /></div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </Link>
          ))}
        </div>
      </>}
    </>
  );
}
