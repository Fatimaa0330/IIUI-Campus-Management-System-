export default function FormField({ label, value, onChange, type = "text", placeholder = "", required = true }) {
  return (
    <label className="field">
      {label}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
      />
    </label>
  );
}
