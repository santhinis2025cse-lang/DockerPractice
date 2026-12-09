import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";

try {
  const name = process.env.ADMIN_NAME;
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !email || !password) {
    throw new Error("ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must be set.");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const admins = await User.find({ role: "admin" });

  if (admins.length !== 1) {
    throw new Error(`Expected exactly one admin, found ${admins.length}. No changes made.`);
  }

  const admin = admins[0];

  const duplicate = await User.findOne({
    email,
    _id: { $ne: admin._id }
  });

  if (duplicate) {
    throw new Error("That email is already used by another account.");
  }

  admin.name = name;
  admin.email = email;
  admin.passwordHash = await bcrypt.hash(password, 10);

  await admin.save();

  console.log("Admin credentials updated successfully.");
  console.log("New login email:", email);
} catch (err) {
  console.error("Update failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
