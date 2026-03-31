const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  const sites = await p.site.findMany({
    where: {
      OR: [
        { name: { contains: 'Nacional' } },
        { url: { contains: 'Nacional' } }
      ]
    }
  });
  
  if (sites.length === 0) {
    console.log("Nenhum site encontrado com 'Nacional' no nome ou URL.");
    const all = await p.site.findMany();
    console.log("Sites disponíveis no banco:");
    all.forEach(s => console.log(`- ${s.name} (ID: ${s.id})`));
  } else {
    sites.forEach(s => {
      console.log(`ID: ${s.id} | Name: ${s.name} | URL: ${s.url}`);
    });
  }
  
  await p.$disconnect();
}

main();
