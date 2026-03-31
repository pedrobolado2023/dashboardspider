const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function run() {
  const olimpia = await prisma.site.findFirst({ where: { name: { contains: 'Olimpia Park' } } });
  const raizes = await prisma.site.findFirst({ where: { name: { contains: 'Raízes' } } });
  
  let out = '--- OLIMPIA PARK ---\n';
  out += `ID: ${olimpia?.id}\n`;
  out += `CONFIG: ${olimpia?.config}\n`;
  out += `URL: ${olimpia?.url}\n`;
  
  out += '\n--- RAÍZES (Reference) ---\n';
  out += `ID: ${raizes?.id}\n`;
  out += `CONFIG: ${raizes?.config}\n`;
  out += `URL: ${raizes?.url}\n`;

  fs.writeFileSync('configs_comparison.txt', out);
  console.log('Results written to configs_comparison.txt');
}

run().catch(console.error).finally(() => prisma.$disconnect());
