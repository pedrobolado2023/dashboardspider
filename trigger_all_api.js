const http = require('http');

const listApiUrl = 'http://localhost:3000/api/sites';
const scrapeApiUrl = 'http://localhost:3000/api/scrape';

async function getSites() {
    return new Promise((resolve, reject) => {
        http.get(listApiUrl, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve(JSON.parse(data)));
        }).on('error', reject);
    });
}

async function triggerScrape(siteId, name) {
    return new Promise((resolve) => {
        const body = JSON.stringify({ siteId, days: 30 });
        const req = http.request(scrapeApiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body)
            }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                console.log(`[${name}] Triggered: ${data}`);
                resolve();
            });
        });
        req.on('error', e => {
            console.error(`[${name}] Fail: ${e.message}`);
            resolve();
        });
        req.write(body);
        req.end();
    });
}

async function run() {
    try {
        console.log('Fetching sites from API...');
        const sites = await getSites();
        console.log(`Found ${sites.length} sites.`);

        for (const site of sites) {
            if (site.status === 'active' || site.name.includes('Beach') || site.name.includes('Enjoy')) {
                console.log(`Starting scrape for: ${site.name} (ID: ${site.id})...`);
                await triggerScrape(site.id, site.name);
                await new Promise(r => setTimeout(r, 2000));
            }
        }
        console.log('--- ALL JOBS TRIGGERED ---');
    } catch (e) {
        console.error('Error:', e.message);
    }
}

run();
