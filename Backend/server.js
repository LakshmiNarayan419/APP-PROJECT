// Backend/server.js
require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');          // security headers
const compression = require('compression'); // gzip
const morgan = require('morgan');          // request logs

const connectDB = require('./config/backendConnection');
const app = express();

// ---------- Env ----------
const {
  MONGO_URI,
  PORT = 5000,
  NODE_ENV = 'development',
  // comma-separated list for dev or prod
  ALLOWED_ORIGINS = 'http://localhost:5500,http://127.0.0.1:5500,http://localhost:5173,http://localhost:3000',
  STATIC_MAX_AGE = '0'
} = process.env;

// ---------- Core Middleware ----------
app.use(express.json({ limit: '1mb' }));
app.use(helmet());
app.use(compression());
app.use(morgan(NODE_ENV === 'production' ? 'combined' : 'dev'));

// CORS from env (strict in prod, permissive in dev)
const allowed = new Set(ALLOWED_ORIGINS.split(',').map(s => s.trim()).filter(Boolean));
app.use(cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true); // curl / same-origin
    if (NODE_ENV !== 'production') return cb(null, true);
    return allowed.has(origin) ? cb(null, true) : cb(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

// ---------- DB ----------
connectDB(MONGO_URI);

// ---------- API Routes ----------
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));

// Health
app.get('/health', (_req, res) => res.json({ ok: true, env: NODE_ENV }));

// ---------- Static Frontend ----------
const FRONTEND_DIR = path.join(__dirname, '../Frontend');
const GUI_DIR = path.join(FRONTEND_DIR, 'gui');

// Serve everything in /Frontend (no index to keep control)
app.use(express.static(FRONTEND_DIR, { maxAge: STATIC_MAX_AGE, index: false }));

// Root -> Frontend/index.html
app.get('/', (_req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'index.html'));
});

// Pretty routes (no .html in URL)
const pretty = {
  '/login': 'login.html',
  '/register': 'register.html',
  '/cart': 'cart.html',
  '/gui': 'gui/gui.html'
};

Object.entries(pretty).forEach(([route, file]) => {
  app.get(route, (_req, res) => res.sendFile(path.join(FRONTEND_DIR, file)));
});

// Serve /gui assets (when gui.html uses ./css/... ./js/...)
app.use('/gui', express.static(GUI_DIR, { maxAge: STATIC_MAX_AGE }));

// ---------- 404 for unknown API routes ----------
app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found' }));

// ---------- Global Error Handler ----------
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

// ---------- Start ----------
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});