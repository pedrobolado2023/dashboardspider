const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function run() {
  const olimpia = await prisma.site.findFirst({ where: { name: { contains: 'Olimpia Park' } } });
  const raizes = await prisma.site.findFirst({ where: { name: { contains: 'Raízes' } } });
  const solar = await prisma.site.findFirst({ where: { name: { contains: 'Solar' } } });
  
  let out = '--- OLIMPIA PARK ---\n';
  out += `NAME: ${olimpia?.name}\n`;
  out += `CONFIG: ${olimpia?.config}\n`;
  
  out += '\n--- RAÍZES (Working) ---\n';
  out += `NAME: ${raizes?.name}\n`;
  out += `CONFIG: ${raizes?.config}\n`;

  out += '\n--- SOLAR DAS ÁGUAS ---\n';
  out += `NAME: ${solar?.name}\n`;
  out += `CONFIG: ${solar?.config}\n`;

  fs.writeFileSync('configs_comparison_v2.txt', out);
  console.log('Configs written to configs_comparison_v2.txt');
}

run().catch(console.error).finally(() => prisma.$disconnect());
