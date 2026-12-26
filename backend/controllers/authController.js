const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

function signToken(user) {
  return jwt.sign(
    { user_id: user.user_id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

async function register(req, res, next) {
  const {
    full_name,
    email,
    password,
    phone,
    role,
    organization_name,
    address,
    contact_person,
  } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required" });
  }

  const chosenRole = role === "ngo" ? "ngo" : "donor";

  if (chosenRole === "ngo" && (!organization_name || !address || !contact_person)) {
    return res.status(400).json({
      message: "Organization name, address, and contact person are required for NGOs",
    });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [existing] = await conn.query(
      "SELECT user_id FROM users WHERE email = ?",
      [email]
    );
    if (existing.length > 0) {
      await conn.rollback();
      return res.status(409).json({ message: "Email is already registered" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await conn.query(
      "INSERT INTO users (full_name, email, password_hash, phone, role, status) VALUES (?, ?, ?, ?, ?, 'active')",
      [full_name, email, passwordHash, phone || null, chosenRole]
    );

    const userId = result.insertId;
    let ngo = null;

    if (chosenRole === "ngo") {
      const [ngoResult] = await conn.query(
        "INSERT INTO ngos (user_id, organization_name, address, contact_person, verification_status) VALUES (?, ?, ?, ?, 'pending')",
        [userId, organization_name, address, contact_person]
      );
      ngo = {
        ngo_id: ngoResult.insertId,
        organization_name,
        address,
        contact_person,
        verification_status: "pending",
      };
    }

    await conn.commit();

    const user = { user_id: userId, full_name, email, phone: phone || null, role: chosenRole };
    const token = signToken(user);

    return res.status(201).json({ token, user, ngo });
  } catch (error) {
    await conn.rollback();
    return next(error);
  } finally {
    conn.release();
  }
}

async function login(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const [rows] = await pool.query(
      "SELECT user_id, full_name, email, password_hash, phone, role, status FROM users WHERE email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const userRow = rows[0];
    if (userRow.status !== "active") {
      return res.status(403).json({ message: "Your account has been deactivated" });
    }

    const isMatch = await bcrypt.compare(password, userRow.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    let ngo = null;
    if (userRow.role === "ngo") {
      const [ngoRows] = await pool.query(
        "SELECT ngo_id, organization_name, address, contact_person, verification_status FROM ngos WHERE user_id = ?",
        [userRow.user_id]
      );
      ngo = ngoRows[0] || null;
    }

    const user = {
      user_id: userRow.user_id,
      full_name: userRow.full_name,
      email: userRow.email,
      phone: userRow.phone,
      role: userRow.role,
    };
    const token = signToken(user);

    return res.json({ token, user, ngo });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login };