const { chromium } = require('playwright');

async function findSelectors() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const targetDate = '22032026';
  const url = `https://book.omnibees.com/hotelresults?q=9924&lang=pt-PT&version=4&CheckIn=${targetDate}&CheckOut=23032026&NRooms=1&ad=2`;
  console.log('Visiting:', url);
  
  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    // Wait extra for the pricing API
    await page.waitForTimeout(8000); 

    const priceInfo = await page.evaluate(() => {
        // Look for any element containing the price
        const results = [];
        const potentialElements = document.querySelectorAll('*');
        for (const el of potentialElements) {
          if (el.innerText.includes('971') && el.innerText.includes('99')) {
             if (el.innerText.length < 15 && el.children.length === 0) {
                 const bestClass = el.className.split(' ').filter(c => c && !c.includes(' ')).join('.');
                 results.push({ tag: el.tagName, class: el.className, text: el.innerText.trim(), path: bestClass });
             }
          }
        }
        return results;
    });

    console.log('--- ELEMENTOS DE PREÇO ENCONTRADOS ---');
    console.log(JSON.stringify(priceInfo, null, 2));

    // Also look for parent of these elements to find the room item
    const parentInfo = await page.evaluate(() => {
        const potential = document.querySelectorAll('.room-item, .product-item, .room-row, .room-container, .accommodation-item, .item-accommodation');
        return [...potential].map(el => ({ 
            class: el.className, 
            htmlSnippet: el.innerHTML.slice(0, 100),
            visibleText: el.innerText.slice(0, 50) 
        }));
    });

    console.log('\n--- POSSÍVEIS CONTAINER DE QUARTOS ---');
    console.log(JSON.stringify(parentInfo.slice(0, 5), null, 2));

  } catch(err) {
    console.error('ERRO:', err.message);
  } finally {
    await browser.close();
  }
}

findSelectors();
