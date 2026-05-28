const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedTables() {
  const tables = [
    { name: 'Mesa 1', capacity: 2, status: 'free' },
    { name: 'Mesa 2', capacity: 2, status: 'free' },
    { name: 'Mesa 3', capacity: 4, status: 'free' },
    { name: 'Mesa 4', capacity: 4, status: 'free' },
    { name: 'Mesa 5', capacity: 6, status: 'free' },
    { name: 'Mesa 6', capacity: 6, status: 'free' },
    { name: 'Mesa 7', capacity: 8, status: 'free' },
    { name: 'Mesa 8', capacity: 10, status: 'free' }
  ];

  for (const t of tables) {
    await prisma.table.upsert({
      where: { name: t.name },
      update: t,
      create: t
    });
    console.log(`✓ ${t.name} (${t.capacity} personas)`);
  }
  
  console.log('\n✅ Mesas inicializadas correctamente');
}

seedTables()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());