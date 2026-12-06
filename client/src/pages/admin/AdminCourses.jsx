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

const emptyForm = { code: "", title: "", teacher: "", credits: 3, department: "Software Engineering", semester: 1 };

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [toast, showToast, closeToast] = useToast();

  async function load() {
    try {
      const data = await api(`/courses?search=${encodeURIComponent(search)}`);
      setCourses(data.courses);
      setError("");
    } catch (err) { setError(err.message); }
    setLoading(false);
  }

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [search]);

  // Teacher names for the suggestion list in the form.
  useEffect(() => {
    api("/admin/faculty").then(data => setTeachers(data.people.map(p => p.name))).catch(() => {});
  }, []);

  function openAdd() { setEditingId(null); setForm({ ...emptyForm }); setFormError(""); }
  function openEdit(course) { setEditingId(course._id); setForm({ ...emptyForm, ...course }); setFormError(""); }
  const setField = field => e => setForm({ ...form, [field]: e.target.value });

  async function save(e) {
    e.preventDefault();
    setFormError(""); setSaving(true);
    try {
      const body = { code: form.code, title: form.title, teacher: form.teacher, credits: Number(form.credits), department: form.department, semester: Number(form.semester) };
      const data = await api(editingId ? `/courses/${editingId}` : "/courses", { method: editingId ? "PUT" : "POST", body: JSON.stringify(body) });
      showToast(data.message);
      setForm(null);
      load();
    } catch (err) { setFormError(err.message); }
    setSaving(false);
  }

  async function remove() {
    setSaving(true);
    try {
      const data = await api(`/courses/${toDelete._id}`, { method: "DELETE" });
      showToast(data.message);
      setToDelete(null);
      load();
    } catch (err) { showToast(err.message, "error"); setToDelete(null); }
    setSaving(false);
  }

  return (
    <>
      <AdminHeader title="Course Management" subtitle="Create, update, view and manage courses.">
        <button className="btn primary-btn" onClick={openAdd}><Icon name="plus" /> Add course</button>
      </AdminHeader>
      <Message text={error} />

      <section className="card-block">
        <div className="toolbar">
          <div className="search-box"><Icon name="search" /><input placeholder="Search by code, title or teacher..." value={search} onChange={e => setSearch(e.target.value)} /></div>
          <span className="count-pill">{courses.length} course{courses.length === 1 ? "" : "s"}</span>
        </div>
      </section>

      {loading ? <Loader /> : courses.length === 0 ? <section className="card-block"><EmptyState text="No courses found." /></section> :
        <div className="card-grid">{courses.map(course => (
          <article className="item-card" key={course._id}>
            <div className="item-card-top"><span className="tag-pill">{course.code}</span><span className="credit-pill">{course.credits} CH</span></div>
            <h3>{course.title}</h3>
            <ul className="meta-list">
              <li><Icon name="userCheck" size={15} /> {course.teacher || "Teacher not assigned"}</li>
              <li><Icon name="book" size={15} /> {course.department} • Semester {course.semester}</li>
            </ul>
            <div className="item-actions">
              <button className="btn ghost sm" onClick={() => openEdit(course)}><Icon name="edit" size={15} /> Edit</button>
              <button className="btn danger-outline sm" onClick={() => setToDelete(course)}><Icon name="trash" size={15} /> Delete</button>
            </div>
          </article>
        ))}</div>}

      {form && <Modal title={editingId ? "Edit course" : "Add course"} onClose={() => setForm(null)}>
        <form onSubmit={save} className="modal-form">
          <Message text={formError} />
          <div className="form-grid">
            <label className="field">Course code<input value={form.code} onChange={setField("code")} placeholder="e.g. CS-221" required /></label>
            <label className="field">Course title<input value={form.title} onChange={setField("title")} required /></label>
            <label className="field">Teacher<input list="teacher-list" value={form.teacher} onChange={setField("teacher")} placeholder="Pick or type a name" />
              <datalist id="teacher-list">{teachers.map(name => <option key={name} value={name} />)}</datalist></label>
            <label className="field">Credit hours<select value={form.credits} onChange={setField("credits")}>{[1, 2, 3, 4, 5, 6].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
            <label className="field">Department<input value={form.department} onChange={setField("department")} /></label>
            <label className="field">Semester<select value={form.semester} onChange={setField("semester")}>{[1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
          </div>
          <div className="modal-foot inline">
            <button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancel</button>
            <button className="btn primary-btn" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Add course"}</button>
          </div>
        </form>
      </Modal>}

      {toDelete && <ConfirmDialog text={`Delete ${toDelete.code} - ${toDelete.title}? Its timetable entries will also be removed.`} busy={saving} onConfirm={remove} onCancel={() => setToDelete(null)} />}
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
