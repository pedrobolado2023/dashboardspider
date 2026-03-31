const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const site = await prisma.site.findFirst({
    include: { extractions: { orderBy: { createdAt: 'desc' }, take: 1 } }
  });
  
  if (site && site.extractions.length > 0) {
    console.log('Site:', site.name);
    console.log('Data:', site.extractions[0].data);
  } else {
    console.log('No extractions found.');
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
