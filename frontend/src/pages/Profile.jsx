import { useEffect, useState } from "react";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function Profile() {
  const { user, ngo, updateLocalUser } = useAuth();
  const [form, setForm] = useState({
    full_name: user?.full_name || "",
    phone: user?.phone || "",
    organization_name: ngo?.organization_name || "",
    address: ngo?.address || "",
    contact_person: ngo?.contact_person || "",
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/users/me")
      .then(({ data }) => {
        setForm({
          full_name: data.user.full_name || "",
          phone: data.user.phone || "",
          organization_name: data.ngo?.organization_name || "",
          address: data.ngo?.address || "",
          contact_person: data.ngo?.contact_person || "",
        });
        updateLocalUser(data.user, data.ngo);
      })
      .catch(() => {});
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      await api.put("/users/me", form);
      const { data } = await api.get("/users/me");
      updateLocalUser(data.user, data.ngo);
      setMessage("Profile updated successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile");
    }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="card form-card">
          <h2 style={{ marginBottom: "10px", color: "#1a5c3a" }}>My Profile</h2>
          <p className="muted" style={{ marginBottom: "16px" }}>
            Role: <StatusBadge status={user?.role} />
            {ngo && <> &nbsp; Verification: <StatusBadge status={ngo.verification_status} /></>}
          </p>
          {message && <div className="alert alert-success">{message}</div>}
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Full Name</label>
              <input name="full_name" value={form.full_name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} />
            </div>
            {user?.role === "ngo" && (
              <>
                <div className="form-group">
                  <label>Organization Name</label>
                  <input name="organization_name" value={form.organization_name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <input name="address" value={form.address} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Contact Person</label>
                  <input name="contact_person" value={form.contact_person} onChange={handleChange} required />
                </div>
              </>
            )}
            <button type="submit" className="btn">Save Changes</button>
          </form>
        </div>
      </div>
    </div>
  );
}