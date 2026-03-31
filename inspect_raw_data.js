const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function deepInspect() {
  try {
    const exs = await p.extraction.findMany({
      include: { site: true },
      where: { 
        site: { name: { contains: 'Nacional' } }
      },
      orderBy: { createdAt: 'desc' },
      take: 20
    });

    const withData = exs.find(e => {
        try {
            const d = JSON.parse(e.data);
            return d.length > 0 && d[0].valor_da_diaria;
        } catch(err) { return false; }
    });

    if (withData) {
        const d = JSON.parse(withData.data);
        console.log('SITE:', withData.site.name);
        console.log('FOR_DATE:', withData.forDate ? withData.forDate.toISOString() : 'null');
        console.log('DATA_JSON_ELEMENTS:', d.length);
        console.log('ITEM_0_FIELDS:', Object.keys(d[0]));
        console.log('VALOR_DA_DIARIA_TYPE:', typeof d[0].valor_da_diaria);
        console.log('VALOR_DA_DIARIA_LEN:', d[0].valor_da_diaria?.length);
        console.log('VALOR_DA_DIARIA_SAMPLE:', JSON.stringify(d[0].valor_da_diaria?.slice(0, 15)));
    } else {
        console.log('Nenhuma extração com dados no campo valor_da_diaria encontrada nas 20 mais recentes.');
    }

  } catch (err) {
    console.error(err);
  } finally {
    await p.$disconnect();
  }
}

deepInspect();
