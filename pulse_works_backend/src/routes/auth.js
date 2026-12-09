import { Router } from "express";
import { auth } from "../middleware/auth.js";
import {
  login,
  getCurrentUser,
  logout,
} from "../controllers/authController.js";

const r = Router();

r.post("/login", login);
r.get("/me", auth, getCurrentUser);
r.post("/logout", logout);

export default r;
