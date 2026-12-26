import { useEffect, useState } from "react";
import api from "../../api/api";
import StatusBadge from "../../components/StatusBadge";

export default function ManageDonations() {
  const [donations, setDonations] = useState([]);

  async function loadDonations() {
    const res = await api.get("/admin/donations");
    setDonations(res.data);
  }

  useEffect(() => {
    loadDonations().catch(() => setDonations([]));
  }, []);

  async function handleDelete(id) {
    if (!window.confirm("Remove this donation post?")) return;
    await api.delete(`/donations/${id}`);
    loadDonations();
  }

  return (
    <div className="page">
      <div className="container">
        <h2 style={{ marginBottom: "16px", color: "#1a5c3a" }}>Manage Donations</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Food</th>
                <th>Donor</th>
                <th>Quantity</th>
                <th>Location</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {donations.length === 0 ? (
                <tr><td colSpan="6" className="muted">No donations found.</td></tr>
              ) : donations.map((d) => (
                <tr key={d.donation_id}>
                  <td>{d.food_name}</td>
                  <td>{d.donor_name}</td>
                  <td>{d.quantity}</td>
                  <td>{d.pickup_location}</td>
                  <td><StatusBadge status={d.status} /></td>
                  <td>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(d.donation_id)}>Remove</button>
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