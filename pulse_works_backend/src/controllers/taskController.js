import { pool } from "../config/db.js";

const validStatuses = ["pending", "in_progress", "completed"];
const validPriorities = ["low", "medium", "high"];

const isValidUUID = (id) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    id,
  );

const taskSelect = `
  SELECT
    t.id AS "_id",
    t.title,
    t.description,
    t.priority,
    t.status,
    jsonb_build_object(
      '_id', u.id,
      'name', u.name,
      'email', u.email
    ) AS "assignedTo",
    t.created_by AS "createdBy",
    t.created_at AS "createdAt",
    t.updated_at AS "updatedAt"
  FROM tasks t
  JOIN users u ON u.id = t.assigned_to
`;

export const getRecentTasks = async (req, res) => {
  try {
    const result = await pool.query(
      `${taskSelect}
       WHERE ($1 = 'admin' OR t.assigned_to = $2)
       ORDER BY t.created_at DESC
       LIMIT 5`,
      [req.user.role, req.user.id],
    );

    return res.status(200).json({ tasks: result.rows });
  } catch (err) {
    console.error("Get recent tasks failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTasksByStatus = async (req, res) => {
  try {
    if (!validStatuses.includes(req.params.status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const result = await pool.query(
      `${taskSelect}
       WHERE t.status = $1
       AND ($2 = 'admin' OR t.assigned_to = $3)
       ORDER BY t.created_at DESC`,
      [req.params.status, req.user.role, req.user.id],
    );

    return res.status(200).json({ tasks: result.rows });
  } catch (err) {
    console.error("Get tasks by status failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTasksByPriority = async (req, res) => {
  try {
    const priority = String(req.params.priority).toLowerCase();

    if (!validPriorities.includes(priority)) {
      return res.status(400).json({ message: "Invalid priority" });
    }

    const result = await pool.query(
      `${taskSelect}
       WHERE t.priority = $1
       AND ($2 = 'admin' OR t.assigned_to = $3)
       ORDER BY t.created_at DESC`,
      [priority, req.user.role, req.user.id],
    );

    return res.status(200).json({ tasks: result.rows });
  } catch (err) {
    console.error("Get tasks by priority failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTaskById = async (req, res) => {
  try {
    const id = req.params.id;

    if (!isValidUUID(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const result = await pool.query(
      `${taskSelect}
       WHERE t.id = $1`,
      [id],
    );

    const task = result.rows[0];

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (
      req.user.role !== "admin" &&
      String(task.assignedTo?._id) !== String(req.user.id)
    ) {
      return res.status(403).json({ message: "Not allowed" });
    }

    return res.status(200).json({ task });
  } catch (err) {
    console.error("Get task by ID failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTasks = async (req, res) => {
  try {
    const result = await pool.query(
      `${taskSelect}
       WHERE ($1 = 'admin' OR t.assigned_to = $2)
       ORDER BY t.created_at DESC`,
      [req.user.role, req.user.id],
    );

    return res.status(200).json({ tasks: result.rows });
  } catch (err) {
    console.error("Get tasks failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getTaskStats = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
         COUNT(*)::int AS total,
         COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
         COUNT(*) FILTER (WHERE status = 'in_progress')::int AS "inProgress",
         COUNT(*) FILTER (WHERE status = 'completed')::int AS completed
       FROM tasks
       WHERE ($1 = 'admin' OR assigned_to = $2)`,
      [req.user.role, req.user.id],
    );

    return res.status(200).json({
      role: req.user.role,
      ...result.rows[0],
    });
  } catch (err) {
    console.error("Get task stats failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const createTask = async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const description = String(req.body.description || "").trim();
    const priority = String(req.body.priority || "medium").toLowerCase();
    const assignedTo = req.body.assignedTo;

    if (!title || !description || !assignedTo) {
      return res.status(400).json({
        message: "Title, description and assigned user are required",
      });
    }

    if (!validPriorities.includes(priority)) {
      return res.status(400).json({ message: "Invalid priority" });
    }

    if (!isValidUUID(assignedTo)) {
      return res.status(400).json({ message: "Invalid assigned user ID" });
    }

    const userResult = await pool.query(
      `SELECT id FROM users
       WHERE id = $1 AND role = 'member' AND blocked = false`,
      [assignedTo],
    );

    if (!userResult.rowCount) {
      return res.status(400).json({
        message: "Valid active user required",
      });
    }

    const result = await pool.query(
      `INSERT INTO tasks
         (title, description, priority, assigned_to, created_by)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING
          id AS "_id", title, description, priority, status,
         assigned_to AS "assignedTo",
         created_by AS "createdBy",
         created_at AS "createdAt",
         updated_at AS "updatedAt"`,
      [title, description, priority, assignedTo, req.user.id],
    );

    return res.status(201).json({ task: result.rows[0] });
  } catch (err) {
    console.error("Create task failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateTaskStatus = async (req, res) => {
  try {
    const id = req.params.id;
    const status = req.body.status;

    if (!isValidUUID(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const existing = await pool.query(
      `SELECT id, assigned_to AS "assignedTo"
       FROM tasks
       WHERE id = $1`,
      [id],
    );

    const task = existing.rows[0];

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (
      req.user.role !== "admin" &&
      String(task.assignedTo) !== String(req.user.id)
    ) {
      return res.status(403).json({ message: "Not allowed" });
    }

    const result = await pool.query(
      `UPDATE tasks
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING
          id AS "_id", title, description, priority, status,
         assigned_to AS "assignedTo",
         created_by AS "createdBy",
         created_at AS "createdAt",
         updated_at AS "updatedAt"`,
      [status, id],
    );

    return res.status(200).json({ task: result.rows[0] });
  } catch (err) {
    console.error("Update task status failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const id = req.params.id;

    if (!isValidUUID(id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const result = await pool.query(
      `DELETE FROM tasks WHERE id = $1 RETURNING id`,
      [id],
    );

    if (!result.rowCount) {
      return res.status(404).json({ message: "Task not found" });
    }

    return res.status(200).json({ message: "Deleted" });
  } catch (err) {
    console.error("Delete task failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
