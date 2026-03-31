const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const latest = await prisma.extraction.findFirst({
    where: {
        forDate: {
            gte: new Date('2026-04-01')
        }
    },
    orderBy: { createdAt: 'desc' }
  });
  console.log('Site ID: ' + latest.siteId);
  console.log('Data: ' + latest.data);
}

main().catch(console.error).finally(() => prisma.$disconnect());
