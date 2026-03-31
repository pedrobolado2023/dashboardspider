const { chromium } = require('playwright');

async function testWyndham() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  // Using the templated URL structure
  const url = "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4169&hotel_folder=&q=14298&CheckIn=25032026&CheckOut=26032026&version=4";
  
  console.log(`Navigating to ${url}...`);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  
  // Wait for products
  await page.waitForTimeout(5000); 

  const parents = await page.locator('.product-item, .rooms-items-list, .accommodation-container').all();
  console.log(`Found ${parents.length} room containers.`);
  
  if (parents.length > 0) {
     const text = await parents[0].innerText();
     console.log(`Sample Text Snippet: ${text.slice(0, 100)}`);
     const priceElem = parents[0].locator('.price-total-bold, .price_value, .total-value');
     const count = await priceElem.count();
     if (count > 0) {
        console.log(`Price found: ${await priceElem.first().innerText()}`);
     } else {
        console.log("No price element found inside container.");
     }
  } else {
     const html = await page.content();
     require('fs').writeFileSync('wyndham_full_debug.html', html);
     console.log("Still no containers. Saved full HTML.");
  }
  
  await browser.close();
}

testWyndham().catch(e => console.error(e));
