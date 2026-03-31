const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function showStats() {
    const sites = await p.site.findMany();
    console.log('--- SITES ---');
    sites.forEach(s => console.log(`${s.id}: ${s.name}`));

    const totalExts = await p.extraction.count();
    console.log('Total de extrações:', totalExts);

    const withData = await p.extraction.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50
    });

    console.log('--- 50 MAIS RECENTES ---');
    let found = false;
    withData.forEach((e, i) => {
        const d = JSON.parse(e.data);
        if (d.length > 0 && d[0]?.valor_da_diaria && d[0]?.valor_da_diaria.length > 0) {
            console.log(`[OK] ${e.createdAt.toISOString()} | forDate: ${e.forDate ? e.forDate.toISOString() : 'null'} | Site: ${e.siteId} | Array: ${d[0].valor_da_diaria.length} items`);
            if (!found) {
                console.log('PRIMEIRO EX.:', JSON.stringify(d[0].valor_da_diaria.slice(0, 10)));
                found = true;
            }
        } else {
            console.log(`[EMPTY] ${e.createdAt.toISOString()} | Items: ${d.length}`);
        }
    });

}
showStats().finally(() => p.$disconnect());
