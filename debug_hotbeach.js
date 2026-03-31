const { chromium } = require('playwright');
const fs = require('fs');

async function debugHotBeach() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 720 }
  });
  const page = await context.newPage();
  
  // Hot Beach Celebration Mar 28-29
  const url = "https://reserve.omnibees.com/default.aspx?q=5462&checkin=28032026&checkout=29032026&ad=2&ch=0&ag=";
  
  console.log(`Navigating to ${url}...`);
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 60000 });
    await page.waitForTimeout(10000); // Wait for JS
    
    const html = await page.content();
    fs.writeFileSync('hotbeach_debug.html', html);
    console.log(`HTML saved to hotbeach_debug.html (${html.length} bytes)`);
    
    // Quick selector check
    const hasRoomItem = await page.$('.room-item');
    console.log(`.room-item found? ${!!hasRoomItem}`);
    
    const hasItems = await page.$$('.itemHotel');
    console.log(`.itemHotel count: ${hasItems.length}`);

  } catch (err) {
    console.error("Error:", err.message);
  } finally {
    await browser.close();
  }
}

debugHotBeach();
