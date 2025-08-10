import express from "express";
import http from "http";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import boardRoutes from "./routes/board.routes";
import redisClient from "./utils/redisClient";
import { initSocket } from "./utils/socket";

dotenv.config();

const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/taskboard";

async function start() {
  try {
    // connect Mongo
    await mongoose.connect(MONGO_URI);
    console.log("Mongo connected");

    // connect Redis
    await redisClient.connect();
    console.log("Redis connected");

    const app = express();
    app.use(cors());
    app.use(express.json());

    app.get("/", (req, res) => res.send("Task Board API is running"));

    app.use("/boards", boardRoutes);

    const server = http.createServer(app);

    initSocket(server);

    server.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });

  } catch (err) {
    console.error("Startup error", err);
    process.exit(1);
  }
}

start();
