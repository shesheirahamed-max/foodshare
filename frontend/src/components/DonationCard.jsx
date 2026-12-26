import { Link } from "react-router-dom";
import StatusBadge from "./StatusBadge";

export default function DonationCard({ donation }) {
  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
        <h3>{donation.food_name}</h3>
        <StatusBadge status={donation.status} />
      </div>
      <p className="muted" style={{ marginBottom: "6px" }}>Category: {donation.category}</p>
      <p style={{ marginBottom: "4px" }}><strong>Quantity:</strong> {donation.quantity}</p>
      <p style={{ marginBottom: "4px" }}><strong>Location:</strong> {donation.pickup_location}</p>
      <p className="muted" style={{ marginBottom: "12px" }}>
        Available until: {new Date(donation.available_until).toLocaleString()}
      </p>
      <Link to={`/donations/${donation.donation_id}`} className="btn btn-sm">
        View Details
      </Link>
    </div>
  );
}