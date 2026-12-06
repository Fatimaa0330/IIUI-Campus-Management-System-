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

// One page used for both Students and Faculty. "kind" decides the labels and fields.
const CONFIG = {
  students: {
    title: "Student Management", subtitle: "Add, view, update, delete and search student records.",
    single: "Student", icon: "users", idField: "rollNo", idLabel: "Roll number",
    empty: { name: "", email: "", password: "", rollNo: "", department: "Software Engineering", semester: 1, phone: "", status: "Active" }
  },
  faculty: {
    title: "Faculty Management", subtitle: "Add, view, update, delete and search faculty records.",
    single: "Faculty member", icon: "userCheck", idField: "employeeId", idLabel: "Employee ID",
    empty: { name: "", email: "", password: "", employeeId: "", department: "Software Engineering", designation: "", phone: "", status: "Active" }
  }
};

export default function ManagePeople({ kind }) {
  const cfg = CONFIG[kind];
  const [people, setPeople] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);      // null = closed; object = add/edit modal
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [toast, showToast, closeToast] = useToast();

  async function load() {
    try {
      const data = await api(`/admin/${kind}?search=${encodeURIComponent(search)}&status=${status}`);
      setPeople(data.people);
      setError("");
    } catch (err) { setError(err.message); }
    setLoading(false);
  }

  // Reload when the page type, search text or filter changes (small delay while typing).
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [kind, search, status]);

  function openAdd() { setEditingId(null); setForm({ ...cfg.empty }); setFormError(""); }
  function openEdit(person) {
    setEditingId(person._id);
    setForm({ ...cfg.empty, ...person, password: "" });
    setFormError("");
  }
  const setField = field => e => setForm({ ...form, [field]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setFormError("");
    if (!editingId && form.password.length < 6) return setFormError("Password must be at least 6 characters.");
    setSaving(true);
    try {
      const body = { ...form };
      if (!body.password) delete body.password;
      delete body._id; delete body.createdAt; delete body.updatedAt; delete body.__v; delete body.role;
      const data = await api(editingId ? `/admin/${kind}/${editingId}` : `/admin/${kind}`, {
        method: editingId ? "PUT" : "POST", body: JSON.stringify(body)
      });
      showToast(data.message);
      setForm(null);
      load();
    } catch (err) { setFormError(err.message); }
    setSaving(false);
  }

  async function toggleStatus(person) {
    try {
      await api(`/admin/${kind}/${person._id}`, { method: "PUT", body: JSON.stringify({ status: person.status === "Active" ? "Inactive" : "Active" }) });
      showToast(`${person.name} is now ${person.status === "Active" ? "inactive" : "active"}.`);
      load();
    } catch (err) { showToast(err.message, "error"); }
  }

  async function remove() {
    setSaving(true);
    try {
      const data = await api(`/admin/${kind}/${toDelete._id}`, { method: "DELETE" });
      showToast(data.message);
      setToDelete(null);
      load();
    } catch (err) { showToast(err.message, "error"); setToDelete(null); }
    setSaving(false);
  }

  const active = people.filter(p => p.status === "Active").length;

  return (
    <>
      <AdminHeader title={cfg.title} subtitle={cfg.subtitle}>
        <button className="btn primary-btn" onClick={openAdd}><Icon name="plus" /> Add {cfg.single.toLowerCase()}</button>
      </AdminHeader>
      <Message text={error} />

      <div className="stat-grid three">
        <StatCard icon={cfg.icon} label={`Shown ${kind}`} value={people.length} />
        <StatCard icon="check" label="Active" value={active} tone="blue" />
        <StatCard icon="clock" label="Inactive" value={people.length - active} tone="red" />
      </div>

      <section className="card-block">
        <div className="toolbar">
          <div className="search-box"><Icon name="search" /><input placeholder={`Search by name, email, ${cfg.idLabel.toLowerCase()} or department...`} value={search} onChange={e => setSearch(e.target.value)} /></div>
          <select className="select" value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">All statuses</option><option>Active</option><option>Inactive</option>
          </select>
        </div>

        {loading ? <Loader /> : people.length === 0 ? <EmptyState text={`No ${kind} found.`} /> :
          <div className="table-wrap"><table className="data-table">
            <thead><tr><th>Name</th><th>{cfg.idLabel}</th><th>Department</th><th>{kind === "students" ? "Semester" : "Designation"}</th><th>Phone</th><th>Status</th><th className="right">Actions</th></tr></thead>
            <tbody>{people.map(person => (
              <tr key={person._id}>
                <td><div className="person"><div className="avatar sm">{person.name.charAt(0)}</div><div><b>{person.name}</b><small>{person.email}</small></div></div></td>
                <td>{person[cfg.idField] || "—"}</td>
                <td>{person.department || "—"}</td>
                <td>{kind === "students" ? person.semester : (person.designation || "—")}</td>
                <td>{person.phone || "—"}</td>
                <td><button className={`badge badge-${person.status.toLowerCase()} badge-btn`} title="Click to change status" onClick={() => toggleStatus(person)}>{person.status}</button></td>
                <td className="right"><div className="row-actions">
                  <button className="icon-btn" title="Edit" onClick={() => openEdit(person)}><Icon name="edit" /></button>
                  <button className="icon-btn danger-icon" title="Delete" onClick={() => setToDelete(person)}><Icon name="trash" /></button>
                </div></td>
              </tr>
            ))}</tbody>
          </table></div>}
      </section>

      {form && <Modal title={editingId ? `Edit ${cfg.single.toLowerCase()}` : `Add ${cfg.single.toLowerCase()}`} onClose={() => setForm(null)}>
        <form onSubmit={save} className="modal-form">
          <Message text={formError} />
          <div className="form-grid">
            <label className="field">Full name<input value={form.name} onChange={setField("name")} required /></label>
            <label className="field">Email<input type="email" value={form.email} onChange={setField("email")} required /></label>
            <label className="field">{editingId ? "New password (leave empty to keep)" : "Password"}
              <input type="password" value={form.password} onChange={setField("password")} placeholder="Minimum 6 characters" required={!editingId} /></label>
            <label className="field">{cfg.idLabel}<input value={form[cfg.idField] || ""} onChange={setField(cfg.idField)} /></label>
            <label className="field">Department<input value={form.department} onChange={setField("department")} /></label>
            {kind === "students"
              ? <label className="field">Semester<select value={form.semester} onChange={setField("semester")}>{[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
              : <label className="field">Designation<input value={form.designation} onChange={setField("designation")} placeholder="e.g. Lecturer" /></label>}
            <label className="field">Phone<input value={form.phone} onChange={setField("phone")} /></label>
            <label className="field">Status<select value={form.status} onChange={setField("status")}><option>Active</option><option>Inactive</option></select></label>
          </div>
          <div className="modal-foot inline">
            <button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancel</button>
            <button className="btn primary-btn" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : `Add ${cfg.single.toLowerCase()}`}</button>
          </div>
        </form>
      </Modal>}

      {toDelete && <ConfirmDialog text={`Delete ${toDelete.name}? Their related complaints, attendance and results will also be removed. This cannot be undone.`}
        busy={saving} onConfirm={remove} onCancel={() => setToDelete(null)} />}
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
