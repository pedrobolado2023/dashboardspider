const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const site = await prisma.site.findFirst({
    where: { name: { contains: 'Olimpia Park' } }
  });
  
  if (!site) {
    console.log('Site not found');
    return;
  }
  
  console.log('--- SITE DETAILS ---');
  console.log(JSON.stringify(site, null, 2));
  
  const logs = await prisma.log.findMany({
    where: { siteId: site.id },
    orderBy: { createdAt: 'desc' },
    take: 10
  });
  
  console.log('\n--- RECENT LOGS ---');
  logs.forEach(l => {
    console.log(`[${l.createdAt.toISOString()}] ${l.type}: ${l.message}`);
  });
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
