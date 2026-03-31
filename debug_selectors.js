const { chromium } = require('playwright');
const fs = require('fs');

async function debugHtml() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const targetDate = '22032026';
  const url = `https://book.omnibees.com/hotelresults?q=9924&lang=pt-BR&version=4&CheckIn=${targetDate}&CheckOut=23032026&NRooms=1&ad=2`;
  console.log('Visiting:', url);
  
  try {
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(6000); 

    // Capture first 5000 chars of visible content to see what's happening
    const content = await page.evaluate(() => document.body.innerText.slice(0, 5000));
    fs.writeFileSync('visible_content.txt', content, 'utf8');

    // Find selectors for price elements
    const info = await page.evaluate(() => {
        function getPath(el) {
            let path = el.tagName.toLowerCase();
            if (el.id) return path + '#' + el.id;
            if (el.className) path += '.' + [...el.classList].join('.');
            return path;
        }

        const matches = [];
        // Look for any price-like string
        const all = document.querySelectorAll('*');
        for (const el of all) {
            if (el.children.length === 0 && /\d+,\d+/.test(el.innerText)) {
                matches.push({
                    text: el.innerText.trim(),
                    path: getPath(el),
                    fullPath: getPath(el.parentElement) + ' > ' + getPath(el)
                });
            }
        }
        return matches;
    });

    fs.writeFileSync('detected_selectors.txt', JSON.stringify(info, null, 2), 'utf8');
    console.log('Selectors detected and saved.');

  } catch(err) {
    console.error(err);
  } finally {
    await browser.close();
  }
}

debugHtml();
