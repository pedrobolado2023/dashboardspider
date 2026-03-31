const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const e = await prisma.extraction.findFirst({
    where: { siteId: 'cmmya8nus0001uwk8qh4' },
    orderBy: { createdAt: 'desc' }
  });
  console.log(JSON.stringify(e, null, 2));
}

main().finally(() => prisma.$disconnect());
