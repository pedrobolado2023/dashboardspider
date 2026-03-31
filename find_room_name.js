const fs = require('fs');
const cheerio = require('cheerio');

const h = fs.readFileSync('full_page_debug.html', 'utf8');
const $ = cheerio.load(h);

const plan = $('.rate_plan').first();
if (plan.length > 0) {
    let parent = plan.parent();
    console.log('--- ROOM CONTAINER HIERARCHY ---');
    for (let i = 0; i < 5; i++) {
        if (!parent) break;
        console.log(`Level ${i}: Tag=${parent.prop('tagName')} Class=${parent.attr('class')}`);
        const name = parent.find('.accommodation-name, .room-name, .product-name, .accommodation-title');
        if (name.length > 0) {
            console.log(`  FOUND NAME at level ${i}: ${name.first().text().trim()}`);
            break;
        }
        parent = parent.parent();
    }
}
