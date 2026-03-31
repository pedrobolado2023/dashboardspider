const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const site = await prisma.site.findFirst({ where: { name: { contains: 'Enjoy' } } });
  const exs = await prisma.extraction.findMany({
    where: { siteId: site.id },
    take: 5,
    orderBy: { forDate: 'asc' }
  });
  console.log(exs.map(e => `forDate: ${e.forDate} | data length: ${e.data.length}`).join('\n'));
}

main().finally(() => prisma.$disconnect());
