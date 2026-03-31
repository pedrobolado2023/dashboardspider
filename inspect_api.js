const http = require('http');

http.get('http://127.0.0.1:3000/api/extractions', (res) => {
    let rawData = '';
    res.on('data', (chunk) => { rawData += chunk; });
    res.on('end', () => {
        try {
            const data = JSON.parse(rawData);
            // Sort by createdAt desc
            data.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
            
            console.log('--- LATEST 3 EXTRACTIONS ---');
            data.slice(0, 3).forEach((ex, i) => {
                const parsed = JSON.parse(ex.data);
                console.log(`\n${i}: ID: ${ex.id} | forDate: ${ex.forDate} | Created: ${ex.createdAt}`);
                console.log(`   Items: ${parsed.length}`);
                if (parsed.length > 0) {
                    console.log(`   Fields: ${Object.keys(parsed[0]).join(', ')}`);
                    console.log(`   valor_da_diaria sample:`, JSON.stringify(parsed[0].valor_da_diaria));
                    console.log(`   nome_do_quarto:`, JSON.stringify(parsed[0].nome_do_quarto));
                }
            });

        } catch (e) {
            console.error('Error:', e.message);
        }
    });
});
