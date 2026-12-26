import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import StatusBadge from "../components/StatusBadge";

export default function DonorDashboard() {
  const [donations, setDonations] = useState([]);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      const [donRes, reqRes] = await Promise.all([
        api.get("/donations/mine"),
        api.get("/requests/donor/incoming"),
      ]);
      setDonations(donRes.data);
      setRequests(reqRes.data);
    } catch {
      setError("Failed to load dashboard data");
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleDelete(id) {
    if (!window.confirm("Delete this donation?")) return;
    await api.delete(`/donations/${id}`);
    loadData();
  }

  async function handleRequestDecision(requestId, status) {
    await api.patch(`/requests/${requestId}/status`, { request_status: status });
    loadData();
  }

  async function handlePickupUpdate(pickupId, status) {
    await api.patch(`/pickups/${pickupId}/status`, { pickup_status: status });
    loadData();
  }

  return (
    <div className="page">
      <div className="container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", flexWrap: "wrap", gap: "10px" }}>
          <h2 style={{ color: "#1a5c3a" }}>Donor Dashboard</h2>
          <Link to="/donor/donations/new" className="btn">+ Add Donation</Link>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <h3 style={{ marginBottom: "10px", color: "#1a5c3a" }}>My Food Posts</h3>
        <div className="table-wrap" style={{ marginBottom: "26px" }}>
          <table>
            <thead>
              <tr>
                <th>Food</th>
                <th>Quantity</th>
                <th>Location</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {donations.length === 0 ? (
                <tr><td colSpan="5" className="muted">No donations yet.</td></tr>
              ) : donations.map((d) => (
                <tr key={d.donation_id}>
                  <td>{d.food_name}</td>
                  <td>{d.quantity}</td>
                  <td>{d.pickup_location}</td>
                  <td><StatusBadge status={d.status} /></td>
                  <td>
                    <div className="actions-row" style={{ marginTop: 0 }}>
                      <Link to={`/donor/donations/${d.donation_id}/edit`} className="btn btn-sm btn-outline">Edit</Link>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDelete(d.donation_id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 style={{ marginBottom: "10px", color: "#1a5c3a" }}>Incoming NGO Requests &amp; Pickups</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Food</th>
                <th>NGO</th>
                <th>Message</th>
                <th>Request Status</th>
                <th>Pickup Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr><td colSpan="6" className="muted">No requests received yet.</td></tr>
              ) : requests.map((r) => (
                <tr key={r.request_id}>
                  <td>{r.food_name}</td>
                  <td>{r.organization_name}</td>
                  <td>{r.message || "-"}</td>
                  <td><StatusBadge status={r.request_status} /></td>
                  <td>{r.pickup_status ? <StatusBadge status={r.pickup_status} /> : "-"}</td>
                  <td>
                    <div className="actions-row" style={{ marginTop: 0 }}>
                      {r.request_status === "pending" && (
                        <>
                          <button className="btn btn-sm" onClick={() => handleRequestDecision(r.request_id, "approved")}>Approve</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleRequestDecision(r.request_id, "rejected")}>Reject</button>
                        </>
                      )}
                      {r.pickup_id && r.pickup_status === "approved" && (
                        <button className="btn btn-sm" onClick={() => handlePickupUpdate(r.pickup_id, "ready_for_pickup")}>Ready</button>
                      )}
                      {r.pickup_id && r.pickup_status === "ready_for_pickup" && (
                        <button className="btn btn-sm" onClick={() => handlePickupUpdate(r.pickup_id, "picked_up")}>Picked Up</button>
                      )}
                      {r.pickup_id && r.pickup_status === "picked_up" && (
                        <button className="btn btn-sm" onClick={() => handlePickupUpdate(r.pickup_id, "completed")}>Complete</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}