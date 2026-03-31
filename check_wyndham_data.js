const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const wyndhamSites = await prisma.site.findMany({
    where: { name: { contains: 'Wyndham' } }
  });
  
  for (const site of wyndhamSites) {
    console.log(`\nSITE: ${site.name} (ID: ${site.id})`);
    const extractions = await prisma.extraction.findMany({
      where: { siteId: site.id },
      orderBy: { createdAt: 'desc' },
      take: 5
    });
    console.log(`Recent Extractions Count: ${extractions.length}`);
    extractions.forEach(ex => {
      console.log(`- Date: ${ex.forDate}, Created: ${ex.createdAt}`);
      console.log(`  Data: ${ex.data.slice(0, 200)}...`);
    });
  }
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
