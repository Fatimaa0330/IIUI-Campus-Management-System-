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

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const emptyForm = { course: "", day: "Monday", startTime: "09:00", endTime: "10:30", room: "", teacher: "" };

export default function AdminTimetable() {
  const [slots, setSlots] = useState([]);
  const [courses, setCourses] = useState([]);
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
      const [t, c] = await Promise.all([api("/timetables"), api("/courses")]);
      setSlots(t.timetable);
      setCourses(c.courses);
      setError("");
    } catch (err) { setError(err.message); }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  function openAdd() { setEditingId(null); setForm({ ...emptyForm, course: courses[0]?._id || "", teacher: courses[0]?.teacher || "" }); setFormError(""); }
  function openEdit(slot) {
    setEditingId(slot._id);
    setForm({ course: slot.course?._id || "", day: slot.day, startTime: slot.startTime, endTime: slot.endTime, room: slot.room, teacher: slot.teacher });
    setFormError("");
  }

  // When a course is chosen, suggest its teacher automatically.
  function pickCourse(id) {
    const course = courses.find(c => c._id === id);
    setForm({ ...form, course: id, teacher: course?.teacher || form.teacher });
  }

  async function save(e) {
    e.preventDefault();
    setFormError(""); setSaving(true);
    try {
      const data = await api(editingId ? `/timetables/${editingId}` : "/timetables", { method: editingId ? "PUT" : "POST", body: JSON.stringify(form) });
      showToast(data.message);
      setForm(null);
      load();
    } catch (err) { setFormError(err.message); }
    setSaving(false);
  }

  async function remove() {
    setSaving(true);
    try {
      const data = await api(`/timetables/${toDelete._id}`, { method: "DELETE" });
      showToast(data.message);
      setToDelete(null);
      load();
    } catch (err) { showToast(err.message, "error"); setToDelete(null); }
    setSaving(false);
  }

  return (
    <>
      <AdminHeader title="Timetable Management" subtitle="Create and update class timetables. Room clashes are checked automatically.">
        <button className="btn primary-btn" onClick={openAdd} disabled={courses.length === 0}><Icon name="plus" /> Add class</button>
      </AdminHeader>
      <Message text={error} />
      {!loading && courses.length === 0 && <Message text="Add at least one course before creating a timetable." />}

      {loading ? <Loader /> : <div className="week-grid">{DAYS.map(day => {
        const daySlots = slots.filter(s => s.day === day);
        return (
          <section className="day-card" key={day}>
            <div className="day-head"><h3>{day}</h3><span className="count-pill">{daySlots.length}</span></div>
            {daySlots.length === 0 ? <EmptyState text="No classes" /> : daySlots.map(slot => (
              <div className="slot" key={slot._id}>
                <div className="slot-time"><Icon name="clock" size={14} /> {slot.startTime} - {slot.endTime}</div>
                <b>{slot.course?.code} • {slot.course?.title}</b>
                <small>Room {slot.room}{slot.teacher ? ` • ${slot.teacher}` : ""}</small>
                <div className="row-actions">
                  <button className="icon-btn" title="Edit" onClick={() => openEdit(slot)}><Icon name="edit" size={16} /></button>
                  <button className="icon-btn danger-icon" title="Delete" onClick={() => setToDelete(slot)}><Icon name="trash" size={16} /></button>
                </div>
              </div>
            ))}
          </section>
        );
      })}</div>}

      {form && <Modal title={editingId ? "Edit class" : "Add class"} onClose={() => setForm(null)}>
        <form onSubmit={save} className="modal-form">
          <Message text={formError} />
          <div className="form-grid">
            <label className="field full-span">Course
              <select value={form.course} onChange={e => pickCourse(e.target.value)} required>
                <option value="" disabled>Select a course</option>
                {courses.map(c => <option key={c._id} value={c._id}>{c.code} - {c.title}</option>)}
              </select></label>
            <label className="field">Day<select value={form.day} onChange={e => setForm({ ...form, day: e.target.value })}>{DAYS.map(d => <option key={d}>{d}</option>)}</select></label>
            <label className="field">Room<input value={form.room} onChange={e => setForm({ ...form, room: e.target.value })} placeholder="e.g. B-101" required /></label>
            <label className="field">Start time<input type="time" value={form.startTime} onChange={e => setForm({ ...form, startTime: e.target.value })} required /></label>
            <label className="field">End time<input type="time" value={form.endTime} onChange={e => setForm({ ...form, endTime: e.target.value })} required /></label>
            <label className="field full-span">Teacher<input value={form.teacher} onChange={e => setForm({ ...form, teacher: e.target.value })} /></label>
          </div>
          <div className="modal-foot inline">
            <button type="button" className="btn ghost" onClick={() => setForm(null)}>Cancel</button>
            <button className="btn primary-btn" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Add class"}</button>
          </div>
        </form>
      </Modal>}

      {toDelete && <ConfirmDialog text={`Remove ${toDelete.course?.code} on ${toDelete.day} (${toDelete.startTime} - ${toDelete.endTime}) from the timetable?`} confirmText="Remove" busy={saving} onConfirm={remove} onCancel={() => setToDelete(null)} />}
      <Toast toast={toast} onClose={closeToast} />
    </>
  );
}
