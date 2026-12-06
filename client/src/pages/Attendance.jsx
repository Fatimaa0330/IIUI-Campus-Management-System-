import { useEffect, useState } from "react";
import { api } from "../services/api";
import PageTitle from "../components/PageTitle";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import Message from "../components/Message";

export default function Attendance() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/attendance")
      .then(data => setItems(data.attendance || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const totalPresent = items.reduce(
    (sum, item) => sum + Number(item.present || 0), 0
  );

  const totalClasses = items.reduce(
    (sum, item) => sum + Number(item.total || 0), 0
  );

  const overall = totalClasses
    ? Math.round((totalPresent / totalClasses) * 100)
    : 0;

  return (
    <main className="container">
      <PageTitle
        title="My Attendance"
        subtitle="Monitor your class attendance and academic participation"
      />

      <Message text={error} />

      {items.length === 0 ? (
        <EmptyState text="No attendance records yet." />
      ) : (
        <>
          <div className="stats">
            <div className="stat">
              <span>📚</span>
              <b>{items.length}</b>
              <p>Courses</p>
            </div>

            <div className="stat">
              <span>✅</span>
              <b>{totalPresent}</b>
              <p>Classes Attended</p>
            </div>

            <div className="stat">
              <span>📅</span>
              <b>{totalClasses}</b>
              <p>Total Classes</p>
            </div>

            <div className="stat">
              <span>📊</span>
              <b>{overall}%</b>
              <p>Overall Attendance</p>
            </div>
          </div>

          <section className="panel">
            <h3>Course Attendance Overview</h3>

            {items.map(item => {
              const percentage = item.total
                ? Math.round((item.present / item.total) * 100)
                : 0;

              return (
                <article className="list-row" key={item._id}>
                  <div className="section-heading">
                    <strong>{item.course?.title || "Course"}</strong>
                    <span className="tag">{percentage}%</span>
                  </div>

                  <p>
                    Present: {item.present} / {item.total}
                  </p>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.min(100, percentage)}%` }}
                    />
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}
    </main>
  );
}