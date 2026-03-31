const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
p.site.findMany().then(ss => {
  ss.forEach(s => console.log(`Name: ${s.name} | URL: ${s.url}`));
}).finally(() => p.$disconnect());
