const { chromium } = require('playwright');

async function debugPrices() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const url = 'https://book.omnibees.com/hotelresults?q=9924&lang=pt-PT&version=4&CheckIn=22032026&CheckOut=23032026&NRooms=1&ad=2';
  
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(10000); 

  const results = await page.evaluate(() => {
    const plans = document.querySelectorAll('.rate_plan');
    const data = [];
    plans.forEach(p => {
        // Try to find the room name above this plan
        let roomName = "Unknown Room";
        let parent = p.parentElement;
        while(parent && parent.tagName !== 'BODY') {
            const nameEl = parent.querySelector('.room-name-wrapper, .accommodation-name');
            if (nameEl) {
                roomName = nameEl.innerText.trim();
                break;
            }
            parent = parent.parentElement;
        }

        const rateName = p.querySelector('.rate_name')?.innerText.trim();
        const price = p.querySelector('.price-total-bold')?.innerText.trim();
        data.push({ room: roomName, rate: rateName, price });
    });
    return data;
  });

  console.log('--- DETAILED PRICE CHECK ---');
  console.log(JSON.stringify(results, null, 2));

  await browser.close();
}

debugPrices();
