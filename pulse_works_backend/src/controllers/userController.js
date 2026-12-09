import bcrypt from "bcryptjs";
import User from "../models/User.js";

export const getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select("-passwordHash")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ users });
  } catch (err) {
    console.error("Get users failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// Additional API: GET /api/users/stats returns simple user counts for admins.
export const getUserStats = async (req, res) => {
  try {
    const [total, admins, members, blocked] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "admin" }),
      User.countDocuments({ role: "member" }),
      User.countDocuments({ blocked: true }),
    ]);

    return res.status(200).json({ total, admins, members, blocked });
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
      return res
        .status(400)
        .json({ message: "Name, email and password are required" });
    }

    const existingUser = await User.findOne({ email }).select("_id").lean();
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: "member",
    });

    return res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    console.error("Create user failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const updateUserBlockedStatus = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { blocked: Boolean(req.body.blocked) },
      { new: true },
    )
      .select("-passwordHash")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ message: "Updated", user });
  } catch (err) {
    console.error("Update user blocked status failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user || user.role === "admin") {
      return res.status(400).json({ message: "Cannot delete admin" });
    }

    await user.deleteOne();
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

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name },
      { new: true, runValidators: true },
    )
      .select("-passwordHash")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({ user });
  } catch (err) {
    console.error("Update current user failed:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
