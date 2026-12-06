import { useEffect, useRef, useState } from "react";
import { api } from "../services/api";
import PageTitle from "../components/PageTitle";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import Message from "../components/Message";
import StatusBadge from "../components/StatusBadge";

export default function Complaints() {
  const [items, setItems] = useState([]);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);

  const textRef = useRef(null);

  async function loadItems() {
    try {
      const data = await api("/complaints");
      setItems(data.complaints || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  function formatText(type) {
    const textarea = textRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    if (start === end) return;

    const selected = description.substring(start, end);

    const markers = {
      bold: ["**", "**"],
      underline: ["__", "__"],
      highlight: ["==", "=="]
    };

    const [before, after] = markers[type];

    const updated =
      description.substring(0, start) +
      before + selected + after +
      description.substring(end);

    setDescription(updated);
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await api("/complaints", {
        method: "POST",
        body: JSON.stringify({ subject, description })
      });

      setSubject("");
      setDescription("");
      setSuccess("Your complaint has been submitted.");
      await loadItems();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Loader />;

  return (
    <main className="container">
      <PageTitle
        title="Student Complaints"
        subtitle="Submit your concerns and track their progress"
      />

      <Message text={error} />
      <Message text={success} type="success" />

      <div className="stats">
        <div className="stat">
          <span>📝</span>
          <b>{items.length}</b>
          <p>Total Complaints</p>
        </div>

        <div className="stat">
          <span>⏳</span>
          <b>{items.filter(i => i.status === "Pending").length}</b>
          <p>Pending Complaints</p>
        </div>

        <div className="stat">
          <span>✅</span>
          <b>{items.filter(i => i.status === "Resolved").length}</b>
          <p>Resolved Complaints</p>
        </div>
      </div>

      <form className="panel" onSubmit={submit}>
        <h3>✉ Submit a Complaint</h3>
        <p className="hint">
          Describe your concern clearly so the administration can assist you.
        </p>

        <label className="field">
          Subject
          <input
            value={subject}
            onChange={e => setSubject(e.target.value)}
            placeholder="Enter complaint subject"
            required
          />
        </label>

        <label className="field">
          Details
        </label>

        <div className="format-toolbar">
          <button type="button" onClick={() => formatText("bold")}>
            B
          </button>
          <button type="button" onClick={() => formatText("underline")}>
            U
          </button>
          <button type="button" onClick={() => formatText("highlight")}>
            Highlight
          </button>
        </div>

        <textarea
          ref={textRef}
          className="field"
          style={{
            width: "100%",
            padding: 13,
            background: "var(--surface)",
            color: "var(--text)",
            border: "1px solid var(--border)",
            borderRadius: 9,
            minHeight: 130
          }}
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Write your complaint here..."
          required
        />

        <button className="primary">Submit Complaint →</button>
      </form>

      <section className="panel">
        <h3>📋 My Complaints</h3>

        {items.length === 0 ? (
          <EmptyState text="No complaints submitted yet." />
        ) : (
          items.map(item => (
            <article className="card complaint-card" key={item._id}>
              <div className="section-heading">
                <h3>{item.subject}</h3>
                <StatusBadge status={item.status} />
              </div>

              <p>{item.description}</p>

              {item.response && (
                <div className="reply-box">
                  <b>Admin Reply</b>
                  <p>{item.response}</p>
                </div>
              )}
            </article>
          ))
        )}
      </section>
    </main>
  );
}