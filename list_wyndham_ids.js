const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const sites = await prisma.site.findMany({
    where: { name: { contains: 'Wyndham' } },
    select: { id: true, name: true, lastRun: true }
  });
  console.log(JSON.stringify(sites, null, 2));
}

main().finally(() => prisma.$disconnect());
