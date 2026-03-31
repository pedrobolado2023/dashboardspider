const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const e = await prisma.extraction.findFirst({
    where: { siteId: 'cmmzp76p10000uw90izl5cofa' },
    orderBy: { createdAt: 'desc' }
  });
  
  if (e) {
    console.log(`Date: ${e.forDate.toISOString()}`);
    console.log(`Data: ${e.data}`);
  } else {
    console.log("No extractions found for Wyndham.");
  }
  
  await prisma.$disconnect();
}

main();
