import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Donations from "./pages/Donations";
import DonationDetail from "./pages/DonationDetail";
import DonationForm from "./pages/DonationForm";
import DonorDashboard from "./pages/DonorDashboard";
import NgoDashboard from "./pages/NgoDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageNgos from "./pages/admin/ManageNgos";
import ManageUsers from "./pages/admin/ManageUsers";
import ManageDonations from "./pages/admin/ManageDonations";
import ManageRequests from "./pages/admin/ManageRequests";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/donations" element={<Donations />} />
        <Route path="/donations/:id" element={<DonationDetail />} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

        <Route path="/donor/dashboard" element={<ProtectedRoute roles={["donor"]}><DonorDashboard /></ProtectedRoute>} />
        <Route path="/donor/donations/new" element={<ProtectedRoute roles={["donor"]}><DonationForm /></ProtectedRoute>} />
        <Route path="/donor/donations/:id/edit" element={<ProtectedRoute roles={["donor"]}><DonationForm /></ProtectedRoute>} />

        <Route path="/ngo/dashboard" element={<ProtectedRoute roles={["ngo"]}><NgoDashboard /></ProtectedRoute>} />

        <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/ngos" element={<ProtectedRoute roles={["admin"]}><ManageNgos /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={["admin"]}><ManageUsers /></ProtectedRoute>} />
        <Route path="/admin/donations" element={<ProtectedRoute roles={["admin"]}><ManageDonations /></ProtectedRoute>} />
        <Route path="/admin/requests" element={<ProtectedRoute roles={["admin"]}><ManageRequests /></ProtectedRoute>} />

        <Route path="*" element={<Home />} />
      </Routes>
      <Footer />
    </>
  );
}