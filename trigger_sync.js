const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

// Instead of calling runScraper (which is a server action), 
// we'll just check if there's any search for today and trigger it? 
// Actually, I'll use a fetch to the spider API.

const fetch = require('node-fetch'); // hotel-dashboard has it, maybe here too?

async function triggerSync() {
    const siteId = 'cmmyaqq2h0000uwgwcltt6bnh';
    const forDate = new Date();
    forDate.setHours(0,0,0,0);
    
    console.log('--- TRIGGERING SYNC FOR TODAY ---');
    console.log('Site:', siteId);
    console.log('Date:', forDate.toISOString());

    try {
        const res = await fetch('http://localhost:3000/api/scrape', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: siteId, forDate: forDate.toISOString() })
        });
        const data = await res.json();
        console.log('Sync triggered:', data);
    } catch (e) {
        console.error('Error triggering:', e.message);
    } finally {
        await p.$disconnect();
    }
}

// Since node-fetch is likely not installed in spider-site, I'll use native http
const http = require('http');

function post(url, data) {
    const body = JSON.stringify(data);
    const req = http.request(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Content-Length': body.length
        }
    }, (res) => {
        let rs = '';
        res.on('data', c => rs += c);
        res.on('end', () => console.log('Response:', rs));
    });
    req.on('error', e => console.log('Error:', e.message));
    req.write(body);
    req.end();
}

const forDate = new Date();
forDate.setHours(0,0,0,0);
post('http://localhost:3000/api/scrape', { id: 'cmmyaqq2h0000uwgwcltt6bnh', forDate: forDate.toISOString() });
