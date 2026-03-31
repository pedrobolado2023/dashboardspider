const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const e = await prisma.extraction.findFirst({
    where: { site: { name: { contains: 'Enjoy' } } },
    orderBy: { createdAt: 'desc' }
  });
  console.log(e.data);
}

main().finally(() => prisma.$disconnect());
