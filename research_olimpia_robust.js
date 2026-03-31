const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function run() {
  const s = await prisma.site.findFirst({
    where: { name: { contains: 'Olimpia Park' } }
  });
  if (!s) {
    fs.appendFileSync('debug_out.txt', 'Site NOT FOUND\n');
    return;
  }
  let out = `SITE_ID: ${s.id}\n`;
  out += `NAME: ${s.name}\n`;
  out += `URL: ${s.url}\n`;
  out += `STATUS: ${s.status}\n`;
  
  const logs = await prisma.log.findMany({
    where: { siteId: s.id },
    orderBy: { createdAt: 'desc' },
    take: 20
  });
  out += '\n--- LOGS ---\n';
  logs.forEach(l => out += `[${l.createdAt.toISOString()}] ${l.type}: ${l.message}\n`);
  
  const extractions = await prisma.extraction.findMany({
    where: { siteId: s.id },
    orderBy: { createdAt: 'desc' },
    take: 5
  });
  out += '\n--- EXTRACTIONS ---\n';
  extractions.forEach(e => out += `[${e.createdAt.toISOString()}] Data length: ${e.data.length}\n`);

  fs.writeFileSync('debug_olimpia_results.txt', out);
  console.log('Results written to debug_olimpia_results.txt');
}

run().catch(console.error).finally(() => prisma.$disconnect());
