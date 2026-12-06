export default function CourseCard({ course, onDelete, onEdit, isAdmin }) {
  return (
    <article className="card course-card">
      <span className="tag">{course.code}</span>

      <h3>{course.title}</h3>

      <div className="list-row">
        <p>👨‍🏫 Teacher</p>
        <strong>{course.teacher || "Not assigned"}</strong>
      </div>

      <div className="list-row">
        <p>📚 Credit Hours</p>
        <strong>{course.credits}</strong>
      </div>

      {isAdmin && (
        <div className="actions">
          <button
            className="small-button"
            onClick={() => onEdit(course)}
          >
            ✏ Edit
          </button>

          <button
            className="danger"
            onClick={() => onDelete(course._id)}
          >
            Delete
          </button>
        </div>
      )}
    </article>
  );
}