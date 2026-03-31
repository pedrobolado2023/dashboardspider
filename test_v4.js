const { chromium } = require('playwright');

async function testV4() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const targetDate = '22032026';
  const url = `https://book.omnibees.com/hotelresults?q=9924&lang=pt-BR&version=4&CheckIn=${targetDate}&CheckOut=23032026&NRooms=1&ad=2`;
  
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(8000); 

  const results = await page.evaluate(() => {
    const items = document.querySelectorAll('.product-item');
    const data = [];
    items.forEach(item => {
        const name = item.querySelector('.room-name-wrapper, .room-name')?.innerText.trim();
        const prices = [...item.querySelectorAll('.price-total-bold')].map(p => p.innerText.trim());
        data.push({ name, prices });
    });
    return data;
  });

  console.log('--- V4 EXTRACTION RESULTS ---');
  console.log(JSON.stringify(results, null, 2));

  await browser.close();
}

testV4();
