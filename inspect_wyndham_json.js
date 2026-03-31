const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const siteId = 'cmmzp76p10000uw90izl5cofa'; 
  const extractions = await prisma.extraction.findMany({
    where: { siteId },
    orderBy: { createdAt: 'desc' },
    take: 3
  });
  
  extractions.forEach(ex => {
    console.log(`\nDate: ${ex.forDate}`);
    console.log(`Content: ${ex.data}`);
  });
}

main().finally(() => prisma.$disconnect());
