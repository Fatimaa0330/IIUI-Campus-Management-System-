export default function Message({ text, type = "error" }) {
  if (!text) return null;
  return <p className={type === "success" ? "message success" : "message error"}>{text}</p>;
}
