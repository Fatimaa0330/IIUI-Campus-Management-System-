import { useEffect, useState } from "react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import PageTitle from "../components/PageTitle";
import CourseCard from "../components/CourseCard";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import Message from "../components/Message";

export default function Courses() {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(true);

  const [form, setForm] = useState({
    code: "", title: "", teacher: "", credits: 3
  });

  async function loadCourses() {
    try {
      const data = await api(
        `/courses?search=${encodeURIComponent(search)}`
      );
      setCourses(data.courses || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    setBusy(true);
    const timer = setTimeout(loadCourses, 300);
    return () => clearTimeout(timer);
  }, [search]);

  async function addCourse(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      await api("/courses", {
        method: "POST",
        body: JSON.stringify(form)
      });

      setForm({ code: "", title: "", teacher: "", credits: 3 });
      setSuccess("Course saved successfully.");
      await loadCourses();
    } catch (err) {
      setError(err.message);
    }
  }

  async function editCourse(course) {
    const title = window.prompt("Enter course title:", course.title);
    if (title === null) return;

    const teacher = window.prompt(
      "Enter teacher name:", course.teacher || ""
    );
    if (teacher === null) return;

    try {
      await api(`/courses/${course._id}`, {
        method: "PUT",
        body: JSON.stringify({ title, teacher })
      });

      setSuccess("Course updated successfully.");
      await loadCourses();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteCourse(id) {
    if (!window.confirm("Are you sure you want to delete this course?")) {
      return;
    }

    try {
      await api(`/courses/${id}`, { method: "DELETE" });
      setSuccess("Course deleted successfully.");
      await loadCourses();
    } catch (err) {
      setError(err.message);
    }
  }

  if (busy) return <Loader />;

  return (
    <main className="container">
      <PageTitle
        title="Current Courses"
        subtitle="Explore your academic courses and learning information"
      />

      <Message text={error} />
      <Message text={success} type="success" />

      {user?.role === "admin" && (
        <form className="panel form-row" onSubmit={addCourse}>
          <h3>➕ Add New Course</h3>

          <input
            placeholder="Course code"
            value={form.code}
            onChange={e => setForm({ ...form, code: e.target.value })}
            required
          />

          <input
            placeholder="Course title"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            required
          />

          <input
            placeholder="Teacher"
            value={form.teacher}
            onChange={e => setForm({ ...form, teacher: e.target.value })}
          />

          <input
            type="number"
            min="1"
            max="6"
            value={form.credits}
            onChange={e => setForm({ ...form, credits: e.target.value })}
            required
          />

          <button className="primary">Add Course</button>
        </form>
      )}

      <section className="panel">
        <h3>📚 Explore Courses</h3>
        <p className="hint">Search using your course name or code.</p>

        <input
          className="search"
          placeholder="🔍 Search courses..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        <span className="tag">
          {courses.length} Courses Found
        </span>
      </section>

      {courses.length === 0 ? (
        <EmptyState text="No courses found." />
      ) : (
        <div className="grid">
          {courses.map(course => (
            <CourseCard
              key={course._id}
              course={course}
              isAdmin={user?.role === "admin"}
              onEdit={editCourse}
              onDelete={deleteCourse}
            />
          ))}
        </div>
      )}
    </main>
  );
}