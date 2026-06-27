const http = require("http");
const next = require("next");
const { Server } = require("socket.io");
require("dotenv").config();

const dev = process.env.NODE_ENV !== "production";
const app = next({ dev });
const handle = app.getRequestHandler();

let globalQueue = [];
const directQueue = new Map();
const activeChats = new Map();

function handleConnectCleanup(io, userId) {
  globalQueue = globalQueue.filter(u => u.userId !== userId);
  directQueue.delete(userId);

  if (activeChats.has(userId)) {
    const chat = activeChats.get(userId);
    io.to(chat.room).emit("partner-disconnected");
    activeChats.delete(userId);
    activeChats.delete(chat.partnerId);
  }
}

function handleDisconnectCleanup(io, socketId, userId) {
  globalQueue = globalQueue.filter(u => u.socketId !== socketId);

  if (directQueue.has(userId)) {
    const val = directQueue.get(userId);
    if (val.socketId === socketId) {
      directQueue.delete(userId);
    }
  }

  if (activeChats.has(userId)) {
    const chat = activeChats.get(userId);
    if (chat.socketId === socketId) {
      io.to(chat.room).emit("partner-disconnected");
      activeChats.delete(userId);
      activeChats.delete(chat.partnerId);
    }
  }
}

app.prepare().then(() => {
  const server = http.createServer((req, res) => {
    handle(req, res);
  });

  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.handshake.auth.userId;
    const name = socket.handshake.auth.name;
    const email = socket.handshake.auth.email;
    const targetUserId = socket.handshake.auth.targetUserId;

    if (!userId) {
      socket.disconnect();
      return;
    }

    console.log("Connect:", userId, "Target:", targetUserId);

    handleConnectCleanup(io, userId);

    if (targetUserId) {
      console.log("Direct queue check for:", targetUserId, "exists:", directQueue.has(targetUserId));
      if (directQueue.has(targetUserId)) {
        const partner = directQueue.get(targetUserId);
        console.log("Partner details:", partner);
        if (partner.targetUserId === userId) {
          directQueue.delete(targetUserId);
          const room = `room-${[userId, targetUserId].sort().join("-")}`;
          socket.join(room);
          const partnerSocket = io.sockets.sockets.get(partner.socketId);
          if (partnerSocket) {
            partnerSocket.join(room);
          }
          activeChats.set(userId, { partnerId: targetUserId, room, socketId: socket.id });
          activeChats.set(targetUserId, { partnerId: userId, room, socketId: partner.socketId });
          console.log("Matched direct room:", room);
          socket.emit("matched", { partner: { userId: targetUserId, name: partner.name, email: partner.email }, room });
          if (partnerSocket) {
            partnerSocket.emit("matched", { partner: { userId, name, email }, room });
          }
        } else {
          directQueue.set(userId, { targetUserId, socketId: socket.id, name, email });
          console.log("Added to direct queue (mismatch target):", userId);
          socket.emit("waiting");
        }
      } else {
        directQueue.set(userId, { targetUserId, socketId: socket.id, name, email });
        console.log("Added to direct queue (empty):", userId);
        socket.emit("waiting");
      }
    } else {
      const partnerIndex = globalQueue.findIndex(u => u.userId !== userId);
      if (partnerIndex !== -1) {
        const partner = globalQueue[partnerIndex];
        globalQueue.splice(partnerIndex, 1);
        const room = `room-${[userId, partner.userId].sort().join("-")}`;
        socket.join(room);
        const partnerSocket = io.sockets.sockets.get(partner.socketId);
        if (partnerSocket) {
          partnerSocket.join(room);
        }
        activeChats.set(userId, { partnerId: partner.userId, room, socketId: socket.id });
        activeChats.set(partner.userId, { partnerId: userId, room, socketId: partner.socketId });
        console.log("Matched global room:", room);
        socket.emit("matched", { partner: { userId: partner.userId, name: partner.name, email: partner.email }, room });
        if (partnerSocket) {
          partnerSocket.emit("matched", { partner: { userId, name, email }, room });
        }
      } else {
        globalQueue.push({ userId, socketId: socket.id, name, email });
        console.log("Added to global queue:", userId);
        socket.emit("waiting");
      }
    }

    socket.on("send-message", ({ room, message }) => {
      io.to(room).emit("message", { userId, message });
    });

    socket.on("exit-chat", () => {
      console.log("Exit chat event:", userId);
      handleDisconnectCleanup(io, socket.id, userId);
    });

    socket.on("disconnect", () => {
      console.log("Disconnect event:", userId);
      handleDisconnectCleanup(io, socket.id, userId);
    });
  });

  const PORT = process.env.PORT || 3000;
  server.listen(PORT, () => {
    console.log(`> Server ready on http://localhost:${PORT}`);
  });
});
