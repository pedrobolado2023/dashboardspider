const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Sites and Extractions Check ---');
  const sites = await prisma.site.findMany({
    include: { extractions: true }
  });
  console.log('Sites:', JSON.stringify(sites, null, 2));
}

main()
  .catch(e => {
    console.error('Check Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
