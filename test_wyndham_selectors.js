const { chromium } = require('playwright');

async function testWyndhamSelectors() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();
  
  // Try q=8598 with c=4768
  const url = "https://book.omnibees.com/hotelresults?q=8598&c=4768&lang=pt-BR&version=4&CheckIn=28032026&CheckOut=29032026&NRooms=1&ad=2";
  
  console.log(`Testing URL: ${url}`);
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 90000 });
    await page.waitForTimeout(12000); // 12s for heavy JS
    
    console.log("Checking for selectors...");
    const parents = await page.locator('.rate_plan, .product-item, .room-item').all();
    console.log(`Found ${parents.length} room/rate containers.`);
    
    if (parents.length > 0) {
        for (let i = 0; i < Math.min(parents.length, 3); i++) {
            const price = await parents[i].locator('.price-total-bold, .zc-date-price, .price-value').first().innerText().catch(() => "Price not found");
            const name = await parents[i].locator('.rate_name, .room-name, .hotel_name').first().innerText().catch(() => "Name not found");
            console.log(`[${i}] ${name}: ${price}`);
        }
    } else {
        const html = await page.content();
        require('fs').writeFileSync('wyndham_test_fail.html', html);
        console.log("No containers found. HTML saved.");
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
  } finally {
    await browser.close();
  }
}

testWyndhamSelectors();
