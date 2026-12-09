import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";

export async function auth(req, res, next) {
  try {
    const token = req.cookies?.pulseworks_token;

    if (!token) {
      return res.status(401).json({ message: "Login required" });
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const result = await pool.query(
      `SELECT id, name, email, role, blocked,
              created_at AS "createdAt",
              updated_at AS "updatedAt"
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [payload.id],
    );

    const user = result.rows[0];

    if (!user || user.blocked) {
      return res.status(401).json({
        message: "Account unavailable",
      });
    }

    req.user = user;
    next();
  } catch (err) {
    console.error("Authentication failed:", err.message);
    return res.status(401).json({ message: "Invalid session" });
  }
}

export function admin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Admin only" });
  }

  next();
}
