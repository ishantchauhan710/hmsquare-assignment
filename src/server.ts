
import express from "express";
import dotenv from "dotenv";
import path from "node:path";
import orderRoutes from "./routes/order.route.js";
import orderQueryRoutes from "./routes/order.query.route.js";

import { connectDatabases, shards } from "./config/database.js";

dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
});

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/status", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Order Management API is running",
  });
});

app.use("/upload-orders", orderRoutes);
app.use("/orders", orderQueryRoutes);

app.use((
  error: Error,
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) => {
  console.error("Request error:", error);

  res.status(400).json({
    success: false,
    message: error.message || "Something went wrong",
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

    await Promise.all(
      shards.map((pool) => pool.end())
    );

    process.exit(1);
  }
}

startServer();
