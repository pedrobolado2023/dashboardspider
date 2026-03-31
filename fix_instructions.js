const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
const fs = require('fs');

async function main() {
  const s = await p.site.findFirst({ where: { name: { contains: 'Nacional' } } });
  const out = [];
  out.push('URL: ' + s.url);
  out.push('Template: ' + s.urlTemplate);
  
  // Build a test URL for March 22
  let testUrl = s.urlTemplate || s.url;
  testUrl = testUrl
    .replace(/{checkin}/g, '22032026')
    .replace(/{checkout}/g, '23032026')
    .replace(/{checkin_iso}/g, '2026-03-22')
    .replace(/{checkout_iso}/g, '2026-03-23')
    .replace(/{data_entrada}/g, '22032026')
    .replace(/{data_saida}/g, '23032026');
  out.push('Test URL for 22/03: ' + testUrl);
  
  fs.writeFileSync('url_check2.txt', out.join('\n'), 'utf8');
  console.log('Done');
}
main().catch(console.error).finally(() => p.$disconnect());
