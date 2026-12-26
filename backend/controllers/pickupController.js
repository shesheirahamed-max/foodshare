const pool = require("../config/db");

const ALLOWED_STATUSES = [
  "pending",
  "approved",
  "ready_for_pickup",
  "picked_up",
  "completed",
];

async function updatePickupStatus(req, res, next) {
  const { pickup_status, pickup_time, confirmation_note } = req.body;

  if (!ALLOWED_STATUSES.includes(pickup_status)) {
    return res.status(400).json({ message: "Invalid pickup status" });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      `SELECT p.pickup_id, r.donation_id, d.donor_id, n.user_id AS ngo_user_id
       FROM pickup_records p
       JOIN donation_requests r ON p.request_id = r.request_id
       JOIN donations d ON r.donation_id = d.donation_id
       JOIN ngos n ON r.ngo_id = n.ngo_id
       WHERE p.pickup_id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ message: "Pickup record not found" });
    }

    const record = rows[0];
    const isAllowed =
      req.user.role === "admin" ||
      req.user.user_id === record.donor_id ||
      req.user.user_id === record.ngo_user_id;

    if (!isAllowed) {
      await conn.rollback();
      return res.status(403).json({ message: "Not authorized to update this pickup" });
    }

    await conn.query(
      `UPDATE pickup_records
       SET pickup_status = ?, pickup_time = COALESCE(?, pickup_time), confirmation_note = COALESCE(?, confirmation_note)
       WHERE pickup_id = ?`,
      [pickup_status, pickup_time || null, confirmation_note || null, req.params.id]
    );

    if (pickup_status === "completed") {
      await conn.query(
        "UPDATE donations SET status = 'completed' WHERE donation_id = ?",
        [record.donation_id]
      );
    }

    await conn.commit();
    return res.json({ message: "Pickup status updated successfully" });
  } catch (error) {
    await conn.rollback();
    return next(error);
  } finally {
    conn.release();
  }
}

module.exports = { updatePickupStatus };