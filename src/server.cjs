// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // URL của frontend React
    methods: ["GET", "POST"]
  }
});

// Lắng nghe các kết nối từ Client (cả User lẫn Admin)
io.on('connection', (socket) => {
  console.log(`Người dùng kết nối: ${socket.id}`);

  // Khi một client tham gia vào một phòng chat cụ thể (Ví dụ: phòng theo userId)
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`User/Admin tham gia vào phòng: ${roomId}`);
  });

  // Lắng nghe tin nhắn từ Client gửi lên
  socket.on('send_message', (data) => {
    // data bao gồm: roomId, senderId, text, timestamp
    
    // Tùy chọn: Lưu data này vào Database (MongoDB, PostgreSQL...) ở dây
    
    // Gửi tin nhắn dến toàn bộ những ai currently ở trong phòng dó (gồm cả Admin currently check phòng dó)
    io.to(data.roomId).emit('receive_message', data);
  });

  socket.on('disconnect', () => {
    console.log(`Người dùng ngắt kết nối: ${socket.id}`);
  });
});

server.listen(5001, () => {
  console.log("SERVER CHAT currently CHẠY Ở PORT 5001");
});
