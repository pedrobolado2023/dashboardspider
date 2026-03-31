const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const olimpia = await prisma.site.findFirst({ where: { name: { contains: 'Olimpia Park' } } });
  const raizes = await prisma.site.findFirst({ where: { name: { contains: 'Raízes' } } });
  
  console.log('--- OLIMPIA PARK ---');
  console.log('ID:', olimpia?.id);
  console.log('CONFIG:', olimpia?.config);
  console.log('URL:', olimpia?.url);
  
  console.log('\n--- RAÍZES (Reference) ---');
  console.log('ID:', raizes?.id);
  console.log('CONFIG:', raizes?.config);
  console.log('URL:', raizes?.url);
}

run().catch(console.error).finally(() => prisma.$disconnect());
