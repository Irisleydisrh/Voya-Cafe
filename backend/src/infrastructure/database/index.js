/**
 * ============================================================
 * Database Connection - Prisma Client with PostgreSQL Adapter
 * SINGLE INSTANCE - Todos los queries pasan por este archivo
 * ============================================================
 */

require("dotenv").config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10, // Límite de conexiones en el pool
  idleTimeoutMillis: 30000, // Timeout de conexión idle
  connectionTimeoutMillis: 10000, // Timeout de conexión
});

const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function initializeDatabase() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    if (process.env.NODE_ENV === 'development') {
      console.error('   DATABASE_URL:', process.env.DATABASE_URL?.replace(/:[^:@]+@/, ':****@'));
    }
    process.exit(1);
  }
}

// Graceful shutdown - SIGNALS en vez de beforeExit
async function shutdownGracefully(signal) {
  console.log(`\n🛑 ${signal} received - shutting down gracefully...`);
  try {
    await prisma.$disconnect();
    await pool.end();
    console.log('✅ Prisma disconnected, pool closed');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error during shutdown:', err.message);
    process.exit(1);
  }
}

process.on('SIGINT', () => shutdownGracefully('SIGINT'));
process.on('SIGTERM', () => shutdownGracefully('SIGTERM'));

module.exports = { prisma, initializeDatabase };
