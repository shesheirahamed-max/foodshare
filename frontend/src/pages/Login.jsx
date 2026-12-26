import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await login(email, password);
      if (data.user.role === "admin") navigate("/admin");
      else if (data.user.role === "ngo") navigate("/ngo/dashboard");
      else navigate("/donor/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="card form-card">
          <h2 style={{ marginBottom: "16px", color: "#1a5c3a" }}>Login</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="btn" style={{ width: "100%" }}>Login</button>
          </form>
          <p className="muted" style={{ marginTop: "14px", textAlign: "center" }}>
            Do not have an account? <Link to="/register" style={{ color: "#1a5c3a", fontWeight: 600 }}>Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}