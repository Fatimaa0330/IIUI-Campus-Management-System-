import { useEffect, useState } from "react";
import { api } from "../../services/api";
import Loader from "../../components/Loader";
import Message from "../../components/Message";
import EmptyState from "../../components/EmptyState";
import Icon from "../../components/Icon";
import Toast, { useToast } from "../../components/Toast";
import Modal from "../../components/admin/Modal";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import AdminHeader from "../../components/admin/AdminHeader";

const emptyForm = { title: "", message: "", audience: "All" };

export default function AdminAnnouncements() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ ...emptyForm });
  const [editing, setEditing] = useState(null);   // announcement being edited in the modal
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [toast, showToast, closeToast] = useToast();

  async function load() {
    try {
      const data = await api("/announcements");
      setItems(data.announcements);
      setError("");
    } catch (err) { setError(err.message); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function publish(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await api("/announcements", { method: "POST", body: JSON.stringify(form) });
      showToast(data.message);
      setForm({ ...emptyForm });
      load();
    } catch (err) { showToast(err.message, "error"); }
    setSaving(false);
  }

  async function saveEdit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = await api(`/announcements/${editing._id}`, { method: "PUT", body: JSON.stringify({ title: editing.title, message: editing.message, audience: editing.audience }) });
      showToast(data.message);
      setEditing(null);
      load();
    } catch (err) { showToast(err.message, "error"); }
    setSaving(false);
  }

  async function remove() {
    setSaving(true);
    try {
      const data = await api(`/announcements/${toDelete._id}`, { method: "DELETE" });
      showToast(data.message);
      setToDelete(null);
      load();
    } catch (err) { showToast(err.message, "error"); setToDelete(null); }
    setSaving(false);
  }

  return (
    <>
      <AdminHeader title="University Announcements" subtitle="Create, publish, edit and delete announcements." />
      <Message text={error} />

      <div className="two-col uneven">
        <form className="card-block" onSubmit={publish}>
          <h2 className="block-title">New announcement</h2>
          <label className="field">Title<input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required /></label>
          <label className="field">Audience
            <select value={form.audience} onChange={e => setForm({ ...form, audience: e.target.value })}><option>All</option><option>Students</option><option>Faculty</option></select></label>
          <label className="field">Message<textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} required /></label>
          <button className="btn primary-btn full" disabled={saving}><Icon name="bell" /> {saving ? "Publishing..." : "Publish"}</button>
        </form>

        <section>
          {loading ? <Loader /> : items.length === 0 ? <div className="card-block"><EmptyState text="No announcements yet." /></div> :
            <div className="stack">{items.map(item => (
              <article className="item-card" key={item._id}>
                <div className="item-card-top"><span className="tag-pill">{item.audience}</span><small>{new Date(item.createdAt).toLocaleDateString()}</small></div>
                <h3>{item.title}</h3>
                <p>{item.message}</p>
                <div className="item-actions">
                  <button className="btn ghost sm" onClick={() => setEditing({ ...item })}><Icon name="edit" size={15} /> Edit</button>
                  <button className="btn danger-outline sm" onClick={() => setToDelete(item)}><Icon name="trash" size={15} /> Delete</button>
                </div>
              </article>
            ))}</div>}
        </section>
      </div>

      {editing && <Modal title="Edit announcement" onClose={() => setEditing(null)}>
        <form onSubmit={saveEdit} className="modal-form">
          <label className="field">Title<input value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })} required /></label>
          <label className="field">Audience
            <select value={editing.audience} onChange={e => setEditing({ ...editing, audience: e.target.value })}><option>All</option><option>Students</option><option>Faculty</option></select></label>
          <label className="field">Message<textarea value={editing.message} onChange={e => setEditing({ ...editing, message: e.target.value })} required /></label>
          <div className="modal-foot inline">
            <button type="button" className="btn ghost" onClick={() => setEditing(null)}>Cancel</button>
            <button className="btn primary-btn" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button>
          </div>
        </form>
      </Modal>}

      {toDelete && <ConfirmDialog text={`Delete the announcement "${toDelete.title}"?`} busy={saving} onConfirm={remove} onCancel={() => setToDelete(null)} />}
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
