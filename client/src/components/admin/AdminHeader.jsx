// Top card of every admin page: title, short text and action buttons.
export default function AdminHeader({ title, subtitle, children }) {
  return (
    <section className="page-head card-block">
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {children && <div className="page-head-actions">{children}</div>}
    </section>
  );
}
