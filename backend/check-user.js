// Verificar usuario en BD
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL || "postgresql://postgres:admin123@localhost:5432/voya_cafe_db?schema=public" });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });
  
  try {
    // Verificar usuario
    const users = await prisma.$queryRaw`SELECT id, name, email, password_hash, active FROM admin_users`;
    console.log('=== USUARIOS EN BD ===');
    console.log(users);
    
    if (users.length > 0) {
      const user = users[0];
      console.log('\n=== VERIFICAR PASSWORD ===');
      const bcrypt = require('bcrypt');
      const testPass = 'VoyaAdmin2024!';
      const isValid = await bcrypt.compare(testPass, user.password_hash);
      console.log('Password "VoyaAdmin2024!" es válida:', isValid);
      
      // Si no es válida, crear nuevo hash
      if (!isValid) {
        console.log('\n🔄 Actualizando password...');
        const newHash = await bcrypt.hash('VoyaAdmin2024!', 10);
        await prisma.$executeRaw`UPDATE admin_users SET password_hash = ${newHash} WHERE id = ${user.id}`;
        console.log('✅ Password actualizado');
        
        // Verificar de nuevo
        const updatedUser = await prisma.$queryRaw`SELECT id, name, email, password_hash FROM admin_users WHERE id = ${user.id}`;
        const isNowValid = await bcrypt.compare('VoyaAdmin2024!', updatedUser[0].password_hash);
        console.log('Password ahora es válida:', isNowValid);
      }
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main();