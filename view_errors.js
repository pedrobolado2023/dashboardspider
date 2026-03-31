const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const errorLogs = await prisma.log.findMany({
    where: { type: 'ERROR' },
    orderBy: { createdAt: 'desc' },
    take: 5
  });
  console.log('Errors:', JSON.stringify(errorLogs, null, 2));
}
main().catch(console.error).finally(() => prisma.$disconnect());
