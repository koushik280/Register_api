// app.js - FIXED VERSION
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';

import connectDB from './app/config/database.js';
import swaggerDocs from './app/docs/swagger.js';
import authRoutes from './app/routes/auth.route.js';
import multer from "multer";
// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// ========== SECURITY MIDDLEWARE ==========

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes'
  },
  standardHeaders: true,
  legacyHeaders: false
});

app.use(limiter);

// ========== CORS CONFIGURATION (SIMPLIFIED) ==========

// Easiest CORS - allows everything
app.use(cors());



// ========== REQUEST PARSING ==========

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ========== LOGGING ==========

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ========== DATABASE CONNECTION ==========

connectDB();

// ========== ROUTES ==========

app.use('/api/auth', authRoutes);

// ========== SWAGGER DOCUMENTATION ==========

swaggerDocs(app);

// ========== BASIC ROUTES ==========

app.get('/', (req, res) => {
  res.json({
    message: '🚀 Welcome to User Registration API',
    version: '1.0.0',
    endpoints: {
      register: 'POST /api/auth/register',
      login: 'POST /api/auth/login',
      health: 'GET /health'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// ========== ERROR HANDLERS ==========

// 404 handler - Use a function instead of wildcard
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`
  });
});

// Error handler

app.use((err, req, res, next) => {
  console.error("GLOBAL ERROR 👉", err);

  if (err instanceof multer.MulterError) {
    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

// ========== START SERVER ==========

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(` Server running on http://localhost:${PORT}`);
});

export default app;