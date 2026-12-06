
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import PageTitle from "../components/PageTitle";
import Loader from "../components/Loader";
import Message from "../components/Message";

export default function Dashboard() {
  const { user } = useAuth();

  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const data = await api("/dashboard");
        setSummary(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadData();
  }, []);

  if (!summary && !error) return <Loader />;

  const profile = summary?.profile || user || {};

  const courses = summary?.courses ?? 0;
  const complaints = summary?.complaints ?? 0;
  const announcements = summary?.announcements ?? 0;

  const gpa = summary?.gpa ?? profile?.gpa;
  const cgpa = summary?.cgpa ?? profile?.cgpa;

  const details = [
    ["Registration No", profile.registrationNo || profile.rollNumber || "Not available"],
    ["Department", profile.department || "Software Engineering"],
    ["Program", profile.program || "BS Software Engineering"],
    ["Semester", profile.semester || "Not available"],
  ];

  return (
    <main className="container dashboard">

      {/* Welcome Section */}
      <section className="welcome-box">
        <div>
          <span className="welcome-tag">STUDENT PORTAL</span>
          <h1>Welcome, {user?.name || "Student"}!</h1>
          <p>Your academic journey, all in one place.</p>
        </div>

        <div className="welcome-icon">🎓</div>
      </section>

      <Message text={error} />

      {/* Profile Details */}
      <section className="panel profile-section">
        <div className="section-heading">
          <div>
            <h2>My Profile</h2>
            <p>Your personal academic information</p>
          </div>
          <Link to="/profile" className="profile-link">
            View Profile →
          </Link>
        </div>

        <div className="profile-details">
          <div className="profile-avatar">
            {(user?.name || "S").charAt(0).toUpperCase()}
          </div>

          <div className="profile-name">
            <h3>{user?.name || "Student"}</h3>
            <p>{user?.email || "Email not available"}</p>
            <span className="tag">Student</span>
          </div>
        </div>

        <div className="details-grid">
          {details.map(([label, value]) => (
            <div className="detail-item" key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </section>

      {/* Academic Performance */}
      <section className="academic-section">
        <div className="section-heading">
          <div>
            <h2>Academic Performance</h2>
            <p>Track your academic progress</p>
          </div>
        </div>

        <div className="grid academic-grid">
          <div className="academic-card">
            <span className="academic-icon">📊</span>
            <div>
              <p>Current GPA</p>
              <h2>{gpa ?? "N/A"}</h2>
              <small>Semester Performance</small>
            </div>
          </div>

          <div className="academic-card">
            <span className="academic-icon">🏆</span>
            <div>
              <p>Overall CGPA</p>
              <h2>{cgpa ?? "N/A"}</h2>
              <small>Cumulative Performance</small>
            </div>
          </div>

          <div className="academic-card">
            <span className="academic-icon">📚</span>
            <div>
              <p>Enrolled Courses</p>
              <h2>{courses}</h2>
              <small>Current Courses</small>
            </div>
          </div>
        </div>
      </section>

      {/* Portal Statistics */}
      <section className="stats-section">
        <div className="section-heading">
          <div>
            <h2>Portal Overview</h2>
            <p>Your student portal activity</p>
          </div>
        </div>

        <div className="stats">
          <div className="stat dashboard-stat">
            <span>📖</span>
            <b>{courses}</b>
            <p>My Courses</p>
          </div>

          <div className="stat dashboard-stat">
            <span>📝</span>
            <b>{complaints}</b>
            <p>My Complaints</p>
          </div>

          <div className="stat dashboard-stat">
            <span>📢</span>
            <b>{announcements}</b>
            <p>Announcements</p>
          </div>
        </div>
      </section>

      {/* Existing Quick Access Cards */}
      <section className="quick-section">
        <div className="section-heading">
          <div>
            <h2>Quick Access</h2>
            <p>Explore your university services</p>
          </div>
        </div>

        <div className="grid">
          <Link className="card link-card dashboard-card" to="/courses">
            <span className="quick-icon">📚</span>
            <h3>Current Courses</h3>
            <p>View your enrolled courses and learning materials.</p>
            <span className="card-arrow">Explore →</span>
          </Link>

          <Link className="card link-card dashboard-card" to="/attendance">
            <span className="quick-icon">📅</span>
            <h3>Attendance</h3>
            <p>Check your attendance records and progress.</p>
            <span className="card-arrow">Explore →</span>
          </Link>

          <Link className="card link-card dashboard-card" to="/results">
            <span className="quick-icon">🏆</span>
            <h3>Results</h3>
            <p>View your semester results and grades.</p>
            <span className="card-arrow">Explore →</span>
          </Link>

          <Link className="card link-card dashboard-card" to="/complaints">
            <span className="quick-icon">💬</span>
            <h3>Student Complaints</h3>
            <p>Submit and track your university complaints.</p>
            <span className="card-arrow">Explore →</span>
          </Link>
        </div>
      </section>

      {/* Announcements */}
      <section className="panel announcement-box">
        <span className="quick-icon">📢</span>
        <div>
          <h3>Stay Updated!</h3>
          <p>
            Check the announcements section regularly for
            important university updates and notices.
          </p>
          <Link to="/announcements" className="profile-link">
            View Announcements →
          </Link>
        </div>
      </section>

    </main>
  );
}
