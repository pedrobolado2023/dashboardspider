// Mostra: para cada data, quais são os preços ÚNICOS dos quartos reais
// (antes do calendário) e quanto é o mínimo real.
const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
const fs = require('fs');

function cheapestFromArray(arr) {
  if (!arr) return null;
  const raw = Array.isArray(arr) ? arr : [arr];
  const nums = raw.map(v => {
    const n = parseFloat(String(v ?? '').replace(/[^\d.]/g, ''));
    return isNaN(n) ? -1 : n;
  });
  const WINDOW = 5;
  let boundary = nums.length;
  for (let i = 10; i <= nums.length - WINDOW; i++) {
    const window = nums.slice(i, i + WINDOW);
    const uniq = new Set(window.filter(n => n > 0));
    if (uniq.size <= 2) {
      const before = new Set(nums.slice(0, i).filter(n => n > 0));
      const allInBefore = [...uniq].every(v => before.has(v));
      if (allInBefore) { boundary = i; break; }
    }
  }
  const roomPrices = nums.slice(0, boundary).filter(n => n > 0);
  return { min: roomPrices.length > 0 ? Math.min(...roomPrices) : null, boundary, roomPrices };
}

p.extraction.findMany({
  include: { site: true },
  where: { forDate: { not: null }, site: { name: { contains: 'Nacional' } } },
  orderBy: [{ forDate: 'asc' }, { createdAt: 'desc' }],
  take: 3
}).then(es => {
  let out = '';
  const seen = new Set();
  es.forEach(e => {
    const key = new Date(e.forDate).toLocaleDateString('pt-BR');
    if (seen.has(key)) return;
    seen.add(key);
    
    const d = JSON.parse(e.data);
    const item = d[0];
    const precos = item?.valor_da_diaria || [];
    const nomes = item?.nome_do_quarto || [];
    
    const res = cheapestFromArray(precos);
    
    out += `=== DATA: ${key} ===\n`;
    out += `Quartos detectados: ${nomes.join(', ')}\n`;
    out += `Boundary detectado no index: ${res.boundary} (de ${precos.length} total)\n`;
    out += `Precos dos quartos reais [0..${res.boundary-1}]: ${res.roomPrices.join(', ')}\n`;
    out += `MINIMO REAL: R$ ${res.min}\n`;
    out += `Valores do calendário (${precos.length - res.boundary} itens): ${[...new Set(precos.slice(res.boundary).map(v => parseFloat(v)).filter(n => n > 0))].sort((a,b)=>a-b).join(', ')}\n\n`;
  });
  fs.writeFileSync('boundary_check.txt', out, 'utf8');
  console.log('Done - check boundary_check.txt');
}).finally(() => p.$disconnect());
