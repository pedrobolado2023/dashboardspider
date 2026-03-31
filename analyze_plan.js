const fs = require('fs');
const cheerio = require('cheerio');

const h = fs.readFileSync('full_page_debug.html', 'utf8');
const $ = cheerio.load(h);

const plan = $('.rate_plan').first();
if (plan.length > 0) {
    console.log('--- RATE PLAN CONTENT ---');
    console.log('Class:', plan.attr('class'));
    console.log('Text snippet:', plan.text().slice(0, 200).replace(/\n/g, ' '));
    // Check children classes
    const classes = new Set();
    plan.find('*').each((i, el) => {
        if (el.attribs.class) el.attribs.class.split(' ').forEach(c => classes.add(c));
    });
    console.log('Inner classes:', [...classes].join(', '));
} else {
    console.log('Rate plan not found!');
}
