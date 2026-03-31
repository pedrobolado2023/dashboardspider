const { chromium } = require('playwright');

async function testFinal() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  // Exact URL from the user's view pattern
  const url = 'https://book.omnibees.com/hotelresults?q=9924&lang=pt-PT&version=4&CheckIn=22032026&CheckOut=23032026&NRooms=1&ad=2';
  
  console.log('Visiting:', url);
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(10000); // 10 seconds for OmniBees v4

  const results = await page.evaluate(() => {
    // Try to find RATE PLANS
    const plans = document.querySelectorAll('.rate_plan');
    const data = [];
    plans.forEach(p => {
        const name = p.querySelector('.rate_name')?.innerText.trim();
        const price = p.querySelector('.price-total-bold')?.innerText.trim();
        if (price) data.push({ name, price });
    });
    return { count: plans.length, data };
  });

  console.log('--- FINAL TEST RESULTS ---');
  console.log(JSON.stringify(results, null, 2));

  await browser.close();
}

testFinal();
