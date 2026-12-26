import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  function getDashboardPath() {
    if (!user) return "/";
    if (user.role === "admin") return "/admin";
    if (user.role === "ngo") return "/ngo/dashboard";
    return "/donor/dashboard";
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">FoodShare</Link>
        <nav className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/donations">Donations</Link>
          {user ? (
            <>
              <Link to={getDashboardPath()}>Dashboard</Link>
              <Link to="/profile">Profile</Link>
              <button className="btn btn-sm btn-outline" style={{ color: "#fff", borderColor: "#fff" }} onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-sm" style={{ background: "#fff", color: "#1a5c3a" }}>
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}