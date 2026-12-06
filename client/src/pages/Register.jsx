import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import Message from "../components/Message";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }
    setBusy(true);
    try {
      await register(name, email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Create account</h1>
        <p>Student registration</p>
        <Message text={error} />
        <FormField label="Full name" value={name} onChange={e => setName(e.target.value)} />
        <FormField label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
        <FormField label="Password (minimum 6 characters)" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <button className="primary" disabled={busy}>{busy ? "Creating..." : "Register"}</button>
        <p className="hint">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </main>
  );
}
