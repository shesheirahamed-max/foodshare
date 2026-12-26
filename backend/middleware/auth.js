const jwt = require("jsonwebtoken");
const pool = require("../config/db");

async function auth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authorization token missing" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const [rows] = await pool.query(
      "SELECT user_id, full_name, email, phone, role, status FROM users WHERE user_id = ?",
      [decoded.user_id]
    );

    if (rows.length === 0 || rows[0].status !== "active") {
      return res.status(401).json({ message: "Account is invalid or inactive" });
    }

    req.user = rows[0];
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = auth;