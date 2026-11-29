const express = require('express');
const cors = require('cors');

const connectDB = require('./config/db');
const loggerMiddleware = require('./middlewares/logger');
const userRoutes = require('./user/userRoutes');
const orderRoutes = require('./order/orderRoutes');

const app = express();

// In production the client and the API are served from the same domain (Vercel),
// so CORS is only really needed for local development.
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());
app.use(loggerMiddleware);

// Make sure we are connected to MongoDB before handling any API request
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('DB connection trouble:', err.message);
    res.status(500).json({ message: 'Database connection failed' });
  }
});

app.get('/api/health', (req, res) => res.json({ ok: true }));
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);

app.use('/api', (req, res) => res.status(404).json({ message: 'Route not found' }));

module.exports = app;
