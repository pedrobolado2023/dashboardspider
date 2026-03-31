const { PrismaClient } = require('@prisma/client');
const { chromium } = require('playwright');
const prisma = new PrismaClient();

async function toNum(v) {
    if (!v) return -1;
    const clean = String(v).replace(/\./g, "").replace(",", ".");
    const n = parseFloat(clean.replace(/[^\d.]/g, ""));
    return isNaN(n) ? -1 : n;
}

async function testWyndham() {
  const siteId = 'cmmzp76p10000uw90izl5cofa'; // Wyndham Olímpia Royal Hotels
  const site = await prisma.site.findUnique({ where: { id: siteId } });
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  const today = new Date();
  const d = today.getDate().toString().padStart(2, '0');
  const m = (today.getMonth() + 1).toString().padStart(2, '0');
  const y = today.getFullYear().toString();
  
  const url = site.urlTemplate.replace(/{checkin}/g, `${d}${m}${y}`).replace(/{checkout}/g, `${(today.getDate()+1).toString().padStart(2,'0')}${m}${y}`) + '&version=4';
  
  console.log(`Testing URL: ${url}`);
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(10000);
  
  const parentSelectors = '.rate_plan, .product-item, .accommodation-container, .room-item';
  const parents = await page.locator(parentSelectors).all();
  console.log(`Found ${parents.length} candidate parents.`);
  
  const results = [];
  for (const parent of parents) {
      const dPrice = await parent.getAttribute('data-price');
      if (dPrice && dPrice !== '0') {
          results.push({ valor_da_diaria: dPrice });
      }
  }
  
  console.log(`Results: ${JSON.stringify(results)}`);
  await browser.close();
}

testWyndham().catch(console.error).finally(() => prisma.$disconnect());
