const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function checkIndex0() {
  try {
    const exs = await p.extraction.findMany({
      include: { site: true },
      where: { 
        site: { name: { contains: 'Nacional' } }
      },
      orderBy: { forDate: 'asc' }
    });

    console.log('--- TESTANDO INDEX 0 COMO PREÇO DA DATA ---');
    exs.forEach(e => {
        const d = JSON.parse(e.data);
        if (d.length > 0 && d[0].valor_da_diaria) {
            const prices = d[0].valor_da_diaria;
            const forDate = e.forDate ? e.forDate.toISOString().split('T')[0] : 'null';
            console.log(`forDate: ${forDate} | Index 0: ${prices[0]} | Index 1: ${prices[1]}`);
        }
    });

  } catch (err) {
    console.error(err);
  } finally {
    await p.$disconnect();
  }
}

checkIndex0();
