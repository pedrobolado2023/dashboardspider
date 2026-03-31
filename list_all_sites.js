const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const sites = await prisma.site.findMany({
    select: { id: true, name: true }
  });
  console.log(JSON.stringify(sites, null, 2));
}

main().finally(() => prisma.$disconnect());
