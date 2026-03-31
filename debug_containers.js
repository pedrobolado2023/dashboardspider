const { chromium } = require('playwright');

async function debugContainers() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const url = 'https://book.omnibees.com/hotelresults?q=9924&lang=pt-BR&version=4&CheckIn=22032026&CheckOut=23032026&NRooms=1&ad=2';
  
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(6000); 

  const analysis = await page.evaluate(() => {
    const prices = [...document.querySelectorAll('*')].filter(el => el.innerText.includes('971,99') && el.children.length === 0);
    const data = [];
    prices.forEach(p => {
        let parent = p.parentElement;
        const parents = [];
        for (let i = 0; i < 6; i++) {
            if (!parent) break;
            parents.push({ tag: parent.tagName, class: parent.className });
            parent = parent.parentElement;
        }
        data.push({ priceText: p.innerText, parents });
    });
    return data;
  });

  console.log(JSON.stringify(analysis, null, 2));
  await browser.close();
}

debugContainers();
