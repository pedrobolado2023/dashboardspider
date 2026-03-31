const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const sites = await prisma.site.findMany({
    where: { name: { contains: '' } }
  });
  
  console.log('--- SITE VERIFICATION (Looking for ad=2) ---');
  sites.forEach(s => {
    const has2Adults = s.url.includes('ad=2');
    console.log(`[${s.name}]`);
    console.log(`URL: ${s.url}`);
    console.log(`ADULTOS: ${has2Adults ? 'OK (2)' : 'ERRO (Não é 2 ou ausente)'}`);
    console.log('-------------------');
  });
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
