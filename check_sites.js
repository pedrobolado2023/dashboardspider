const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const sites = await prisma.site.findMany();
  sites.forEach(s => console.log(`Name: ${s.name} | URL: ${s.url}`));
}
main().catch(console.error).finally(() => prisma.$disconnect());
