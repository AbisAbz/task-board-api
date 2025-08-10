import { Server as IOServer } from "socket.io";
import { createServer } from "http";

let io: IOServer | null = null;

export function initSocket(server: ReturnType<typeof createServer>) {
  io = new IOServer(server, { cors: { origin: "*" } });
  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);
    socket.on("joinBoard", (boardId: string) => {
      socket.join(boardId);
      console.log(`Socket ${socket.id} joined board ${boardId}`);
    });
  });
  return io;
}

export function getIO(): IOServer {
  if (!io) throw new Error("Socket.io not initialized");
  return io;
}
