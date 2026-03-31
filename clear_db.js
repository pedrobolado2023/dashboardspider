const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function clear() {
  await prisma.extraction.deleteMany();
  await prisma.site.updateMany({ data: { status: 'IDLE' } });
  console.log('Extractions cleared, statuses reset to IDLE.');
}

clear().finally(() => prisma.$disconnect());
