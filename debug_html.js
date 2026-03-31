const { chromium } = require('playwright');
const fs = require('fs');

async function debugHtml() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const url = 'https://book.omnibees.com/hotelresults?q=9924&lang=pt-PT&version=4&CheckIn=24032026&CheckOut=25032026&NRooms=1&ad=2';
  
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(8000); 

  const html = await page.content();
  fs.writeFileSync('full_page_debug.html', html, 'utf8');
  console.log('HTML saved. Size:', html.length);
  
  // also check if the selector exists
  const exists = await page.evaluate(() => !!document.querySelector('.accommodation-item'));
  console.log('Class .accommodation-item exists?', exists);

  await browser.close();
}

debugHtml();
