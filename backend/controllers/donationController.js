const pool = require("../config/db");

async function listDonations(req, res, next) {
  const { search, category, location, status } = req.query;
  const conditions = [];
  const params = [];

  if (status) {
    conditions.push("d.status = ?");
    params.push(status);
  } else {
    conditions.push("d.status = 'available'");
  }

  if (category) {
    conditions.push("d.category = ?");
    params.push(category);
  }

  if (location) {
    conditions.push("d.pickup_location LIKE ?");
    params.push(`%${location}%`);
  }

  if (search) {
    conditions.push("(d.food_name LIKE ? OR d.description LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  try {
    const [rows] = await pool.query(
      `SELECT d.*, u.full_name AS donor_name, u.phone AS donor_phone
       FROM donations d
       JOIN users u ON d.donor_id = u.user_id
       ${whereClause}
       ORDER BY d.created_at DESC`,
      params
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

async function getDonationById(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT d.*, u.full_name AS donor_name, u.phone AS donor_phone, u.email AS donor_email
       FROM donations d
       JOIN users u ON d.donor_id = u.user_id
       WHERE d.donation_id = ?`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Donation not found" });
    }
    return res.json(rows[0]);
  } catch (error) {
    return next(error);
  }
}

async function getMyDonations(req, res, next) {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM donations WHERE donor_id = ? ORDER BY created_at DESC",
      [req.user.user_id]
    );
    return res.json(rows);
  } catch (error) {
    return next(error);
  }
}

async function createDonation(req, res, next) {
  const { food_name, category, description, quantity, pickup_location, available_until } = req.body;

  if (!food_name || !category || !quantity || !pickup_location || !available_until) {
    return res.status(400).json({ message: "All required food details must be provided" });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO donations (donor_id, food_name, category, description, quantity, pickup_location, available_until, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'available')`,
      [req.user.user_id, food_name, category, description || null, quantity, pickup_location, available_until]
    );
    return res.status(201).json({
      message: "Donation created successfully",
      donation_id: result.insertId,
    });
  } catch (error) {
    return next(error);
  }
}

async function updateDonation(req, res, next) {
  const { food_name, category, description, quantity, pickup_location, available_until, status } = req.body;

  try {
    const [existing] = await pool.query(
      "SELECT donor_id FROM donations WHERE donation_id = ?",
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: "Donation not found" });
    }
    if (existing[0].donor_id !== req.user.user_id && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only edit your own donations" });
    }

    await pool.query(
      `UPDATE donations
       SET food_name = ?, category = ?, description = ?, quantity = ?, pickup_location = ?, available_until = ?, status = COALESCE(?, status)
       WHERE donation_id = ?`,
      [food_name, category, description || null, quantity, pickup_location, available_until, status || null, req.params.id]
    );

    return res.json({ message: "Donation updated successfully" });
  } catch (error) {
    return next(error);
  }
}

async function deleteDonation(req, res, next) {
  try {
    const [existing] = await pool.query(
      "SELECT donor_id FROM donations WHERE donation_id = ?",
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ message: "Donation not found" });
    }
    if (existing[0].donor_id !== req.user.user_id && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only delete your own donations" });
    }

    await pool.query("DELETE FROM donations WHERE donation_id = ?", [req.params.id]);
    return res.json({ message: "Donation deleted successfully" });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  listDonations,
  getDonationById,
  getMyDonations,
  createDonation,
  updateDonation,
  deleteDonation,
};