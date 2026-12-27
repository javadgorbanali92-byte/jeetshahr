const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  },
  pingInterval: 10000,
  pingTimeout: 20000
});

const players = new Set();

app.get("/", (req, res) => {
  res.json({
    game: "Jeet Shahr",
    status: "online",
    players: players.size
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    uptime: process.uptime()
  });
});

app.get("/ping", (req, res) => {
  res.json({
    status: "ok",
    timestamp: Date.now()
  });
});

io.on("connection", (socket) => {
  players.add(socket.id);

  console.log("Player connected:", socket.id);

  socket.on("ping:check", (callback) => {
    if (typeof callback === "function") {
      callback({
        timestamp: Date.now(),
        status: "ok"
      });
    }
  });

  socket.on("disconnect", () => {
    players.delete(socket.id);
    console.log("Player disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
  console.log("Jeet Shahr server running on port " + PORT);
});
