const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const result = await prisma.site.updateMany({
    where: {
      status: { in: ['RUNNING', 'PENDING'] }
    },
    data: { status: 'IDLE' }
  });
  console.log(`Reset ${result.count} sites to IDLE.`);
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
