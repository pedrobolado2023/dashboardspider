const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const latest = await prisma.extraction.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    include: { site: true }
  });
  console.log(latest.map(e => `${e.createdAt} | ${e.site.name} | forDate: ${e.forDate}`).join('\n'));
}

main().finally(() => prisma.$disconnect());
