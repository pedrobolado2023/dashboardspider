const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const qStr = process.argv[2] || '11406';
  const url = `https://book.omnibees.com/hotelresults?q=${qStr}&lang=pt-PT&version=4&CheckIn=28032026&CheckOut=29032026&NRooms=1&ad=2`;
  
  console.log(`Checking URL: ${url}`);
  await page.goto(url, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(10000); // wait for JS
  
  const title = await page.title();
  const hotelName = await page.locator('.hotel-name, h1, .name').first().innerText().catch(() => "Not found");
  
  console.log(`Title: ${title}`);
  console.log(`Hotel Name on Page: ${hotelName}`);
  
  await browser.close();
}

main();
