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
        res.on('end', () => {
            console.log('Response:', rs);
            console.log('\n--- BATCH STARTED ---');
            console.log('O scraper agora vai percorrer os próximos 30 dias.');
            console.log('Com o novo delay de 5s por página, isso levará cerca de 3-4 minutos.');
        });
    });
    req.on('error', e => console.log('Error:', e.message));
    req.write(body);
    req.end();
}

// Triggando 30 dias para garantir o mês cheio no dashboard
post('http://localhost:3000/api/scrape', { 
    siteId: 'cmmyaqq2h0000uwgwcltt6bnh', 
    days: 30 
});
