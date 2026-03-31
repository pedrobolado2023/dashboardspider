const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const sites = await prisma.site.findMany({
    include: { _count: { select: { extractions: true } } }
  });
  console.log(sites.map(s => `${s.name} | extractions: ${s._count.extractions} | status: ${s.status}`).join('\n'));
}

main().finally(() => prisma.$disconnect());
