import { Router } from "express";
import { auth, admin } from "../middleware/auth.js";
import {
  getTasks,
  getTaskStats,
  getRecentTasks,
  getTasksByStatus,
  getTasksByPriority,
  getTaskById,
  createTask,
  updateTaskStatus,
  deleteTask,
} from "../controllers/taskController.js";

const r = Router();

r.get("/", auth, getTasks);
r.get("/stats", auth, getTaskStats);
// Additional API: GET /api/tasks/recent
r.get("/recent", auth, getRecentTasks);
// Additional API: GET /api/tasks/status/:status
r.get("/status/:status", auth, getTasksByStatus);
// Additional API: GET /api/tasks/priority/:priority
r.get("/priority/:priority", auth, getTasksByPriority);
// Additional API: GET /api/tasks/:id
r.get("/:id", auth, getTaskById);
r.post("/", auth, admin, createTask);
r.patch("/:id/status", auth, updateTaskStatus);
r.delete("/:id", auth, admin, deleteTask);

export default r;
