const { chromium } = require('playwright');

async function scrapeByTarifa() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const url = 'https://book.omnibees.com/hotelresults?q=9924&lang=pt-BR&version=4&CheckIn=22032026&CheckOut=23032026&NRooms=1&ad=2';
  
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(10000); 

  const analysis = await page.evaluate(() => {
    // Collect all unique div classes to see patterns
    const divs = [...document.querySelectorAll('div[class]')].map(d => d.className.split(' ')[0]).filter((v, i, a) => a.indexOf(v) === i);
    
    // Look for Tarifa text
    const entries = [...document.querySelectorAll('*')].filter(el => el.innerText.includes('Tarifa') && el.children.length === 0);
    
    return {
        divClasses: divs.slice(0, 50),
        tarifaMatches: entries.slice(0, 10).map(e => ({ tag: e.tagName, text: e.innerText, parent: e.parentElement?.className }))
    };
  });

  console.log(JSON.stringify(analysis, null, 2));
  await browser.close();
}

scrapeByTarifa();
