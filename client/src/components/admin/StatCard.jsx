import Icon from "../Icon";

export default function StatCard({ icon, label, value, note, tone = "green" }) {
  return (
    <div className={`stat-card tone-${tone}`}>
      <div className="stat-icon"><Icon name={icon} size={22} /></div>
      <div>
        <span className="stat-label">{label}</span>
        <b className="stat-value">{value}</b>
        {note && <small className="stat-note">{note}</small>}
      </div>
    </div>
  );
}
