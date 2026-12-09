import "dotenv/config";
import app from "./server.js";
import { pool } from "./config/db.js";

const port = process.env.PORT || 5001;

try {
  await pool.query("SELECT 1");

  console.log("Supabase PostgreSQL connected");

  app.listen(port, () => {
    console.log(`PulseWorks API running on port ${port}`);
  });
} catch (e) {
  console.error("PostgreSQL connection failed!");
  console.error("Error code:", e.code);
  console.error("Error name:", e.name);
  console.error("Error detail:", e.message || "(empty message)");
  console.error("Error stack:", e.stack);
  process.exit(1);
}
