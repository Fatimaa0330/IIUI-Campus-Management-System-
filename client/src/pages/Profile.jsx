import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import PageTitle from "../components/PageTitle";

export default function Profile() {
  const { user } = useAuth();

  const details = [
    { icon: "✉️", label: "Email Address", value: user?.email || "Not available" },
    { icon: "🎓", label: "Department", value: user?.department || "Software Engineering" },
    { icon: "📚", label: "Program", value: user?.program || "BS Software Engineering" },
    { icon: "🏷️", label: "Registration Number", value: user?.registrationNo || user?.rollNumber || "Not available" },
    { icon: "📅", label: "Semester", value: user?.semester || "Not available" },
    { icon: "🔐", label: "Account Role", value: user?.role || "Student" }
  ];

  return (
    <main className="container">
      <PageTitle
        title="My Profile"
        subtitle="Your personal and academic information"
      />

      <section className="profile-hero">
        <div className="profile-avatar">
          {(user?.name || "S").charAt(0).toUpperCase()}
        </div>

        <div>
          <span className="welcome-tag">STUDENT ACCOUNT</span>
          <h2>{user?.name || "Student"}</h2>
          <p>{user?.email || "Email not available"}</p>
          <span className="tag">{user?.role || "Student"}</span>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <h2>Personal Information</h2>
          <p className="hint">Your registered account details</p>
        </div>
      </div>

      <section className="profile-info-grid">
        {details.map((item) => (
          <article className="profile-info" key={item.label}>
            <span>{item.icon} {item.label}</span>
            <strong>{item.value}</strong>
          </article>
        ))}
      </section>

      <section className="panel" style={{ marginTop: 25 }}>
        <h3>Account Information</h3>
        <p className="hint">
          This information is displayed from your registered university
          account.
        </p>
        <Link to="/dashboard" className="button-link">
          <button className="primary">← Back to Dashboard</button>
        </Link>
      </section>
    </main>
  );
}