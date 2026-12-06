import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import FormField from "../components/FormField";
import Message from "../components/Message";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const loggedIn = await login(email, password);
      navigate(loggedIn.role === "admin" ? "/admin" : loggedIn.role === "faculty" ? "/faculty" : "/dashboard");
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>IIUI Campus Portal</h1>
        <p>Sign in to your account</p>
        <Message text={error} />
        <FormField label="University email" type="email" value={email} onChange={e => setEmail(e.target.value)} />
        <FormField label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        <button className="primary" disabled={busy}>{busy ? "Signing in..." : "Login"}</button>
        <p className="hint">New student? <Link to="/register">Create account</Link></p>
      </form>
    </main>
  );
}
