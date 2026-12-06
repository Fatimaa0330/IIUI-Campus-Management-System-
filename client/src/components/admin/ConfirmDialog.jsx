import Modal from "./Modal";

export default function ConfirmDialog({ title = "Are you sure?", text, confirmText = "Delete", busy, onConfirm, onCancel }) {
  return (
    <Modal title={title} onClose={onCancel} footer={<>
      <button className="btn ghost" onClick={onCancel}>Cancel</button>
      <button className="btn danger-solid" onClick={onConfirm} disabled={busy}>{busy ? "Please wait..." : confirmText}</button>
    </>}>
      <p className="confirm-text">{text}</p>
    </Modal>
  );
}
