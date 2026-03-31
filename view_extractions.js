const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const extractions = await prisma.extraction.findMany({
    include: { site: true },
    orderBy: { createdAt: 'desc' },
    take: 10
  });
  extractions.forEach(e => {
    console.log(`Site: ${e.site.name} | ForDate: ${e.forDate} | Results: ${JSON.parse(e.data).length}`);
  });
}
main().catch(console.error).finally(() => prisma.$disconnect());
