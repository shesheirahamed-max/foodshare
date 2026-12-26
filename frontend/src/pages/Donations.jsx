import { useEffect, useState } from "react";
import api from "../api/api";
import DonationCard from "../components/DonationCard";

export default function Donations() {
  const [donations, setDonations] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");

  async function fetchDonations() {
    const params = {};
    if (search) params.search = search;
    if (category) params.category = category;
    if (location) params.location = location;
    const { data } = await api.get("/donations", { params });
    setDonations(data);
  }

  useEffect(() => {
    fetchDonations().catch(() => setDonations([]));
  }, []);

  function handleFilter(e) {
    e.preventDefault();
    fetchDonations().catch(() => setDonations([]));
  }

  return (
    <div className="page">
      <div className="container">
        <h2 style={{ marginBottom: "14px", color: "#1a5c3a" }}>Available Food Donations</h2>
        <form className="filter-bar" onSubmit={handleFilter}>
          <input placeholder="Search food..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All Categories</option>
            <option value="Cooked Meal">Cooked Meal</option>
            <option value="Bakery">Bakery</option>
            <option value="Fruits & Vegetables">Fruits &amp; Vegetables</option>
            <option value="Dry Food">Dry Food</option>
            <option value="Beverages">Beverages</option>
          </select>
          <input placeholder="Location..." value={location} onChange={(e) => setLocation(e.target.value)} />
          <button type="submit" className="btn btn-sm">Filter</button>
        </form>

        {donations.length === 0 ? (
          <div className="card">
            <p className="muted">No matching donations found.</p>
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