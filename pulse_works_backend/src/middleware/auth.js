import jwt from "jsonwebtoken";
import User from "../models/User.js";
export async function auth(req, res, next) {
  try {
    // Cookie-only authentication. Uncomment the fallback to also accept Bearer tokens.
    const token = req.cookies.pulseworks_token;
    // const token =
    //   req.cookies.pulseworks_token ||
    //   req.headers.authorization?.replace("Bearer ", "");
    if (!token) return res.status(401).json({ message: "Login required" });
    const p = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(p.id).select("-passwordHash");
    if (!user || user.blocked)
      return res.status(401).json({ message: "Account unavailable" });
    req.user = user;
    next();
  } catch (e) {
    res.status(401).json({ message: "Invalid session" });
  }
}
export function admin(req, res, next) {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Admin only" });
  next();
}
