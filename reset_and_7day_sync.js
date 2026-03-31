const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const http = require('http');

async function triggerScrape(siteId, name) {
  return new Promise((resolve) => {
    const body = JSON.stringify({ siteId, days: 7 }); // changed to 7 days
    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/scrape',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body)
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        console.log(`[${name}] Triggered (7 days): ${data}`);
        resolve();
      });
    });

    req.on('error', (e) => {
      console.error(`[${name}] Error triggering: ${e.message}`);
      resolve();
    });

    req.write(body);
    req.end();
  });
}

async function main() {
  console.log('--- RESETTING CURRENT JOBS ---');
  const resetResult = await prisma.site.updateMany({
    where: {
      status: { in: ['RUNNING', 'PENDING'] }
    },
    data: { status: 'IDLE' }
  });
  console.log(`Reset ${resetResult.count} sites to IDLE.`);

  const sites = await prisma.site.findMany();
  
  console.log('--- TRIGGERING 7-DAY SCRAPE FOR ALL ---');
  for (const s of sites) {
    console.log(`Triggering 7-day scrape for ${s.name}...`);
    await triggerScrape(s.id, s.name);
    
    // Brief delay to avoid overloading
    await new Promise(r => setTimeout(r, 1500));
  }
  
  console.log('--- ALL JOBS (7 DAYS) QUEUED ---');
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
