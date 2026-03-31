const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const sites = await prisma.site.findMany();
  const startDate = "2026-03-28"; 
  const days = 4; // 28, 29, 30, 31

  console.log(`Triggering PRIORITY SYNC for ${sites.length} sites (March 28-31)...`);
  
  for (const site of sites) {
    console.log(`- Queuing ${site.name}...`);
    try {
      const res = await fetch(`http://localhost:3000/api/scrape`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          siteId: site.id, 
          days: days,
          startDate: startDate
        })
      });
      console.log(`  Status: ${res.status}`);
    } catch (err) {
      console.error(`  Failed: ${err.message}`);
    }
  }
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
