const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function testHypothesis() {
  try {
    const exs = await p.extraction.findMany({
      include: { site: true },
      where: { 
        site: { name: { contains: 'Nacional' } }
      },
      orderBy: { forDate: 'asc' },
      take: 10
    });

    console.log('--- TESTANDO HIPÓTESE: Index [0] do para cada forDate ---');
    exs.forEach(e => {
      const d = JSON.parse(e.data);
      const firstPrice = d[0]?.valor_da_diaria?.[0];
      const forDate = e.forDate ? e.forDate.toISOString().split('T')[0] : 'null';
      console.log(`forDate: ${forDate} | First Index Price: ${firstPrice}`);
    });

  } catch (err) {
    console.error(err);
  } finally {
    await p.$disconnect();
  }
}

testHypothesis();
