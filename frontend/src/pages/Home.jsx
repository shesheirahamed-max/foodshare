import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";
import DonationCard from "../components/DonationCard";

export default function Home() {
  const [donations, setDonations] = useState([]);

  useEffect(() => {
    api.get("/donations")
      .then((res) => setDonations(res.data.slice(0, 6)))
      .catch(() => setDonations([]));
  }, []);

  return (
    <div className="page">
      <div className="container">
        <section className="hero">
          <h1>Share Surplus Food, Reduce Food Waste</h1>
          <p>
            FoodShare connects households, restaurants, and event organizers with verified NGOs
            so safe extra food reaches people in need quickly and transparently.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn" style={{ background: "#fff", color: "#1a5c3a" }}>
              Donate Food
            </Link>
            <Link to="/donations" className="btn btn-outline" style={{ color: "#fff", borderColor: "#fff" }}>
              Browse Available Food
            </Link>
          </div>
        </section>

        <h2 style={{ marginBottom: "14px", color: "#1a5c3a" }}>Recent Available Donations</h2>
        {donations.length === 0 ? (
          <div className="card">
            <p className="muted">No active donations posted yet. Register as a donor to add the first one.</p>
          </div>
        ) : (
          <div className="grid">
            {donations.map((item) => (
              <DonationCard key={item.donation_id} donation={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}