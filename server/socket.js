import { Server } from "socket.io";

let io;

const rooms = {};

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("✅ User Connected :", socket.id);

    // ==========================
    // JOIN ROOM
    // ==========================
    socket.on("join-room", ({ roomId, username }) => {
      socket.join(roomId);

      socket.roomId = roomId;
      socket.username = username || "Guest";

      if (!rooms[roomId]) {
        rooms[roomId] = {
          host: socket.id,
          currentTime: 0,
          isPlaying: false,
        };
      }

      socket.emit("sync-state", rooms[roomId]);

      io.to(roomId).emit("participant-count", {
        count: io.sockets.adapter.rooms.get(roomId)?.size || 1,
      });

      io.to(roomId).emit("receive-message", {
        user: "System",
        message: `${socket.username} joined the room`,
      });
    });

    // ==========================
    // CHAT
    // ==========================
    socket.on("chat-message", ({ roomId, user, message }) => {
      io.to(roomId).emit("receive-message", {
        user,
        message,
      });
    });

    // ==========================
    // PLAY
    // ==========================
    socket.on("video-play", ({ roomId, time }) => {
      if (!rooms[roomId]) return;

      rooms[roomId].currentTime = time;
      rooms[roomId].isPlaying = true;

      socket.to(roomId).emit("sync-play", {
        time,
      });
    });

    // ==========================
    // PAUSE
    // ==========================
    socket.on("video-pause", ({ roomId, time }) => {
      if (!rooms[roomId]) return;

      rooms[roomId].currentTime = time;
      rooms[roomId].isPlaying = false;

      socket.to(roomId).emit("sync-pause", {
        time,
      });
    });

    // ==========================
    // SEEK
    // ==========================
    socket.on("video-seek", ({ roomId, time }) => {
      if (!rooms[roomId]) return;

      rooms[roomId].currentTime = time;

      socket.to(roomId).emit("sync-seek", {
        time,
      });
    });

    // ==========================
    // TIME UPDATE
    // ==========================
    socket.on("time-update", ({ roomId, time }) => {
      if (!rooms[roomId]) return;

      rooms[roomId].currentTime = time;
    });

    // ==========================
    // DISCONNECT
    // ==========================
    socket.on("disconnect", () => {
      console.log("❌ User Disconnected");

      if (socket.roomId) {
        const room = io.sockets.adapter.rooms.get(socket.roomId);

        io.to(socket.roomId).emit("participant-count", {
          count: room ? room.size : 0,
        });

        io.to(socket.roomId).emit("receive-message", {
          user: "System",
          message: `${socket.username} left the room`,
        });

        if (room && room.size === 0) {
          delete rooms[socket.roomId];
        }
      }
    });
  });
};

export { io };