const express = require("express");
const http = require("http");
const socketIo = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://127.0.0.1:8001",
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
    credentials: true,
  }
});

app.use(cors());

const onlineUsers = {};

io.on("connection", (socket) => {
  console.log(`🔌 User connected with socket ID: ${socket.id}`);

  socket.on("user_connected", (username) => {
    onlineUsers[username] = socket.id;

    console.log(`✅ ${username} đã kết nối - socket ID: ${socket.id}`);

    const users = Object.entries(onlineUsers).map(([name, id]) => ({
      socketId: id,
      username: name,
    }));

    io.emit("online_users", users);
  });

 socket.on("send_message", (message, receiver) => {
  console.log(`📤 Gửi tin nhắn từ ${socket.id} đến ${receiver}: ${message}`);
  io.to(receiver).emit("receive_message", {
    senderId: socket.id,
    message,
  });
});


  socket.on("disconnect", () => {
    const username = Object.keys(onlineUsers).find(
      (key) => onlineUsers[key] === socket.id
    );

    if (username) {
      console.log(`❌ ${username} đã ngắt kết nối.`);
      delete onlineUsers[username];
    } else {
      console.log(`❌ Một socket không xác định đã ngắt kết nối: ${socket.id}`);
    }

    const users = Object.entries(onlineUsers).map(([name, id]) => ({
      socketId: id,
      username: name,
    }));

    io.emit("online_users", users);
  });
});



// Khởi động server tại port 3001
server.listen(3001, () => {
  console.log("Server running on port 3001");
});
