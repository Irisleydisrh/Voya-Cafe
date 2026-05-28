// Verificar usuario admin
require("dotenv").config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });
  
  try {
    console.log('🔍 Buscando usuario admin...');
    
    const users = await prisma.$queryRaw`SELECT id, name, email, password_hash, active FROM admin_users`;
    console.log('Usuarios en BD:', JSON.stringify(users, null, 2));
    
    if (users.length > 0) {
      const user = users[0];
      console.log('\n📝 Verificando password...');
      
      // Probar con el password correcto
      const isValid = await bcrypt.compare('VoyaAdmin2024!', user.password_hash);
      console.log('Password "VoyaAdmin2024!" válido:', isValid);
      
      if (!isValid) {
        console.log('🔄 Actualizando password...');
        const newHash = await bcrypt.hash('VoyaAdmin2024!', 10);
        await prisma.$executeRaw`UPDATE admin_users SET password_hash = ${newHash} WHERE id = ${user.id}`;
        console.log('✅ Password actualizado');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main();