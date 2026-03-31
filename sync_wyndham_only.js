const fs = require('fs');
const path = require('path');
if (fs.existsSync('.env')) {
  fs.readFileSync('.env', 'utf8').split('\n').forEach(line => {
    const [k, v] = line.split('=');
    if (k && v) process.env[k.trim()] = v.trim().replace(/^"|"$/g, '');
  });
}
const logFile = path.join(__dirname, 'wyndham_sync.log');
function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  console.log(msg);
  fs.appendFileSync(logFile, line);
}

const { PrismaClient } = require('@prisma/client');
const { chromium } = require('playwright');

const prisma = new PrismaClient();

function toNum(v) {
  if (!v) return -1;
  const clean = String(v).replace(/\./g, "").replace(",", ".");
  const n = parseFloat(clean.replace(/[^\d.]/g, ""));
  return isNaN(n) ? -1 : n;
}

async function scrapeDate(site, targetDate, context) {
  const page = await context.newPage();
  
  const d = targetDate.getDate().toString().padStart(2, '0');
  const m = (targetDate.getMonth() + 1).toString().padStart(2, '0');
  const y = targetDate.getFullYear().toString();
  const nextD = new Date(targetDate);
  nextD.setDate(nextD.getDate() + 1);
  const nd = nextD.getDate().toString().padStart(2, '0');
  const nm = (nextD.getMonth() + 1).toString().padStart(2, '0');
  const ny = nextD.getFullYear().toString();

  let url = site.urlTemplate || site.url;
  // Ensure version=4 is present for stability
  if (!url.includes('version=4')) url += '&version=4';
  
  url = url.replace(/{checkin}/g, `${d}${m}${y}`).replace(/{checkout}/g, `${nd}${nm}${ny}`);
  
  // Ensure we are searching for 2 adults as requested
  if (!url.includes('ad=2')) {
      url = url.replace(/ad=\d/g, 'ad=2');
      if (!url.includes('ad=2')) url += '&ad=2';
  }

  log(`[${site.name}] Syncing date ${d}/${m}/${y}...`);
  try {
    // 'load' is more stable for OmniBees than 'networkidle'
    await page.goto(url, { waitUntil: 'load', timeout: 90000 }).catch(() => log(`- Warning: Page load timeout for ${d}/${m}`));
    
    // Wait for the main container
    try {
        await page.waitForSelector('.rate_plan, .product-item, .accommodation-container, .room-item', { timeout: 25000 });
    } catch(e) {}

    // Fixed wait for hydration
    await page.waitForTimeout(5000);
    
    let config = JSON.parse(site.config);
    const results = [];
    
    // Select the parent containers
    const parents = await page.locator('.rate_plan, .product-item, .accommodation-container, .room-item').all();
    for (const parent of parents) {
        try {
            const dPrice = await parent.getAttribute('data-price');
            const dRoom = await parent.getAttribute('data-room-name');
            const dRate = await parent.getAttribute('data-rate-name') || "";
            
            // 1. Check for Minimum Stay Restriction (LOS)
            // Restricted rates in OmniBees v4 have a specific class on the booking button
            const isRestricted = await parent.locator('button.room-btn-los-restricted').count() > 0;
            const containerText = await parent.innerText().catch(() => "");
            const hasMinStayText = containerText.includes("Mínimo") || containerText.includes("Noites!");

            // 2. Capture Discount Incentive (e.g. 20%)
            const incentive = await parent.locator('.incentive_value').first().innerText().catch(() => null);

            // 3. Identify Target Rate Name for Priority
            const rateNameText = dRate.toLowerCase();
            const isBaseRate = rateNameText.includes("tarifa base") && rateNameText.includes("café da manhã");

            if (dPrice && dPrice !== '0') {
                results.push({ 
                  valor_da_diaria: dPrice, 
                  nome_do_quarto: `${dRoom || 'Quarto'} (${dRate || 'Tarifa'})`,
                  isBaseRate,
                  restricted: isRestricted || hasMinStayText,
                  incentive: incentive ? incentive.trim() : null
                });
            }
        } catch(e) {}
    }

    // 2. Pick the absolute cheapest from all results (even if restricted/promo)
    // as requested by the user to show the 'lowest' price but with a badge.
    const finalResults = results;

    if (finalResults.length > 0) {
        await prisma.extraction.create({
            data: { siteId: site.id, data: JSON.stringify(finalResults), forDate: targetDate }
        });
        const prices = finalResults.map(r=>toNum(r.valor_da_diaria)).filter(n=>n>0);
        const min = prices.length > 0 ? Math.min(...prices) : 0;
        log(`- Success: ${finalResults.length} items. Min: R$ ${min}`);
    } else {
        // Explicitly mark as Sold Out for the UI (the Red X requirement)
        await prisma.extraction.create({
            data: { 
                siteId: site.id, 
                data: JSON.stringify([{ status: "sold_out" }]), 
                forDate: targetDate 
            }
        });
        log(`- No results for ${d}/${m}/${y}. (Marked as Sold Out)`);
    }
  } catch(e) {
    log(`- Error sync ${d}/${m}/${y}: ${e.message}`);
  } finally {
    await page.close();
  }
}

async function main() {
  const sites = await prisma.site.findMany({
    where: { name: { contains: 'Wyndham' } }
  });
  
  if (sites.length === 0) {
    log("No Wyndham records found.");
    return;
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ 
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36" 
  });

  for (const site of sites) {
    log(`\n=== SYNCING WYNDHAM: ${site.name} ===`);
    
    await prisma.site.update({ where: { id: site.id }, data: { status: 'RUNNING' } });

    const today = new Date();
    today.setHours(0,0,0,0);
    const daysToSync = 30;
    const batchSize = 2; // Reduced to 2 for more individual stability
    
    for (let i = 0; i < daysToSync; i += batchSize) {
      const promises = [];
      for (let j = 0; j < batchSize && (i + j) < daysToSync; j++) {
        const date = new Date(today);
        date.setDate(today.getDate() + (i + j));
        promises.push(scrapeDate(site, date, context));
      }
      await Promise.all(promises);
      await new Promise(r => setTimeout(r, 2000));
    }

    await prisma.site.update({ 
      where: { id: site.id }, 
      data: { status: 'COMPLETED', lastRun: new Date() } 
    });
    log(`=== COMPLETED ${site.name} ===`);
  }

  await browser.close();
}

main().finally(() => prisma.$disconnect());
