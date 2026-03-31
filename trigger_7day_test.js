const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // 1. Reset all sites to IDLE and clear the queue (restarting)
  console.log("Resetting site statuses for the fresh 7-day test...");
  await prisma.site.updateMany({
    data: { status: 'IDLE' }
  });

  const sites = await prisma.site.findMany();
  const startDate = "2026-03-29"; 
  const days = 7; 

  console.log(`Triggering 7-DAY TEST SYNC for ${sites.length} sites (${startDate} onwards)...`);
  
  for (const site of sites) {
    console.log(`- Queuing ${site.name}...`);
    try {
      // Direct call to the internal API route or the action
      // Since I'm in a script, I'll trigger the POST /api/scrape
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
