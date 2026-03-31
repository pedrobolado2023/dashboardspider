const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.extraction.findMany({
  include: { site: true },
  where: { forDate: { not: null } },
  orderBy: { createdAt: 'desc' },
  take: 5
}).then(es => {
  es.forEach(e => {
    const d = JSON.parse(e.data);
    console.log('=== SITE:', e.site.name, '| FOR DATE:', new Date(e.forDate).toLocaleDateString('pt-BR'));
    console.log('Items in array:', d.length);
    d.forEach((item, i) => {
      console.log(`  Item ${i}:`);
      Object.entries(item).forEach(([k, v]) => {
        if (Array.isArray(v)) {
          console.log(`    ${k}: [${v.slice(0, 10).join(', ')}] (total: ${v.length})`);
        } else {
          console.log(`    ${k}: ${v}`);
        }
      });
    });
    console.log('');
  });
}).finally(() => p.$disconnect());
