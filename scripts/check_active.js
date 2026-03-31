const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const sites = await prisma.site.findMany({
    where: { status: 'RUNNING' || 'PENDING' }
  });
  console.log('Sites currently active:');
  sites.forEach(s => console.log(`- ${s.name} (${s.id})`));
}

main().catch(console.error).finally(() => prisma.$disconnect());
