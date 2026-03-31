const cheerio = require('cheerio');
const fs = require('fs');

const html = fs.readFileSync('full_page_debug.html', 'utf8');
const $ = cheerio.load(html);

console.log('--- BUSCADO RECENTEMENTE ATRAVÉS DO CHEERIO ---');
const price = $('span.price-total-bold');
console.log('Price tags found:', price.length);

if (price.length > 0) {
    console.log('Price 0 text:', price.first().text().trim());
    console.log('Parent classes:', price.first().parent().attr('class'));
    console.log('Grandparent classes:', price.first().parent().parent().attr('class'));
    console.log('Great-grandparent classes:', price.first().parent().parent().parent().attr('class'));
} else {
    console.log('Selector "span.price-total-bold" not found in the debug HTML!');
}
