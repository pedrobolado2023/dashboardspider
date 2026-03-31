const sqlite3 = require('sqlite3').verbose();
const http = require('http');
const path = require('path');

// When running inside the folder, paths are relative
const dbPath = path.join(__dirname, 'hotel_spider.db');
const apiSyncUrl = 'http://localhost:3000/api/scrape';

function triggerScrape(siteId, name) {
    return new Promise((resolve) => {
        const body = JSON.stringify({ siteId, days: 30 });
        const req = http.request(apiSyncUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(body)
            }
        }, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                console.log(`[${name}] Started: ${data}`);
                resolve();
            });
        });
        req.on('error', e => {
            console.error(`[${name}] Error: ${e.message}`);
            resolve();
        });
        req.write(body);
        req.end();
    });
}

const db = new sqlite3.Database(dbPath);

console.log('--- STARTING GLOBAL SYNC FOR 2 ADULTS ---');

db.all("SELECT id, name FROM Site WHERE status = 'active' OR name LIKE '%Beach%' OR name LIKE '%Enjoy%'", async (err, rows) => {
    if (err) {
        console.error(err);
        return;
    }

    for (const row of rows) {
        console.log(`Triggering ${row.name}...`);
        await triggerScrape(row.id, row.name);
        // Small delay between triggers to avoid overwhelming the server
        await new Promise(r => setTimeout(r, 2000));
    }

    console.log('--- ALL JOBS SENT TO QUEUE ---');
    db.close();
});
