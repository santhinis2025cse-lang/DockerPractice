import bcrypt from "bcryptjs";
import { pool } from "../config/db.js";

export const getUsers = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id AS "_id", name, email, role, blocked,
             created_at AS "createdAt",
             updated_at AS "updatedAt"
      FROM users
      ORDER BY created_at DESC
    `);

    return res.status(200).json({ users: result.rows });
  } catch (err) {
    console.error("Get users failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getUserStats = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE role = 'admin')::int AS admins,
        COUNT(*) FILTER (WHERE role = 'member')::int AS members,
        COUNT(*) FILTER (WHERE blocked = true)::int AS blocked
      FROM users
    `);

    return res.status(200).json(result.rows[0]);
  } catch (err) {
    console.error("Get user stats failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createUser = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "")
      .toLowerCase()
      .trim();
    const password = String(req.body.password || "");

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'member')
       RETURNING id, name, email, role`,
      [name, email, passwordHash],
    );

    return res.status(201).json({ user: result.rows[0] });
  } catch (err) {
    if (err.code === "23505") {
      return res.status(400).json({ message: "Email already exists" });
    }

    console.error("Create user failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateUserBlockedStatus = async (req, res) => {
  try {
    if (typeof req.body.blocked !== "boolean") {
      return res.status(400).json({ message: "Invalid blocked status" });
    }

    const result = await pool.query(
      `UPDATE users
       SET blocked = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, name, email, role, blocked,
                 created_at AS "createdAt",
                 updated_at AS "updatedAt"`,
      [req.body.blocked, req.params.id],
    );

    if (!result.rowCount) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "Updated",
      user: result.rows[0],
    });
  } catch (err) {
    console.error("Update user blocked status failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM users
       WHERE id = $1 AND role <> 'admin'
       RETURNING id`,
      [req.params.id],
    );

    if (!result.rowCount) {
      return res
        .status(400)
        .json({ message: "Cannot delete admin or user not found" });
    }

    return res.status(200).json({ message: "Deleted" });
  } catch (err) {
    console.error("Delete user failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateCurrentUser = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();

    if (!name) {
      return res.status(400).json({ message: "Name required" });
    }

    const result = await pool.query(
      `UPDATE users
       SET name = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, name, email, role, blocked,
                 created_at AS "createdAt",
                 updated_at AS "updatedAt"`,
      [name, req.user.id],
    );

    if (!result.rowCount) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user: result.rows[0] });
  } catch (err) {
    console.error("Update current user failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
