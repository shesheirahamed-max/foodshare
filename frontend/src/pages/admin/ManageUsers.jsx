import { useEffect, useState } from "react";
import api from "../../api/api";
import StatusBadge from "../../components/StatusBadge";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);

  async function loadUsers() {
    const res = await api.get("/admin/users");
    setUsers(res.data);
  }

  useEffect(() => {
    loadUsers().catch(() => setUsers([]));
  }, []);

  async function toggleStatus(userId, currentStatus) {
    const nextStatus = currentStatus === "active" ? "inactive" : "active";
    await api.patch(`/admin/users/${userId}/status`, { status: nextStatus });
    loadUsers();
  }

  return (
    <div className="page">
      <div className="container">
        <h2 style={{ marginBottom: "16px", color: "#1a5c3a" }}>Manage Users</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.user_id}>
                  <td>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td><StatusBadge status={u.role} /></td>
                  <td><StatusBadge status={u.status} /></td>
                  <td>
                    {u.role !== "admin" && (
                      <button
                        className={u.status === "active" ? "btn btn-sm btn-danger" : "btn btn-sm"}
                        onClick={() => toggleStatus(u.user_id, u.status)}
                      >
                        {u.status === "active" ? "Deactivate" : "Activate"}
                      </button>
                    )}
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