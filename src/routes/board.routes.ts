import { Router } from "express";
import { createBoard, createTask, getTasks } from "../controllers/board.controller";

const router = Router();

router.post("/", createBoard);
router.post("/:boardId/task", createTask);
router.get("/:boardId/tasks", getTasks);

export default router;
