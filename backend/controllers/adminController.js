const pool = require("../config/db");

async function logAdminAction(adminId, action, details) {
  await pool.query(
    "INSERT INTO admin_logs (admin_id, action, details) VALUES (?, ?, ?)",
    [adminId, action, details]
  );
}

async function getDashboardStats(req, res, next) {
  try {
    const [[{ total_users }]] = await pool.query("SELECT COUNT(*) AS total_users FROM users");
    const [[{ active_donations }]] = await pool.query(
      "SELECT COUNT(*) AS active_donations FROM donations WHERE status = 'available'"
    );
    const [[{ pending_requests }]] = await pool.query(
      "SELECT COUNT(*) AS pending_requests FROM donation_requests WHERE request_status = 'pending'"
    );
    const [[{ pending_ngos }]] = await pool.query(
      "SELECT COUNT(*) AS pending_ngos FROM ngos WHERE verification_status = 'pending'"
    );
    const [[{ completed_pickups }]] = await pool.query(
      "SELECT COUNT(*) AS completed_pickups FROM pickup_records WHERE pickup_status = 'completed'"
    );

    return res.json({
      total_users,
      active_donations,
      pending_requests,
      pending_ngos,
      completed_pickups,
    });
  } catch (error) {
    return next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    const [rows] = await pool.query(
      "SELECT user_id, full_name, email, phone, role, status, created_at FROM users ORDER BY created_at DESC"
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

async function updateUserStatus(req, res, next) {
  const { status } = req.body;
  if (!["active", "inactive"].includes(status)) {
    return res.status(400).json({ message: "Status must be active or inactive" });
  }

  try {
    await pool.query("UPDATE users SET status = ? WHERE user_id = ?", [status, req.params.id]);
    await logAdminAction(req.user.user_id, "UPDATE_USER_STATUS", `User ${req.params.id} set to ${status}`);
    return res.json({ message: "User status updated" });
  } catch (error) {
    return next(error);
  }
}

async function listNgos(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT n.*, u.full_name, u.email, u.phone, u.status AS user_status
       FROM ngos n
       JOIN users u ON n.user_id = u.user_id
       ORDER BY n.ngo_id DESC`
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

async function verifyNgo(req, res, next) {
  const { verification_status } = req.body;
  if (!["verified", "rejected", "pending"].includes(verification_status)) {
    return res.status(400).json({ message: "Invalid verification status" });
  }

  try {
    await pool.query(
      "UPDATE ngos SET verification_status = ? WHERE ngo_id = ?",
      [verification_status, req.params.id]
    );
    await logAdminAction(
      req.user.user_id,
      "VERIFY_NGO",
      `NGO ${req.params.id} set to ${verification_status}`
    );
    return res.json({ message: "NGO verification status updated" });
  } catch (error) {
    return next(error);
  }
}

async function listAllDonations(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, u.full_name AS donor_name
       FROM donations d
       JOIN users u ON d.donor_id = u.user_id
       ORDER BY d.created_at DESC`
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

async function listAllRequests(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, d.food_name, n.organization_name, p.pickup_status
       FROM donation_requests r
       JOIN donations d ON r.donation_id = d.donation_id
       JOIN ngos n ON r.ngo_id = n.ngo_id
       LEFT JOIN pickup_records p ON r.request_id = p.request_id
       ORDER BY r.request_date DESC`
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  getDashboardStats,
  listUsers,
  updateUserStatus,
  listNgos,
  verifyNgo,
  listAllDonations,
  listAllRequests,
};