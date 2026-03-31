const { chromium } = require('playwright');
const fs = require('fs');

async function testWyndham() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" });
  const page = await context.newPage();
  
  const url = "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4169&hotel_folder=&q=14298&CheckIn=25032026&CheckOut=26032026&version=4";
  console.log("Navigating to Wyndham...");
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(15000); 
  
  console.log("Extracting all R$ strings...");
  const text = await page.evaluate(() => document.body.innerText);
  const matches = text.match(/R\$\s?[\d.,]+/g) || [];
  console.log("Found prices:", matches);
  
  const html = await page.content();
  fs.writeFileSync('wyndham_debug.html', html);
  console.log("DOM saved to wyndham_debug.html");
  
  const selectors = [
    '.product-item', '.room-type-item', '.accommodation-container', '.room-item', '.rooms-items-list'
  ];
  for (const sel of selectors) {
    const count = await page.locator(sel).count();
    console.log(`Selector ${sel}: ${count} matches.`);
  }

  await browser.close();
}

testWyndham();
