const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const site = await prisma.site.findFirst({
    where: { name: { contains: 'Nacional' } }
  });
  console.log(JSON.stringify(site, null, 2));

  const extractions = await prisma.extraction.findMany({
    where: { siteId: site.id },
    orderBy: { createdAt: 'desc' },
    take: 5
  });
  console.log(JSON.stringify(extractions, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
