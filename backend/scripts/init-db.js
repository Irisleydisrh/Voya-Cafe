/**
 * ============================================================
 * Database Init - Crea las tablas y datos iniciales
 * Usa Prisma para sincronizar el esquema automáticamente
 * 
 * SEGURIDAD:
 * - La password del admin se lee de ADMIN_PASSWORD o se genera aleatoria
 * - NUNCA hardcodear credenciales en este archivo
 * ============================================================
 */

require("dotenv").config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const crypto = require('crypto');

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });
  
  try {
    // Verificar si ya hay datos
    const categoryCount = await prisma.$queryRaw`SELECT COUNT(*) as count FROM categories`;
    if (parseInt(categoryCount[0].count) > 0) {
      console.log('✅ La base de datos ya tiene datos inicializados');
      await prisma.$disconnect();
      return;
    }
    
    console.log('📦 Insertando datos iniciales...');
    
    // Insertar categorías
    await prisma.$executeRawUnsafe(`
      INSERT INTO categories (name, slug, icon, description, sort_order) VALUES
        ('Desayunos', 'desayunos', '🌅', 'Empieza el día con energía', 1),
        ('Almuerzos', 'almuerzos', '🍽️', 'Platos principales del mediodía', 2),
        ('Cenas', 'cenas', '🌙', 'Cenas especiales para cada noche', 3),
        ('Bebidas', 'bebidas', '🥤', 'Refrescantes y deliciosas', 4),
        ('Postres', 'postres', '🍰', 'El toque dulce perfecto', 5),
        ('Especiales', 'especiales', '⭐', 'Nuestras creaciones estrella del chef', 6)
    `);
    
    // Insertar settings
    await prisma.$executeRawUnsafe(`
      INSERT INTO settings (key, value) VALUES
        ('restaurant_name', 'VOYA Café'),
        ('restaurant_phone', '+53 5XXXXXXXX'),
        ('restaurant_email', 'hola@voyacafe.com'),
        ('restaurant_address', 'Calle Principal 123, Ciudad'),
        ('hours_weekdays', '8:00 AM - 10:00 PM'),
        ('hours_weekend', '9:00 AM - 11:00 PM'),
        ('about_text', 'VOYA Café es un espacio pensado para los amantes de la buena comida y los momentos especiales.')
    `);
    
    // 🔒 Admin credentials - leer de env o generar aleatoria
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@voyacafe.com';
    const adminPassword = process.env.ADMIN_PASSWORD || crypto.randomBytes(16).toString('hex');
    
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await prisma.$executeRawUnsafe(`
      INSERT INTO admin_users (name, email, password_hash, role) VALUES
        ('Admin VOYA', $1, $2, 'superadmin')
    `, [adminEmail, passwordHash]);
    
    console.log('✅ Datos iniciales insertados correctamente');
    console.log('');
    console.log('🔑 Credenciales del Admin:');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Password: ${adminPassword}`);
    console.log('');
    console.log('⚠️  CAMBIA LA CONTRASEÑA DESPUÉS DEL PRIMER INICIO DE SESIÓN');
    console.log('');
    console.log('🎉 Base de datos lista para usar');
    
  } catch (error) {
    console.error('❌ Error al inicializar la base de datos:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main();
