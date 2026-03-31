const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
const { runScraper } = require('./src/app/actions/scrape'); // This might not work in node because it's a server action

// Using the direct API logic instead
async function testScrape() {
    try {
        const site = await p.site.findFirst({ where: { name: { contains: 'Nacional' } } });
        if (!site) return;

        console.log('Resetando config para discovery...');
        await p.site.update({
            where: { id: site.id },
            data: { 
                instructions: `
Página de resultados de busca de hotel.
EXTRAIA APENAS OS QUARTOS LISTADOS PARA A DATA PESQUISADA (Check-in).
Ignorar qualquer calendário de precos ou seletor de datas.
Cada item deve representar um quarto disponível.
Campos:
- nome_do_quarto: Nome (Luxo Casal, etc)
- valor_da_diaria: Valor do número inteiro (ex: 971)
- centavos_da_diaria: Centavos (ex: 99)
`.trim(),
                config: '{}' 
            }
        });

        // Simular a chamada de scrape que acontece quando o dashboard clica em 'Sync'
        // we'll wait for the webserver to process or do it via a script
        console.log('Site resetado. Agora, por favor, clique em "Sync" no Dashboard ou rode uma busca no Spider para re-detectar.');

    } catch (err) {
        console.error(err);
    } finally {
        await p.$disconnect();
    }
}

testScrape();
