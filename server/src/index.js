require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const setupSocketHandlers = require('./socket/handlers');
const setupScheduledJobs = require('./jobs/scheduler');

// Route imports
const authRoutes = require('./routes/auth');
const habitRoutes = require('./routes/habits');
const questRoutes = require('./routes/quests');
const socialRoutes = require('./routes/social');
const statsRoutes = require('./routes/stats');

const app = express();
const server = http.createServer(app);

// Socket.io setup
const io = new Server(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' 
      ? process.env.CLIENT_URL 
      : 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Setup socket handlers
setupSocketHandlers(io);

// Connect to database
connectDB();

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.CLIENT_URL 
    : 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Make io available to routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/quests', questRoutes);
app.use('/api/social', socialRoutes);
app.use('/api/stats', statsRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: '⚔️ Hunter Quest API is running',
    timestamp: new Date().toISOString(),
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not Found',
  });
});

// Setup scheduled jobs
setupScheduledJobs();

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`
  ⚔️  ═══════════════════════════════════════════════════════════
  ⚔️  
  ⚔️   HUNTER QUEST SERVER
  ⚔️   Solo Leveling × Duolingo Habit Tracker
  ⚔️  
  ⚔️   Server running on port ${PORT}
  ⚔️   Environment: ${process.env.NODE_ENV || 'development'}
  ⚔️  
  ⚔️  ═══════════════════════════════════════════════════════════
  `);
});

module.exports = { app, server, io };
