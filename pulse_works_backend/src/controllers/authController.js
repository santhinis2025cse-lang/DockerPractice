import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const login = async (req, res) => {
  try {
    const email = String(req.body.email || "")
      .toLowerCase()
      .trim();
    const password = String(req.body.password || "");
    const user = await User.findOne({ email });

    if (
      !user ||
      user.blocked ||
      !(await bcrypt.compare(password, user.passwordHash))
    ) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    // Keep cookie authentication available for browser requests.
    res.cookie("pulseworks_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      maxAge: 86400000,
    });

    // Header-based token delivery is disabled; authentication uses the cookie.
    // res.setHeader("Authorization", `Bearer ${token}`);

    return res.status(200).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    console.error("Login failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    return res.status(200).json({ user: req.user });
  } catch (err) {
    console.error("Get current user failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const logout = async (req, res) => {
  try {
    res.clearCookie("pulseworks_token");
    return res.status(200).json({ message: "Logged out" });
  } catch (err) {
    console.error("Logout failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
