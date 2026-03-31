const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const sites = await prisma.site.findMany({
    select: { name: true, status: true }
  });
  console.log(JSON.stringify(sites, null, 2));
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());
