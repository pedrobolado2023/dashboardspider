const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const s = await prisma.site.findFirst({
    where: { name: { contains: 'Olimpia Park' } }
  });
  if (!s) {
    console.log('Site NOT FOUND');
    return;
  }
  console.log('SITE_ID:', s.id);
  console.log('NAME:', s.name);
  console.log('URL:', s.url);
  console.log('STATUS:', s.status);
  
  const logs = await prisma.log.findMany({
    where: { siteId: s.id },
    orderBy: { createdAt: 'desc' },
    take: 10
  });
  console.log('\n--- LOGS ---');
  logs.forEach(l => console.log(`[${l.createdAt.toISOString()}] ${l.type}: ${l.message}`));
}

run().catch(console.error).finally(() => prisma.$disconnect());
