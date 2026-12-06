import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function FacultyDashboard() {
  const { user, logout } = useAuth();
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [present, setPresent] = useState("1");
  const [total, setTotal] = useState("1");
  const [marks, setMarks] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState("attendance");

  async function load() {
    const [s, c, a, r] = await Promise.all([api("/faculty/students"), api("/faculty/courses"), api("/attendance"), api("/results")]);
    setStudents(s.students || []); setCourses(c.courses || []); setAttendance(a.attendance || []); setResults(r.results || []);
    if (!courseId && c.courses?.length) setCourseId(c.courses[0]._id);
    if (!studentId && s.students?.length) setStudentId(s.students[0]._id);
  }
  useEffect(() => { load().catch(e => setMessage(e.message)); }, []);
  const grade = useMemo(() => { const n = Number(marks); return n >= 85 ? ["A",4] : n >= 80 ? ["A-",3.7] : n >= 75 ? ["B+",3.3] : n >= 70 ? ["B",3] : n >= 65 ? ["B-",2.7] : n >= 60 ? ["C",2] : n >= 50 ? ["D",1] : ["F",0]; }, [marks]);

  async function saveAttendance(e) {
    e.preventDefault(); setBusy(true); setMessage("");
    try { await api("/faculty/attendance", { method:"POST", body:JSON.stringify({ studentId, courseId, present:Number(present), total:Number(total) }) }); setMessage("Attendance saved successfully."); await load(); }
    catch(e){setMessage(e.message);} finally{setBusy(false);}
  }
  async function saveResult(e) {
    e.preventDefault(); setBusy(true); setMessage("");
    try { await api("/faculty/results", { method:"POST", body:JSON.stringify({ studentId, courseId, marks:Number(marks), grade:grade[0], points:grade[1] }) }); setMessage("Result uploaded successfully."); await load(); }
    catch(e){setMessage(e.message);} finally{setBusy(false);}
  }
  return <div className="faculty-portal">
    <div className="faculty-head"><div><span className="faculty-eyebrow">INTERNATIONAL ISLAMIC UNIVERSITY ISLAMABAD</span><h1>Faculty Dashboard</h1><p>Manage class attendance and upload student results.</p></div><div className="faculty-user"><span>{(user?.name||"F").charAt(0).toUpperCase()}</span><div><b>{user?.name || "Faculty Member"}</b><small>Faculty</small></div></div></div>
    <div className="faculty-stats"><div><small>Assigned courses</small><strong>{courses.length}</strong></div><div><small>Registered students</small><strong>{students.length}</strong></div><div><small>Attendance records</small><strong>{attendance.length}</strong></div><div><small>Uploaded results</small><strong>{results.length}</strong></div></div>
    <div className="faculty-work-card"><div className="faculty-tabs"><button className={tab === "attendance" ? "selected" : ""} onClick={() => {setTab("attendance");setMessage("");}}>Manage Attendance</button><button className={tab === "results" ? "selected" : ""} onClick={() => {setTab("results");setMessage("");}}>Upload Results</button></div>
      {message && <div className="faculty-message">{message}</div>}
      {!courses.length || !students.length ? <p className="faculty-empty">No courses or students are available. Ask the administrator to add them first.</p> : tab === "attendance" ? <form className="faculty-form" onSubmit={saveAttendance}><h2>Mark class attendance</h2><p>Select a course and student, then enter the attendance count.</p><label>Course<select value={courseId} onChange={e=>setCourseId(e.target.value)}>{courses.map(c=><option key={c._id} value={c._id}>{c.code} — {c.title}</option>)}</select></label><label>Student<select value={studentId} onChange={e=>setStudentId(e.target.value)}>{students.map(s=><option key={s._id} value={s._id}>{s.name} {s.rollNo ? `(${s.rollNo})` : ""}</option>)}</select></label><div className="faculty-form-row"><label>Classes attended<input type="number" min="0" value={present} onChange={e=>setPresent(e.target.value)} required/></label><label>Total classes<input type="number" min="1" value={total} onChange={e=>setTotal(e.target.value)} required/></label></div><button className="faculty-submit" disabled={busy}>{busy ? "Saving…" : "Save Attendance"}</button></form> : <form className="faculty-form" onSubmit={saveResult}><h2>Upload student result</h2><p>Enter marks out of 100. Grade and GPA points are calculated automatically.</p><label>Course<select value={courseId} onChange={e=>setCourseId(e.target.value)}>{courses.map(c=><option key={c._id} value={c._id}>{c.code} — {c.title}</option>)}</select></label><label>Student<select value={studentId} onChange={e=>setStudentId(e.target.value)}>{students.map(s=><option key={s._id} value={s._id}>{s.name} {s.rollNo ? `(${s.rollNo})` : ""}</option>)}</select></label><label>Marks (out of 100)<input type="number" min="0" max="100" step="0.01" value={marks} onChange={e=>setMarks(e.target.value)} required/></label>{marks !== "" && <div className="faculty-grade-preview">Calculated grade <strong>{grade[0]}</strong><span>{grade[1].toFixed(1)} GPA points</span></div>}<button className="faculty-submit" disabled={busy}>{busy ? "Uploading…" : "Upload Result"}</button></form>}
    </div>
    <div className="faculty-footer"><span>IIUI · Faculty workspace</span><button onClick={()=>{logout();window.location.href="/login";}}>Sign out</button></div>
  </div>;
}
