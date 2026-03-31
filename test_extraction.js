const { chromium } = require('playwright');
const fs = require('fs');

async function testExtraction() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const site = {
    urlTemplate: 'https://book.omnibees.com/hotelresults?q=9924&lang=pt-PT&version=4&CheckIn={checkin}&CheckOut={checkout}&NRooms=1&ad=2',
    config: {
        parentSelector: '.accommodation-item',
        fields: {
          nome_do_quarto: '.accommodation-name, .accommodation-title, .product-name',
          nome_tarifa: '.rate-name, .rate-title',
          valor_da_diaria: '.price-total-bold, .price-value, .total-value'
        }
    }
  };

  const checkin = '22032026';
  const checkout = '23032026';
  const url = site.urlTemplate.replace('{checkin}', checkin).replace('{checkout}', checkout);
  
  console.log('Testing extraction with manual config at:', url);
  
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForTimeout(6000); 

  const results = await page.evaluate((config) => {
    const items = document.querySelectorAll(config.parentSelector);
    const data = [];
    items.forEach(item => {
        const obj = {};
        Object.entries(config.fields).forEach(([field, selector]) => {
            const el = item.querySelector(selector);
            obj[field] = el ? el.innerText.trim() : null;
        });
        data.push(obj);
    });
    return data;
  }, site.config);

  console.log('--- RESULTADOS EXTRAÍDOS ---');
  console.log(JSON.stringify(results, null, 2));

  await browser.close();
}

testExtraction();
