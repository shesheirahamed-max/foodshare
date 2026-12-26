require("dotenv").config();
const bcrypt = require("bcryptjs");
const pool = require("./config/db");

async function seedAdmin() {
  const fullName = process.env.ADMIN_NAME || "System Admin";
  const email = process.env.ADMIN_EMAIL || "admin@foodshare.local";
  const password = process.env.ADMIN_PASSWORD || "Admin@12345";

  try {
    const [existing] = await pool.query(
      "SELECT user_id FROM users WHERE email = ?",
      [email]
    );

    if (existing.length > 0) {
      console.log("Admin account already exists:", email);
      process.exit(0);
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await pool.query(
      "INSERT INTO users (full_name, email, password_hash, phone, role, status) VALUES (?, ?, ?, ?, 'admin', 'active')",
      [fullName, email, passwordHash, "00000000000"]
    );

    console.log("Admin account created successfully:", email);
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed admin:", error.message);
    process.exit(1);
  }
}

seedAdmin();