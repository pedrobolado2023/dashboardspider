const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const r = await prisma.extraction.deleteMany({
    where: { siteId: 'cmmzp76p10000uw90izl5cofa' }
  });
  console.log('Deleted wrong extractions:', r.count);
  await prisma.$disconnect();
}

main();
