/**
 * ============================================================
 * VOYA CAFÉ - Backend Server
 * Screaming Architecture + Prisma ORM
 * ============================================================
 */

// 🔥 Sentry MUST be initialized BEFORE any other import
const Sentry = require("@sentry/node");
const { nodeProfilingIntegration } = require("@sentry/profiling-node");

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    integrations: [
      nodeProfilingIntegration(),
    ],
    tracesSampleRate: 0.1,
    profilesSampleRate: 0.1,
  });
}

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
const helmet = require("helmet");

// Logger estructurado (Pino)
const logger = require("./src/utils/logger");
const pinoHttp = require("pino-http")({ logger });

// Security & Rate Limiting
const { generalLimiter, authLimiter, searchLimiter, reservationLimiter } = require("./config/security");

// Database initialization
const { initializeDatabase } = require("./src/infrastructure/database");

// Import routes
const apiRoutes = require("./src/presentation/routes");

const app = express();
const PORT = process.env.PORT || 5000;

// ============ GLOBAL ERROR HANDLERS (anti-crash) ============
process.on('unhandledRejection', (reason, promise) => {
  const msg = reason instanceof Error ? reason.message : reason;
  logger.error({ err: reason }, 'UNHANDLED REJECTION');
  if (process.env.SENTRY_DSN) {
    Sentry.captureException(reason instanceof Error ? reason : new Error(String(reason)));
  }
});

process.on('uncaughtException', (err) => {
  logger.error({ err }, 'UNCAUGHT EXCEPTION');
  if (process.env.SENTRY_DSN) {
    Sentry.captureException(err);
  }
});

// ============ SECURITY MIDDLEWARE ============
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "wss:", "ws:"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true,
  },
  frameguard: { action: "deny" },
  xssFilter: true,
  noSniff: true,
  hidePoweredBy: true,
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
}));

app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// Cookie parser (para httpOnly JWT cookies)
app.use(cookieParser());

// Sentry request handler (must be before rate limiting and routes)
if (process.env.SENTRY_DSN) {
  app.use(Sentry.Handlers.requestHandler());
  app.use(Sentry.Handlers.tracingHandler());
}

// Pino HTTP request logging
app.use(pinoHttp);

// Rate limiting global
app.use(generalLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Transformar valores nulos a undefined en el body (Prisma maneja mejor undefined)
app.use((req, res, next) => {
  if (req.body) {
    for (const key in req.body) {
      if (req.body[key] === null) {
        req.body[key] = undefined;
      }
    }
  }
  next();
});

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ============ ROUTES ============
app.use("/api", apiRoutes);

// Health check (público - sin auth)
app.get("/api/health", async (req, res) => {
  try {
    const { prisma } = require('./src/infrastructure/database');
    await prisma.$queryRaw`SELECT 1`;
    res.json({ 
      status: "OK", 
      db: "connected",
      time: new Date(),
      uptime: process.uptime()
    });
  } catch (error) {
    logger.error({ err: error }, 'Health check failed — DB not reachable');
    res.status(503).json({ 
      status: "ERROR", 
      db: "disconnected",
      error: "Database not reachable",
      time: new Date()
    });
  }
});

// ============ EXPRESS ERROR HANDLER ============
app.use((err, req, res, next) => {
  logger.error({ err, path: req.path, method: req.method }, 'Express error');
  
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production' && statusCode === 500
    ? 'Error interno del servidor'
    : err.message;
  
  res.status(statusCode).json({ 
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Sentry error handler (must be after Express error handler)
if (process.env.SENTRY_DSN) {
  app.use(Sentry.Handlers.errorHandler());
}

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// ============ START SERVER ============
async function start() {
  try {
    // Initialize database connection
    await initializeDatabase();

    app.listen(PORT, () => {
      logger.info({ port: PORT, env: process.env.NODE_ENV || 'development' }, '🚀 VOYA Café Backend started');
    });
  } catch (error) {
    logger.fatal({ err: error }, 'Failed to start server');
    process.exit(1);
  }
}

start();

module.exports = app;
