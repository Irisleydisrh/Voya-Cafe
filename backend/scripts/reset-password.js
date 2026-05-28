/**
 * ============================================================
 * Reset Admin Password
 * Usage: node scripts/reset-password.js [newPassword]
 * Si no se pasa contraseña, genera una aleatoria
 * ============================================================
 */

require("dotenv").config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

function generatePassword(length = 12) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  return password;
}

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const newPassword = process.argv[2] || generatePassword();
    const hash = await bcrypt.hash(newPassword, 10);

    const result = await prisma.$executeRaw`
      UPDATE admin_users SET password_hash = ${hash} WHERE email = 'admin@voyacafe.com'
    `;

    if (result === 0) {
      console.log('\n❌ No se encontró el usuario admin@voyacafe.com');
      process.exit(1);
    }

    console.log('\n✅ Contraseña actualizada correctamente');
    console.log('');
    console.log('📧 Email: admin@voyacafe.com');
    console.log('🔑 Nueva contraseña:', newPassword);
    console.log('');
    console.log('⚠️  Guardá esta contraseña en un lugar seguro.');
    console.log('   Compartila solo con personas de confianza.');

  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main();