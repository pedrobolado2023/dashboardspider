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
  
  // Update to the working .rate_plan structure
  const workingConfig = {
    parentSelector: ".rate_plan",
    fields: {
      tariff_name: ".rate_name",
      total_price: ".price-total-bold"
    },
    paginationSelector: null
  };
  
  await prisma.site.update({
    where: { id: olimpia.id },
    data: { 
      config: JSON.stringify(workingConfig),
      status: 'IDLE' // Reset status
    }
  });
  
  console.log(`Updated ${olimpia.name} with working config.`);
}

run().catch(console.error).finally(() => prisma.$disconnect());
