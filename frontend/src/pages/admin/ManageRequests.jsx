import { useEffect, useState } from "react";
import api from "../../api/api";
import StatusBadge from "../../components/StatusBadge";

export default function ManageRequests() {
  const [requests, setRequests] = useState([]);

  useEffect(() => {
    api.get("/admin/requests")
      .then((res) => setRequests(res.data))
      .catch(() => setRequests([]));
  }, []);

  return (
    <div className="page">
      <div className="container">
        <h2 style={{ marginBottom: "16px", color: "#1a5c3a" }}>Manage Requests</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Food</th>
                <th>NGO</th>
                <th>Date</th>
                <th>Request Status</th>
                <th>Pickup Status</th>
              </tr>
            </thead>
            <tbody>
              {requests.length === 0 ? (
                <tr><td colSpan="5" className="muted">No requests found.</td></tr>
              ) : requests.map((r) => (
                <tr key={r.request_id}>
                  <td>{r.food_name}</td>
                  <td>{r.organization_name}</td>
                  <td>{new Date(r.request_date).toLocaleString()}</td>
                  <td><StatusBadge status={r.request_status} /></td>
                  <td>{r.pickup_status ? <StatusBadge status={r.pickup_status} /> : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}