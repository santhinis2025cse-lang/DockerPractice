import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import auth from "./routes/auth.js";
import users from "./routes/users.js";
import tasks from "./routes/tasks.js";

const app = express();
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", auth);
app.use("/api/users", users);
app.use("/api/tasks", tasks);
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});
const port = process.env.PORT || 5001;
try {
  await mongoose.connect(process.env.MONGO_URI);

  app.listen(port, () => {
    console.log(`PulseWorks API running on http://localhost:${port}`);
  });
} catch (e) {
  console.error("MongoDB connection failed:", e.message);
  process.exit(1);
}
