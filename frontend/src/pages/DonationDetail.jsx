import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function DonationDetail() {
  const { id } = useParams();
  const { user, ngo } = useAuth();
  const [donation, setDonation] = useState(null);
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/donations/${id}`)
      .then((res) => setDonation(res.data))
      .catch(() => setError("Donation not found"));
  }, [id]);

  async function handleRequest(e) {
    e.preventDefault();
    setFeedback("");
    setError("");
    try {
      await api.post("/requests", { donation_id: Number(id), message });
      setFeedback("Request submitted successfully");
      setMessage("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not submit request");
    }
  }

  if (error && !donation) {
    return (
      <div className="page">
        <div className="container">
          <div className="alert alert-error">{error}</div>
          <Link to="/donations" className="btn btn-sm">Back to Donations</Link>
        </div>
      </div>
    );
  }

  if (!donation) {
    return <div className="page"><div className="container">Loading...</div></div>;
  }

  return (
    <div className="page">
      <div className="container">
        <div className="card" style={{ maxWidth: "700px", margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "10px" }}>
            <h2 style={{ color: "#1a5c3a" }}>{donation.food_name}</h2>
            <StatusBadge status={donation.status} />
          </div>
          <p className="muted" style={{ marginBottom: "10px" }}>Category: {donation.category}</p>
          <p style={{ marginBottom: "8px" }}>{donation.description || "No additional description provided."}</p>
          <p style={{ marginBottom: "6px" }}><strong>Quantity:</strong> {donation.quantity}</p>
          <p style={{ marginBottom: "6px" }}><strong>Pickup Location:</strong> {donation.pickup_location}</p>
          <p style={{ marginBottom: "6px" }}><strong>Available Until:</strong> {new Date(donation.available_until).toLocaleString()}</p>
          <p style={{ marginBottom: "16px" }}><strong>Donor:</strong> {donation.donor_name} ({donation.donor_phone || donation.donor_email})</p>

          {feedback && <div className="alert alert-success">{feedback}</div>}
          {error && <div className="alert alert-error">{error}</div>}

          {user?.role === "ngo" && donation.status === "available" && (
            <form onSubmit={handleRequest} style={{ marginTop: "14px", borderTop: "1px solid #d0e2d7", paddingTop: "14px" }}>
              <h3 style={{ marginBottom: "8px", color: "#1a5c3a" }}>Request This Donation</h3>
              {ngo?.verification_status !== "verified" && (
                <div className="alert alert-error">Your NGO account must be verified by Admin before submitting requests.</div>
              )}
              <div className="form-group">
                <label>Message to Donor</label>
                <textarea rows="3" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write pickup timing or notes..." />
              </div>
              <button type="submit" className="btn" disabled={ngo?.verification_status !== "verified"}>
                Send Request
              </button>
            </form>
          )}

          <div style={{ marginTop: "16px" }}>
            <Link to="/donations" className="btn btn-sm btn-outline">Back to List</Link>
          </div>
        </div>
      </div>
    </div>
  );
}