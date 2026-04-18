require("dotenv").config();

const express    = require("express");
const http       = require("http");
const { Server } = require("socket.io");
const cors       = require("cors");

const connectDB            = require("./config/db");
const incidentRoutes       = require("./routes/incidentRoutes");
const { setIO }            = require("./controllers/incidentController");
const { notFoundHandler, globalErrorHandler } = require("./middleware/errorHandler");

// ── App bootstrap ───────────────────────────────────────
const app        = express();
const httpServer = http.createServer(app);

// ── Socket.io ───────────────────────────────────────────
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_ORIGIN || "*",
    methods: ["GET", "POST", "PATCH"],
  },
  // Reconnection handled client-side; ping to detect dead connections
  pingTimeout: 20000,
  pingInterval: 10000,
});

// Inject io into controller layer
setIO(io);

io.on("connection", (socket) => {
  console.log(`[WS] Client connected  → ${socket.id}`);

  socket.on("disconnect", (reason) => {
    console.log(`[WS] Client disconnected ← ${socket.id} (${reason})`);
  });
});

// ── Express middleware ──────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "*",
    methods: ["GET", "POST", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));

// Request logger (lightweight — swap for morgan in production)
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// ── Health check ────────────────────────────────────────
app.get("/health", (_req, res) => {
  res.json({
    success: true,
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ── API routes ──────────────────────────────────────────
app.use("/api/incidents", incidentRoutes);

// ── Error handling (must be last) ──────────────────────
app.use(notFoundHandler);
app.use(globalErrorHandler);

// ── Start ───────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();

  httpServer.listen(PORT, () => {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`  CrisisGrid API running on :${PORT}`);
    console.log(`  ENV  → ${process.env.NODE_ENV || "development"}`);
    console.log(`  WS   → Socket.io active`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  });
};

// Graceful shutdown
const shutdown = (signal) => {
  console.log(`\n[SERVER] ${signal} received — shutting down gracefully...`);
  httpServer.close(() => {
    console.log("[SERVER] HTTP server closed.");
    process.exit(0);
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT",  () => shutdown("SIGINT"));

// Unhandled rejections crash loudly (don't swallow bugs)
process.on("unhandledRejection", (reason) => {
  console.error("[FATAL] Unhandled rejection:", reason);
  process.exit(1);
});

start();
