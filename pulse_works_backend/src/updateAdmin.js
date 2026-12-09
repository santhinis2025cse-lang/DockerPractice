import "dotenv/config";
import bcrypt from "bcryptjs";
import { pool } from "./config/db.js";

try {
  const name = process.env.ADMIN_NAME?.trim();
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set.");
  }

  // Find all admin accounts.
  const admins = await pool.query("SELECT id FROM users WHERE role = 'admin'");

  if (admins.rowCount !== 1) {
    throw new Error(
      `Expected exactly one admin, found ${admins.rowCount}. No changes made.`,
    );
  }

  const adminId = admins.rows[0].id;

  // Check whether another account already uses this email.
  const duplicate = await pool.query(
    "SELECT id FROM users WHERE email = $1 AND id <> $2",
    [email, adminId],
  );

  if (duplicate.rowCount > 0) {
    throw new Error("That email is already used by another account.");
  }

  // Hash the new password.
  const passwordHash = await bcrypt.hash(password, 10);

  // Update the admin account.
  await pool.query(
    `UPDATE users
     SET name = $1,
         email = $2,
         password_hash = $3,
         updated_at = NOW()
     WHERE id = $4`,
    [name, email, passwordHash, adminId],
  );

  console.log("Admin credentials updated successfully.");
  console.log("New login email:", email);
} catch (err) {
  console.error("Update failed:", err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
