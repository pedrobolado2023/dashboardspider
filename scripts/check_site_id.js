const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const site = await prisma.site.findUnique({
    where: { id: "cmmzp76p10000uw90izl5cofa" }
  });
  console.log(JSON.stringify(site, null, 2));
}

main().catch(console.error).finally(() => prisma.$disconnect());
