import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get("/admin/stats")
      .then((res) => setStats(res.data))
      .catch(() => setStats(null));
  }, []);

  return (
    <div className="page">
      <div className="container">
        <h2 style={{ marginBottom: "18px", color: "#1a5c3a" }}>Admin Dashboard</h2>
        {stats ? (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{stats.total_users}</div>
              <div className="muted">Total Users</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.active_donations}</div>
              <div className="muted">Active Donations</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.pending_requests}</div>
              <div className="muted">Pending Requests</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.pending_ngos}</div>
              <div className="muted">Pending NGOs</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{stats.completed_pickups}</div>
              <div className="muted">Completed Pickups</div>
            </div>
          </div>
        ) : (
          <p className="muted" style={{ marginBottom: "20px" }}>Loading summary...</p>
        )}

        <div className="grid">
          <Link to="/admin/ngos" className="card">
            <h3 style={{ color: "#1a5c3a" }}>Manage NGOs</h3>
            <p className="muted">Review and verify registered NGO accounts.</p>
          </Link>
          <Link to="/admin/users" className="card">
            <h3 style={{ color: "#1a5c3a" }}>Manage Users</h3>
            <p className="muted">Activate or deactivate donor and NGO accounts.</p>
          </Link>
          <Link to="/admin/donations" className="card">
            <h3 style={{ color: "#1a5c3a" }}>Manage Donations</h3>
            <p className="muted">Monitor all food posts and remove inappropriate ones.</p>
          </Link>
          <Link to="/admin/requests" className="card">
            <h3 style={{ color: "#1a5c3a" }}>Manage Requests</h3>
            <p className="muted">Track all donation requests and pickup statuses.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}