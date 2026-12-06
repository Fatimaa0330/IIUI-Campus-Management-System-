import { useEffect, useState } from "react";
import { api } from "../../services/api";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import EmptyState from "../../components/EmptyState";
import Icon from "../../components/Icon";
import Toast, { useToast } from "../../components/Toast";
import Modal from "../../components/admin/Modal";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import StatCard from "../../components/admin/StatCard";
import AdminHeader from "../../components/admin/AdminHeader";

const badgeClass = status => `badge badge-${status.replace(" ", "").toLowerCase()}`;

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [review, setReview] = useState(null);   // complaint being reviewed
  const [status, setStatus] = useState("Pending");
  const [response, setResponse] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [toast, showToast, closeToast] = useToast();

  async function load() {
    try {
      const data = await api("/complaints/all");
      setComplaints(data.complaints);
      setError("");
    } catch (err) { setError(err.message); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function openReview(item) { setReview(item); setStatus(item.status); setResponse(item.response || ""); }

  async function saveReview(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await api(`/complaints/${review._id}`, { method: "PUT", body: JSON.stringify({ status, response }) });
      showToast(data.message);
      setReview(null);
      load();
    } catch (err) { showToast(err.message, "error"); }
    setSaving(false);
  }

  async function remove() {
    setSaving(true);
    try {
      const data = await api(`/complaints/${toDelete._id}`, { method: "DELETE" });
      showToast(data.message);
      setToDelete(null);
      load();
    } catch (err) { showToast(err.message, "error"); setToDelete(null); }
    setSaving(false);
  }

  const count = name => complaints.filter(c => c.status === name).length;
  const text = search.trim().toLowerCase();
  const shown = complaints.filter(c =>
    (filter === "All" || c.status === filter) &&
    (!text || c.subject.toLowerCase().includes(text) || c.description.toLowerCase().includes(text) || (c.user?.name || "").toLowerCase().includes(text)));

  return (
    <>
      <AdminHeader title="Complaint Management" subtitle="Review student complaints, reply and update their status." />
      <Message text={error} />

      <div className="stat-grid">
        <StatCard icon="message" label="Total" value={complaints.length} />
        <StatCard icon="clock" label="Pending" value={count("Pending")} tone="red" />
        <StatCard icon="eye" label="In progress" value={count("In Progress")} tone="gold" />
        <StatCard icon="check" label="Resolved" value={count("Resolved")} tone="blue" />
      </div>

      <section className="card-block">
        <div className="toolbar">
          <div className="search-box"><Icon name="search" /><input placeholder="Search complaints or student name..." value={search} onChange={e => setSearch(e.target.value)} /></div>
          <div className="tabs">{["All", "Pending", "In Progress", "Resolved"].map(tab => (
            <button key={tab} className={filter === tab ? "tab active" : "tab"} onClick={() => setFilter(tab)}>{tab}</button>
          ))}</div>
        </div>
      </section>

      {loading ? <Loader /> : shown.length === 0 ? <section className="card-block"><EmptyState text="No complaints match your filter." /></section> :
        <div className="card-grid wide">{shown.map(item => (
          <article className="item-card" key={item._id}>
            <div className="item-card-top"><span className={badgeClass(item.status)}>{item.status}</span><small>{new Date(item.createdAt).toLocaleDateString()}</small></div>
            <h3>{item.subject}</h3>
            <p className="clamp">{item.description}</p>
            <ul className="meta-list">
              <li><Icon name="users" size={15} /> {item.user?.name || "Student"}{item.user?.rollNo ? ` (${item.user.rollNo})` : ""}</li>
              {item.response && <li><Icon name="check" size={15} /> Replied</li>}
            </ul>
            <div className="item-actions">
              <button className="btn primary-btn sm" onClick={() => openReview(item)}><Icon name="eye" size={15} /> Review</button>
              <button className="btn danger-outline sm" onClick={() => setToDelete(item)}><Icon name="trash" size={15} /> Delete</button>
            </div>
          </article>
        ))}</div>}

      {review && <Modal title="Review complaint" onClose={() => setReview(null)}>
        <form onSubmit={saveReview} className="modal-form">
          <div className="detail-box">
            <b>{review.subject}</b>
            <p>{review.description}</p>
            <small>From {review.user?.name || "Student"} • {new Date(review.createdAt).toLocaleString()}</small>
          </div>
          <label className="field">Status
            <select value={status} onChange={e => setStatus(e.target.value)}><option>Pending</option><option>In Progress</option><option>Resolved</option></select></label>
          <label className="field">Reply to student<textarea value={response} onChange={e => setResponse(e.target.value)} placeholder="Write a short reply (optional)" /></label>
          <div className="modal-foot inline">
            <button type="button" className="btn ghost" onClick={() => setReview(null)}>Cancel</button>
            <button className="btn primary-btn" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
          </div>
        </form>
      </Modal>}

      {toDelete && <ConfirmDialog text={`Delete the complaint "${toDelete.subject}"? This cannot be undone.`} busy={saving} onConfirm={remove} onCancel={() => setToDelete(null)} />}
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
