const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// We'll import the business logic if possible, or just call the API
async function main() {
  const sites = await prisma.site.findMany();
  for (const site of sites) {
    if (site.status !== 'RUNNING') {
       console.log(`Triggering ${site.name} (30 days)...`);
       try {
         const res = await fetch(`http://localhost:3000/api/scrape`, {
           method: 'POST',
           headers: { 'Content-Type': 'application/json' },
           body: JSON.stringify({ siteId: site.id, days: 30 })
         });
         console.log(`- Response: ${res.status}`);
       } catch (err) {
         console.error(`- Failed: ${err.message}`);
       }
    }
  }
}

main().finally(() => prisma.$disconnect());
