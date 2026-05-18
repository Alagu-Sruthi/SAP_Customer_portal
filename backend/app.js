// app.js
const express  = require('express');
const cors     = require('cors');
const helmet   = require('helmet');
const logger   = require('./src/middleware/logger');
const authRoutes = require('./src/routes/auth.routes');
const apiRoutes  = require('./src/routes/api.routes');
const { FRONTEND_URL } = require('./src/config/env');

const app = express();

// Security headers
app.use(helmet());

// CORS — allow Angular frontend
app.use(cors({
  origin: true, // Allow all origins for dev environment
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// HTTP request logging
app.use(logger);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'success', message: 'Customer Portal API is running', data: { timestamp: new Date().toISOString() } });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api',      apiRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ status: 'error', message: `Route ${req.method} ${req.path} not found`, data: null });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.stack);
  res.status(500).json({ status: 'error', message: err.message || 'Internal Server Error', data: null });
});

module.exports = app;
