const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Resetting stuck sites (PENDING or RUNNING to IDLE)...');
  const result = await prisma.site.updateMany({
    where: {
      OR: [
        { status: 'PENDING' },
        { status: 'RUNNING' }
      ]
    },
    data: { status: 'IDLE' }
  });
  console.log(`- Updated ${result.count} sites.`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
