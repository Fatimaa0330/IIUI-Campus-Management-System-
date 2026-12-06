import { useEffect, useState } from "react";
import { api } from "../services/api";
import PageTitle from "../components/PageTitle";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import Message from "../components/Message";

export default function Announcements() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/announcements")
      .then(data => setItems(data.announcements || []))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  const filtered = items.filter(item =>
    `${item.title} ${item.message} ${item.audience}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <main className="container">
      <PageTitle
        title="University Announcements"
        subtitle="Stay informed about university news and important updates"
      />

      <Message text={error} />

      <div className="stats">
        <div className="stat">
          <span>📢</span>
          <b>{items.length}</b>
          <p>Total Announcements</p>
        </div>

        <div className="stat">
          <span>📰</span>
          <b>{filtered.length}</b>
          <p>Search Results</p>
        </div>
      </div>

      <section className="panel">
        <h3>🔍 Find Announcements</h3>

        <input
          className="search"
          placeholder="Search announcements..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </section>

      {filtered.length === 0 ? (
        <EmptyState text="No announcements found." />
      ) : (
        <div className="grid">
          {filtered.map(item => (
            <article
              className="card announcement-card"
              key={item._id}
            >
              <span className="tag">
                📢 {item.audience || "All"}
              </span>

              <h3>{item.title}</h3>

              <p style={{ lineHeight: 1.8 }}>
                {item.message}
              </p>

              <div className="list-row">
                <small>
                  📅 {item.createdAt
                    ? new Date(item.createdAt).toLocaleDateString()
                    : "Date unavailable"}
                </small>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}