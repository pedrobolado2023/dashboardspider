const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  const sites = await p.site.findMany({
    where: { 
      OR: [
        { name: { contains: 'Wyndham' } },
        { url: { contains: 'Wyndham' } }
      ]
    }
  });
  
  console.log('--- Wyndham sites in DB ---');
  sites.forEach(s => {
    console.log(`- ID: ${s.id} | Name: ${s.name} | URL: ${s.url}`);
  });
  
  if (sites.length === 0) {
    console.log('No Wyndham found. Searching for Q codes related to Olímpia...');
    const olimpia = await p.site.findMany({
      where: { url: { contains: '8598' } }
    });
    olimpia.forEach(o => console.log(`- Olímpia 8598: ${o.name} | URL: ${o.url}`));
  }
  
  await p.$disconnect();
}

main();
