import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";
import StatusBadge from "../components/StatusBadge";

export default function NgoDashboard() {
  const { ngo } = useAuth();
  const [requests, setRequests] = useState([]);

  async function loadRequests() {
    const res = await api.get("/requests/ngo/mine");
    setRequests(res.data);
  }

  useEffect(() => {
    loadRequests().catch(() => setRequests([]));
  }, []);

  async function handlePickupUpdate(pickupId, status) {
    await api.patch(`/pickups/${pickupId}/status`, { pickup_status: status });
    loadRequests();
  }

  return (
    <div className="page">
      <div className="container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <h2 style={{ color: "#1a5c3a" }}>NGO Dashboard</h2>
            <p className="muted">
              {ngo?.organization_name} &nbsp; Verification: <StatusBadge status={ngo?.verification_status} />
            </p>
          </div>
          <Link to="/donations" className="btn">Browse Donations</Link>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Food</th>
                <th>Donor</th>
                <th>Pickup Location</th>
                <th>Request Status</th>
                <th>Pickup Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr><td colSpan="6" className="muted">You have not submitted any requests yet.</td></tr>
              ) : requests.map((r) => (
                <tr key={r.request_id}>
                  <td>{r.food_name}</td>
                  <td>{r.donor_name} ({r.donor_phone || "-"})</td>
                  <td>{r.pickup_location}</td>
                  <td><StatusBadge status={r.request_status} /></td>
                  <td>{r.pickup_status ? <StatusBadge status={r.pickup_status} /> : "-"}</td>
                  <td>
                    {r.pickup_id && r.pickup_status === "ready_for_pickup" && (
                      <button className="btn btn-sm" onClick={() => handlePickupUpdate(r.pickup_id, "picked_up")}>Mark Picked Up</button>
                    )}
                    {r.pickup_id && r.pickup_status === "picked_up" && (
                      <button className="btn btn-sm" onClick={() => handlePickupUpdate(r.pickup_id, "completed")}>Confirm Completed</button>
                    )}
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