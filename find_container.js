const fs = require('fs');
const cheerio = require('cheerio');

const h = fs.readFileSync('full_page_debug.html', 'utf8');
const $ = cheerio.load(h);

const containers = [];
$('div').each((i, el) => {
    const cls = $(el).attr('class') || '';
    if (cls.includes('item') || cls.includes('room') || cls.includes('acc')) {
        // Count how many prices are inside this div
        const prices = $(el).find('span.price-total-bold').length;
        if (prices === 1) { // Potentially a single room container
            containers.push({ class: cls, text: $(el).text().slice(0, 30).replace(/\n/g, '') });
        }
    }
});

// Sort by shortest class (likely the main one)
containers.sort((a,b) => a.class.length - b.class.length);
console.log('POTENTIAL ROOM CONTAINERS:');
console.log(JSON.stringify(containers.slice(0, 15), null, 2));

// Check specifically for common OmniBees version 4 room items
const v4 = $('.rooms-items-list .room-item, .accommodation-container, .product-item');
console.log('OmniBees v4 common selectors count:', v4.length);
