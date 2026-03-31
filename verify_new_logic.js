const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

function toNum(v) {
  const n = parseFloat(String(v ?? '').replace(/[^\d.]/g, ''));
  return isNaN(n) ? -1 : n;
}

function formatDate(d) {
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

async function verify() {
  try {
    const exs = await p.extraction.findMany({
      include: { site: true },
      where: { 
        forDate: { not: null },
        site: { name: { contains: 'Nacional' } }
      },
      orderBy: { createdAt: 'desc' }
    });

    if (exs.length === 0) {
      console.log('Nenhuma extração encontrada para o Hotel Nacional.');
      return;
    }

    // Latest extraction logic
    const latest = exs[0];
    const raw = JSON.parse(latest.data);
    const item = raw[0];
    const calArr = (item?.valor_da_diaria ?? []).map(toNum).filter(n => n > 0);
    
    // Earliest forDate in the batch
    const dates = exs.map(e => new Date(e.forDate));
    const earliest = new Date(Math.min(...dates));
    earliest.setHours(0,0,0,0);
    
    console.log('--- RELATÓRIO DE MAPEAMENTO (MODO CALENDÁRIO) ---');
    console.log('ForDate mais antigo detectado:', formatDate(earliest));
    console.log('Tamanho do array de preços:', calArr.length);
    console.log('');
    console.log('Mapeamento (Data => Preço do array na posição i):');
    
    for (let i = 0; i < Math.min(calArr.length, 31); i++) {
        const d = new Date(earliest);
        d.setDate(d.getDate() + i);
        console.log(`  ${formatDate(d)} => R$ ${calArr[i]}`);
    }

  } catch (err) {
    console.error('Erro na verificação:', err);
  } finally {
    await p.$disconnect();
  }
}

verify();
