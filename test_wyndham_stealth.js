const { chromium } = require('playwright');

async function testWyndhamStealth() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();
  
  // Try March 25-26
  const url = "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4169&hotel_folder=&q=14298&CheckIn=25032026&CheckOut=26032026&version=4";
  
  console.log(`Navigating to ${url}...`);
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 90000 });
    await page.waitForTimeout(10000); // Wait for JS to render
    
    const html = await page.content();
    console.log(`HTML Length: ${html.length}`);
    
    // Check for common OmniBees price markers
    const priceText = await page.evaluate(() => {
        const els = Array.from(document.querySelectorAll('*'));
        const priceEl = els.find(e => e.innerText && e.innerText.includes('R$') && /\d+/.test(e.innerText));
        return priceEl ? priceEl.innerText : 'Not found';
    });
    console.log(`Generic Price Search: ${priceText.slice(0, 50)}`);

    // If still empty, check for iframe
    const iframes = await page.frames();
    console.log(`Iframes found: ${iframes.length}`);

  } catch (err) {
    console.error("Navigation error:", err.message);
  } finally {
    await browser.close();
  }
}

testWyndhamStealth();
