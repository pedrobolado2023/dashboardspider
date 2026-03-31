const { chromium } = require('playwright');

async function main() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36'
  });
  const page = await context.newPage();
  
  const qStr = process.argv[2] || '14298';
  const cStr = process.argv[3] || '4169';
  const url = `https://book.omnibees.com/hotelresults?q=${qStr}&c=${cStr}&lang=pt-PT&version=4&CheckIn=28032026&CheckOut=29032026&NRooms=1&ad=2`;
  
  console.log(`Checking URL: ${url}`);
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 90000 });
    await page.waitForTimeout(10000); // wait for JS
    
    const title = await page.title();
    const hotelName = await page.evaluate(() => {
        const el = document.querySelector('.hotel-name, h1, .name, .title');
        return el ? el.innerText : 'Not found';
    });
    
    console.log(`Title: ${title}`);
    console.log(`Hotel Name on Page: ${hotelName}`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
  } finally {
    await browser.close();
  }
}

main();
