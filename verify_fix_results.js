const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const s = await prisma.site.findFirst({ where: { name: { contains: 'Olimpia Park' } } });
  if (!s) {
    console.log('Site not found');
    return;
  }
  
  console.log('--- ENJOY OLIMPIA PARK LATEST STATUS ---');
  const logs = await prisma.log.findMany({
    where: { siteId: s.id },
    orderBy: { createdAt: 'desc' },
    take: 5
  });
  
  logs.forEach(l => console.log(`[${l.createdAt.toISOString()}] ${l.type}: ${l.message}`));
  
  const ext = await prisma.extraction.findFirst({
    where: { siteId: s.id },
    orderBy: { createdAt: 'desc' }
  });
  
  if (ext) {
    console.log(`\nLATEST EXTRACTION: ${ext.createdAt.toISOString()}`);
    const data = JSON.parse(ext.data);
    console.log(`RECORDS OBTAINED: ${data.length}`);
    if (data.length > 0) {
        console.log('EXAMPLE RECORD:', JSON.stringify(data[0], null, 2));
    }
  }
}

run().catch(console.error).finally(() => prisma.$disconnect());
