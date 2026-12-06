import { useCallback, useEffect, useState } from "react";

// Hook: const [toast, showToast, closeToast] = useToast();  showToast("Saved!") or showToast("Failed", "error")
export function useToast() {
  const [toast, setToast] = useState(null);
  const show = useCallback((text, type = "success") => setToast({ text, type, id: Date.now() }), []);
  const close = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  return [toast, show, close];
}

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  return (
    <div className={`toast ${toast.type}`} role="status">
      <span>{toast.text}</span>
      <button onClick={onClose} aria-label="Close message">×</button>
    </div>
  );
}
