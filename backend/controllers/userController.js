const pool = require("../config/db");

async function getProfile(req, res, next) {
  try {
    let ngo = null;
    if (req.user.role === "ngo") {
      const [ngoRows] = await pool.query(
        "SELECT ngo_id, organization_name, address, contact_person, verification_status FROM ngos WHERE user_id = ?",
        [req.user.user_id]
      );
      ngo = ngoRows[0] || null;
    }

    return res.json({ user: req.user, ngo });
  } catch (error) {
    return next(error);
  }
}

async function updateProfile(req, res, next) {
  const { full_name, phone, organization_name, address, contact_person } = req.body;

  if (!full_name) {
    return res.status(400).json({ message: "Full name is required" });
  }

  try {
    await pool.query(
      "UPDATE users SET full_name = ?, phone = ? WHERE user_id = ?",
      [full_name, phone || null, req.user.user_id]
    );

    if (req.user.role === "ngo" && organization_name && address && contact_person) {
      await pool.query(
        "UPDATE ngos SET organization_name = ?, address = ?, contact_person = ? WHERE user_id = ?",
        [organization_name, address, contact_person, req.user.user_id]
      );
    }

    return res.json({ message: "Profile updated successfully" });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getProfile, updateProfile };