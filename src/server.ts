
import express from "express";
import "dotenv/config";

import { connectDatabases, shards } from "./config/database.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/status", (_req, res) => {
  res.json({
    success: true,
    message: "Order Management API is running",
  });
});

async function startServer() {
  try {
    await connectDatabases();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    await Promise.all(shards.map((pool) => pool.end()));
    process.exit(1);
  }
}

startServer();
