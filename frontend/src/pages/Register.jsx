import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    role: "donor",
    organization_name: "",
    address: "",
    contact_person: "",
  });
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await register(form);
      if (data.user.role === "ngo") navigate("/ngo/dashboard");
      else navigate("/donor/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="card form-card">
          <h2 style={{ marginBottom: "16px", color: "#1a5c3a" }}>Create Account</h2>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Account Type</label>
              <select name="role" value={form.role} onChange={handleChange}>
                <option value="donor">Food Donor</option>
                <option value="ngo">NGO / Charity Organization</option>
              </select>
            </div>
            <div className="form-group">
              <label>Full Name</label>
              <input name="full_name" value={form.full_name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} required minLength={6} />
            </div>
            {form.role === "ngo" && (
              <>
                <div className="form-group">
                  <label>Organization Name</label>
                  <input name="organization_name" value={form.organization_name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Organization Address</label>
                  <input name="address" value={form.address} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Contact Person</label>
                  <input name="contact_person" value={form.contact_person} onChange={handleChange} required />
                </div>
              </>
            )}
            <button type="submit" className="btn" style={{ width: "100%" }}>Register</button>
          </form>
          <p className="muted" style={{ marginTop: "14px", textAlign: "center" }}>
            Already registered? <Link to="/login" style={{ color: "#1a5c3a", fontWeight: 600 }}>Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}