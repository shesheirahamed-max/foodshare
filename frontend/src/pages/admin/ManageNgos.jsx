import { useEffect, useState } from "react";
import api from "../../api/api";
import StatusBadge from "../../components/StatusBadge";

export default function ManageNgos() {
  const [ngos, setNgos] = useState([]);

  async function loadNgos() {
    const res = await api.get("/admin/ngos");
    setNgos(res.data);
  }

  useEffect(() => {
    loadNgos().catch(() => setNgos([]));
  }, []);

  async function handleVerify(ngoId, status) {
    await api.patch(`/admin/ngos/${ngoId}/verify`, { verification_status: status });
    loadNgos();
  }

  return (
    <div className="page">
      <div className="container">
        <h2 style={{ marginBottom: "16px", color: "#1a5c3a" }}>Manage NGOs</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Organization</th>
                <th>Contact Person</th>
                <th>Address</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {ngos.length === 0 ? (
                <tr><td colSpan="5" className="muted">No NGOs registered yet.</td></tr>
              ) : ngos.map((n) => (
                <tr key={n.ngo_id}>
                  <td>{n.organization_name}</td>
                  <td>{n.contact_person} ({n.phone || n.email})</td>
                  <td>{n.address}</td>
                  <td><StatusBadge status={n.verification_status} /></td>
                  <td>
                    <div className="actions-row" style={{ marginTop: 0 }}>
                      <button className="btn btn-sm" onClick={() => handleVerify(n.ngo_id, "verified")}>Verify</button>
                      <button className="btn btn-sm btn-danger" onClick={() => handleVerify(n.ngo_id, "rejected")}>Reject</button>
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