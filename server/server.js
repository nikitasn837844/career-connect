import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import companyRoutes from './routes/companyRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import alumniRoutes from './routes/alumniRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import { createAuthRateLimiter } from './middleware/rateLimitMiddleware.js';

// Resolve directory name for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables reliably from server/.env
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB Atlas
connectDB();

// Security Headers & Express Hardening
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// CORS (supports comma-separated CLIENT_URL origins for local + production)
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin / Postman / server-to-server requests with no Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS policy`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Phase 1 API Health Check Route
app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const statusMap = {
    0: 'Disconnected',
    1: 'Connected',
    2: 'Connecting',
    3: 'Disconnecting'
  };

  res.status(200).json({
    success: true,
    message: 'Career Connect Backend API is healthy and running!',
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: statusMap[dbState] || 'Unknown',
      readyState: dbState,
      name: mongoose.connection.name || 'Not Connected'
    },
    timestamp: new Date().toISOString()
  });
});

// Phase 3 Dedicated Database Status Endpoint
app.get('/api/db-status', (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  if (isConnected) {
    return res.status(200).json({
      success: true,
      status: 'Connected',
      host: mongoose.connection.host,
      database: mongoose.connection.name,
      message: 'MongoDB Atlas is active and ready for queries.'
    });
  }

  return res.status(503).json({
    success: false,
    status: 'Disconnected',
    readyState: mongoose.connection.readyState,
    message: 'MongoDB is not connected. Please verify MONGO_URI in server/.env and check your IP whitelist on MongoDB Atlas.'
  });
});

// Root welcome route
app.get('/', (req, res) => {
  res.status(200).send('Welcome to Career Connect API Server');
});

// Phase 5 Authentication Routes (rate-limited against brute-force bursts)
app.use('/api/auth', createAuthRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 40 }), authRoutes);

// Phase 6 Student Portal & Profile Routes
app.use('/api/student', studentRoutes);

// Phase 7 Company Portal & Shared Job Routes
app.use('/api/company', companyRoutes);
app.use('/api/jobs', jobRoutes);

// Phase 8 Course Creation, Enrollment & Progress Tracking Routes
app.use('/api/courses', courseRoutes);

// Phase 9 Alumni Mentorship, Referrals & Resources Routes
app.use('/api/alumni', alumniRoutes);

// Phase 10 Skill Assessments, Verification & Leaderboard Score
app.use('/api/assessments', assessmentRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl} - Route not found on Career Connect Server`
  });
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  if (process.env.NODE_ENV !== 'production') {
    console.error('Unhandled Server Error:', err.stack);
  } else {
    console.error('Unhandled Server Error:', err.message);
  }
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`🚀 Career Connect Server Running!`);
  console.log(`📡 URL: http://localhost:${PORT}`);
  console.log(`🩺 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`🍃 DB Status:    http://localhost:${PORT}/api/db-status`);
  console.log(`=========================================`);
});
