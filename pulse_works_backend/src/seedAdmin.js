import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
await mongoose.connect(process.env.MONGO_URI);
const email = process.env.ADMIN_EMAIL.toLowerCase();
let u = await User.findOne({ email });
if (u) {
  console.log("Admin already exists:", email);
} else {
  await User.create({
    name: process.env.ADMIN_NAME,
    email,
    passwordHash: await bcrypt.hash(process.env.ADMIN_PASSWORD, 10),
    role: "admin",
    blocked: false,
  });
  console.log("Admin created:", email);
}
await mongoose.disconnect();
