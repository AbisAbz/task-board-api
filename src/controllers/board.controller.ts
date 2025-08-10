import { Request, Response } from "express";
import Board from "../models/board.model";
import Task from "../models/task.model";
import redisClient from "../utils/redisClient";
import { getIO } from "../utils/socket";
import mongoose from "mongoose";


async function deleteKeysByPattern(pattern: string) {
  try {
    for await (const key of redisClient.scanIterator({ MATCH: pattern })) {
      await redisClient.del(key);
    }
  } catch (err) {
    console.error("Error deleting keys by pattern", err);
  }
}

export async function createBoard(req: Request, res: Response) {
  try {
    const { title, members } = req.body;
    if (!title) return res.status(400).json({ message: "title required" });
    const board = await Board.create({ title, members: members || [] });
    return res.status(201).json(board);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "server error" });
  }
}

export async function createTask(req: Request, res: Response) {
  try {
    const { boardId } = req.params;
    const { title, description, status } = req.body;
    if (!title) return res.status(400).json({ message: "title required" });
    if (!mongoose.Types.ObjectId.isValid(boardId)) return res.status(400).json({ message: "invalid boardId" });

    const board = await Board.findById(boardId);
    if (!board) return res.status(404).json({ message: "board not found" });

    const task = await Task.create({ boardId, title, description, status });
    await deleteKeysByPattern(`tasks:${boardId}:*`);

    // Emit the socket event
    try {
      const io = getIO();
      io.to(boardId).emit("taskCreated", task);
    } catch (err) {
      console.warn("Socket not ready: taskCreated event not emitted");
    }

    return res.status(201).json(task);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "server error" });
  }
}

export async function getTasks(req: Request, res: Response) {
  try {
    const { boardId } = req.params;
    const { status, search, sort = "desc", page = "1", limit = "20" } = req.query;

    if (!mongoose.Types.ObjectId.isValid(boardId)) return res.status(400).json({ message: "invalid boardId" });

    // Build a cache key that covers the query
    const cacheKey = `tasks:${boardId}:${JSON.stringify({ status, search, sort, page, limit })}`;
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      return res.json({ source: "cache", data: JSON.parse(cached) });
    }

    // Build Mongo filter
    const filter: any = { boardId };
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: String(search), $options: "i" } },
        { description: { $regex: String(search), $options: "i" } }
      ];
    }

    const pageNum = Math.max(1, parseInt(String(page), 10) || 1);
    const lim = Math.max(1, Math.min(100, parseInt(String(limit), 10) || 20));
    const skip = (pageNum - 1) * lim;
    const sortOrder: any = (String(sort) === "asc") ? 1 : -1;

    const tasks = await Task.find(filter)
      .sort({ createdAt: sortOrder })
      .skip(skip)
      .limit(lim)
      .lean();

    await redisClient.setEx(cacheKey, 60, JSON.stringify(tasks)); 
    return res.json({ source: "db", data: tasks });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "server error" });
  }
}
