const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const http = require('http');

async function triggerScrape(siteId, name) {
  return new Promise((resolve) => {
    const body = JSON.stringify({ siteId, days: 30 });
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
        console.log(`[${name}] Triggered: ${data}`);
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
  const sites = await prisma.site.findMany();
  
  console.log('--- UPDATING AND TRIGGERING 2-ADULT SCRAPE ---');
  for (const s of sites) {
    let updatedUrl = s.url;
    let needsUpdate = false;

    // Check if ad=2 is present. If not, replace or add.
    if (!updatedUrl.includes('ad=2')) {
        needsUpdate = true;
        if (updatedUrl.includes('ad=')) {
            updatedUrl = updatedUrl.replace(/ad=\d+/, 'ad=2');
        } else {
            updatedUrl += (updatedUrl.includes('?') ? '&' : '?') + 'ad=2';
        }
    }
    
    // Also ensure lang=pt-BR and currencyId=16 since they usually go together
    if (!updatedUrl.includes('lang=pt-BR')) {
        needsUpdate = true;
        updatedUrl += '&lang=pt-BR';
    }
    if (!updatedUrl.includes('currencyId=16')) {
        needsUpdate = true;
        updatedUrl += '&currencyId=16';
    }

    if (needsUpdate) {
        console.log(`Updating ${s.name} URL...`);
        await prisma.site.update({
            where: { id: s.id },
            data: { url: updatedUrl }
        });
        console.log(`  -> New URL: ${updatedUrl}`);
    } else {
        console.log(`${s.name} already configured for 2 adults.`);
    }

    // Trigger scrape
    console.log(`Triggering 30-day scrape for ${s.name}...`);
    await triggerScrape(s.id, s.name);
    
    // Brief delay to avoid overloading
    await new Promise(r => setTimeout(r, 1000));
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
