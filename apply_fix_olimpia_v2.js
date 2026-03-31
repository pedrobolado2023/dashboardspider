const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const olimpia = await prisma.site.findFirst({
    where: { name: { contains: 'Olimpia Park' } }
  });
  
  if (!olimpia) {
    console.error('Site NOT FOUND');
    return;
  }
  
  // Update to the resilient config with .price-after
  const fixedConfig = {
    parentSelector: ".rate_plan",
    fields: {
      room_name: ".room_name",
      tariff_name: ".rate_name",
      total_price: ".price-after" // This was the issue!
    },
    paginationSelector: null
  };
  
  await prisma.site.update({
    where: { id: olimpia.id },
    data: { 
      config: JSON.stringify(fixedConfig),
      status: 'IDLE'
    }
  });
  
  console.log(`Updated ${olimpia.name} with fixed config (.price-after).`);
}

run().catch(console.error).finally(() => prisma.$disconnect());
