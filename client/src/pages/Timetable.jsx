import { useEffect, useState } from "react";
import { api } from "../services/api";
import PageTitle from "../components/PageTitle";
import Loader from "../components/Loader";
import Message from "../components/Message";
import EmptyState from "../components/EmptyState";

const DAYS = [
  "Monday", "Tuesday", "Wednesday",
  "Thursday", "Friday", "Saturday"
];

export default function Timetable() {
  const [slots, setSlots] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/timetables")
      .then(data => setSlots(data.timetable || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <main className="container">
      <PageTitle
        title="Class Timetable"
        subtitle="Your weekly academic schedule"
      />

      <Message text={error} />

      {slots.length === 0 ? (
        <EmptyState text="No classes have been scheduled yet." />
      ) : (
        <>
          <div className="stats">
            <div className="stat">
              <span>📅</span>
              <b>{DAYS.filter(day => slots.some(s => s.day === day)).length}</b>
              <p>Active Days</p>
            </div>

            <div className="stat">
              <span>📚</span>
              <b>{slots.length}</b>
              <p>Scheduled Classes</p>
            </div>
          </div>

          <div className="grid">
            {DAYS.filter(day => slots.some(s => s.day === day)).map(day => (
              <section className="card schedule-card" key={day}>
                <span className="tag">📆 {day}</span>

                {slots.filter(s => s.day === day).map(slot => (
                  <article className="list-row" key={slot._id}>
                    <h3>
                      {slot.course?.code} - {slot.course?.title}
                    </h3>

                    <p>🕒 {slot.startTime} - {slot.endTime}</p>
                    <p>📍 Room {slot.room}</p>

                    {slot.teacher && (
                      <p>👨‍🏫 {slot.teacher}</p>
                    )}
                  </article>
                ))}
              </section>
            ))}
          </div>
        </>
      )}
    </main>
  );
}