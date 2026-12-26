import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/api";

export default function DonationForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    food_name: "",
    category: "Cooked Meal",
    description: "",
    quantity: "",
    pickup_location: "",
    available_until: "",
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/donations/${id}`)
      .then(({ data }) => {
        const dt = data.available_until ? data.available_until.slice(0, 16) : "";
        setForm({
          food_name: data.food_name || "",
          category: data.category || "Cooked Meal",
          description: data.description || "",
          quantity: data.quantity || "",
          pickup_location: data.pickup_location || "",
          available_until: dt,
        });
      })
      .catch(() => setError("Could not load donation"));
  }, [id, isEdit]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      if (isEdit) {
        await api.put(`/donations/${id}`, form);
      } else {
        await api.post("/donations", form);
      }
      navigate("/donor/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save donation");
    }
  }

  return (
    <div className="page">
      <div className="container">
        <div className="card form-card">
          <h2 style={{ marginBottom: "16px", color: "#1a5c3a" }}>
            {isEdit ? "Edit Donation" : "Add New Donation"}
          </h2>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Food Name</label>
              <input name="food_name" value={form.food_name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                <option value="Cooked Meal">Cooked Meal</option>
                <option value="Bakery">Bakery</option>
                <option value="Fruits & Vegetables">Fruits &amp; Vegetables</option>
                <option value="Dry Food">Dry Food</option>
                <option value="Beverages">Beverages</option>
              </select>
            </div>
            <div className="form-group">
              <label>Quantity</label>
              <input name="quantity" value={form.quantity} onChange={handleChange} placeholder="e.g. 15 meal boxes" required />
            </div>
            <div className="form-group">
              <label>Pickup Location</label>
              <input name="pickup_location" value={form.pickup_location} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Available Until</label>
              <input type="datetime-local" name="available_until" value={form.available_until} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea rows="3" name="description" value={form.description} onChange={handleChange} />
            </div>
            <button type="submit" className="btn" style={{ width: "100%" }}>
              {isEdit ? "Update Donation" : "Publish Donation"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}