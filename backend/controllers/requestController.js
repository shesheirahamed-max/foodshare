const pool = require("../config/db");

async function createRequest(req, res, next) {
  const { donation_id, message } = req.body;

  if (!donation_id) {
    return res.status(400).json({ message: "donation_id is required" });
  }

  try {
    const [ngoRows] = await pool.query(
      "SELECT ngo_id, verification_status FROM ngos WHERE user_id = ?",
      [req.user.user_id]
    );
    if (ngoRows.length === 0) {
      return res.status(400).json({ message: "NGO profile not found" });
    }

    const ngo = ngoRows[0];
    if (ngo.verification_status !== "verified") {
      return res.status(403).json({ message: "Only verified NGOs can request donations" });
    }

    const [donationRows] = await pool.query(
      "SELECT status FROM donations WHERE donation_id = ?",
      [donation_id]
    );
    if (donationRows.length === 0) {
      return res.status(404).json({ message: "Donation not found" });
    }
    if (donationRows[0].status !== "available") {
      return res.status(400).json({ message: "This donation is no longer available" });
    }

    const [result] = await pool.query(
      "INSERT INTO donation_requests (donation_id, ngo_id, message, request_status) VALUES (?, ?, ?, 'pending')",
      [donation_id, ngo.ngo_id, message || null]
    );

    return res.status(201).json({
      message: "Request submitted successfully",
      request_id: result.insertId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "You already requested this donation" });
    }
    return next(error);
  }
}

async function getMyNgoRequests(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, d.food_name, d.quantity, d.pickup_location, d.available_until,
              u.full_name AS donor_name, u.phone AS donor_phone,
              p.pickup_id, p.pickup_status, p.pickup_time, p.confirmation_note
       FROM donation_requests r
       JOIN ngos n ON r.ngo_id = n.ngo_id
       JOIN donations d ON r.donation_id = d.donation_id
       JOIN users u ON d.donor_id = u.user_id
       LEFT JOIN pickup_records p ON r.request_id = p.request_id
       WHERE n.user_id = ?
       ORDER BY r.request_date DESC`,
      [req.user.user_id]
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

async function getDonorIncomingRequests(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT r.*, d.food_name, d.quantity, d.status AS donation_status,
              n.organization_name, n.contact_person, n.address AS ngo_address,
              p.pickup_id, p.pickup_status, p.pickup_time, p.confirmation_note
       FROM donation_requests r
       JOIN donations d ON r.donation_id = d.donation_id
       JOIN ngos n ON r.ngo_id = n.ngo_id
       LEFT JOIN pickup_records p ON r.request_id = p.request_id
       WHERE d.donor_id = ?
       ORDER BY r.request_date DESC`,
      [req.user.user_id]
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

async function updateRequestStatus(req, res, next) {
  const { request_status } = req.body;
  if (!["approved", "rejected"].includes(request_status)) {
    return res.status(400).json({ message: "Status must be approved or rejected" });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      `SELECT r.request_id, r.donation_id, d.donor_id
       FROM donation_requests r
       JOIN donations d ON r.donation_id = d.donation_id
       WHERE r.request_id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Request not found" });
    }
    if (rows[0].donor_id !== req.user.user_id && req.user.role !== "admin") {
      await conn.rollback();
      return res.status(403).json({ message: "Not authorized to update this request" });
    }

    await conn.query(
      "UPDATE donation_requests SET request_status = ? WHERE request_id = ?",
      [request_status, req.params.id]
    );

    if (request_status === "approved") {
      await conn.query(
        "UPDATE donations SET status = 'reserved' WHERE donation_id = ?",
        [rows[0].donation_id]
      );
      await conn.query(
        "INSERT INTO pickup_records (request_id, pickup_status) VALUES (?, 'approved') ON DUPLICATE KEY UPDATE pickup_status = 'approved'",
        [req.params.id]
      );
      await conn.query(
        "UPDATE donation_requests SET request_status = 'rejected' WHERE donation_id = ? AND request_id <> ? AND request_status = 'pending'",
        [rows[0].donation_id, req.params.id]
      );
    }

    await conn.commit();
    return res.json({ message: `Request ${request_status} successfully` });
  } catch (error) {
    await conn.rollback();
    return next(error);
  } finally {
    conn.release();
  }
}

module.exports = {
  createRequest,
  getMyNgoRequests,
  getDonorIncomingRequests,
  updateRequestStatus,
};