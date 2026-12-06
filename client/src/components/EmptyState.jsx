export default function EmptyState({ text = "No records found." }) {
  return <p className="empty">{text}</p>;
}
