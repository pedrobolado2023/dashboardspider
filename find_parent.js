const { chromium } = require('playwright');

async function findParent() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const url = 'https://book.omnibees.com/hotelresults?q=9924&lang=pt-BR&version=4&CheckIn=22032026&CheckOut=23032026&NRooms=1&ad=2';
  
  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(6000); 

    const structure = await page.evaluate(() => {
        const price = document.querySelector('span.price-total-bold');
        if (!price) return 'Price not found';
        
        // Go up and find the logical container for the whole room/option
        let parent = price;
        const info = [];
        for (let i = 0; i < 10; i++) {
            if (!parent) break;
            info.push({
                tag: parent.tagName,
                class: parent.className,
                isList: parent.parentElement?.children.length > 1
            });
            parent = parent.parentElement;
        }
        return info;
    });

    console.log(JSON.stringify(structure, null, 2));

  } catch(err) {
    console.error(err);
  } finally {
    await browser.close();
  }
}

findParent();
