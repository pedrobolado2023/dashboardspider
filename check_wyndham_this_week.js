const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const start = new Date('2026-03-26T00:00:00Z');
  const end = new Date('2026-03-30T23:59:59Z');
  
  const siteId = 'cmmzp76p10000uw90izl5cofa'; // Wyndham Olímpia Royal Hotels
  const siteId2 = 'cmmzt3on30006uw90r67g3b91'; // (Proper) if exists, let's find it.
  
  const sites = await prisma.site.findMany({ where: { name: { contains: 'Wyndham' } } });
  
  for (const s of sites) {
    console.log(`\nSITE: ${s.name} (${s.id})`);
    const extractions = await prisma.extraction.findMany({
      where: { 
        siteId: s.id,
        forDate: { gte: start, lte: end }
      }
    });
    console.log(`Found ${extractions.length} extractions for these dates.`);
    extractions.forEach(ex => {
      console.log(`- Date: ${ex.forDate.toISOString()} | Data: ${ex.data.slice(0, 100)}`);
    });
  }
}

main().finally(() => prisma.$disconnect());
