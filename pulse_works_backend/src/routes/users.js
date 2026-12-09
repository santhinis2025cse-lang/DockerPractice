import { Router } from "express";
import { auth, admin } from "../middleware/auth.js";
import {
  getUsers,
  getUserStats,
  createUser,
  updateUserBlockedStatus,
  deleteUser,
  updateCurrentUser,
} from "../controllers/userController.js";

const r = Router();

r.get("/", auth, admin, getUsers);
// Additional API: GET /api/users/stats (admin only)
r.get("/stats", auth, admin, getUserStats);
r.post("/", auth, admin, createUser);
r.patch("/:id/block", auth, admin, updateUserBlockedStatus);
r.delete("/:id", auth, admin, deleteUser);
r.patch("/me", auth, updateCurrentUser);

export default r;
