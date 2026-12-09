import "dotenv/config";
import bcrypt from "bcryptjs";
import { pool } from "./config/db.js";

try {
  const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
  const name = process.env.ADMIN_NAME?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !name || !password) {
    throw new Error("ADMIN_EMAIL, ADMIN_NAME and ADMIN_PASSWORD are required");
  }

  const existing = await pool.query("SELECT id FROM users WHERE email = $1", [
    email,
  ]);

  if (existing.rowCount) {
    console.log("Admin already exists:", email);
  } else {
    const passwordHash = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users (name, email, password_hash, role, blocked)
       VALUES ($1, $2, $3, 'admin', false)`,
      [name, email, passwordHash],
    );

    console.log("Admin created:", email);
  }
} catch (err) {
  console.error("Admin seeding failed:", err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
