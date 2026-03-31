const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.extraction.findMany({
  include: { site: true },
  where: { forDate: { not: null } },
  orderBy: { createdAt: 'desc' },
  take: 1
}).then(es => {
  const e = es[0];
  const d = JSON.parse(e.data);
  const item = d[0];
  const prices = item.valor_da_diaria;
  const rooms = item.nome_do_quarto;
  const cents = item.centavos_da_diaria;
  
  console.log('FOR DATE:', new Date(e.forDate).toISOString().slice(0, 10));
  console.log('nome_do_quarto count:', rooms.length);
  console.log('valor_da_diaria count:', prices.length);
  console.log('centavos_da_diaria count:', cents.length);
  console.log('');
  console.log('First 10 prices:', prices.slice(0, 10));
  console.log('First 10 rooms:', rooms.slice(0, 10));
  console.log('First 10 cents:', cents.slice(0, 10));
  console.log('');
  console.log('Unique prices:', JSON.stringify([...new Set(prices.filter(Boolean))]));
  console.log('Min price (non-zero):', Math.min(...prices.filter(v => parseFloat(v) > 0).map(v => parseFloat(v))));
}).finally(() => p.$disconnect());
