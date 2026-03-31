const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const count_april = await prisma.extraction.count({
    where: {
      forDate: {
        gte: new Date('2026-04-01'),
        lt: new Date('2026-05-01')
      }
    }
  });
  console.log(`Extractions in April: ${count_april}`);

  const latest = await prisma.extraction.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10
  });
  console.log('Latest 10 extractions:');
  latest.forEach(ex => {
    console.log(`- ID: ${ex.id}, siteId: ${ex.siteId}, forDate: ${ex.forDate}, createdAt: ${ex.createdAt}`);
  });
}

main().catch(console.error).finally(() => prisma.$disconnect());
