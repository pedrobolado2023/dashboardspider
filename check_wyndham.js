const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  const s = await p.site.findFirst({
    where: { name: { contains: 'Wyndham' } },
    include: { _count: { select: { extractions: true } } }
  });
  
  if (s) {
    console.log(`Site: ${s.name}`);
    console.log(`URL: ${s.url}`);
    console.log(`Template: ${s.urlTemplate}`);
    console.log(`Instructions: ${s.instructions}`);
    console.log(`Config: ${s.config}`);
    console.log(`Extractions count: ${s._count.extractions}`);
  } else {
    console.log("Wyndham not found.");
  }
  
  await p.$disconnect();
}

main();
