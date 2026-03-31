const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const sites = await prisma.site.findMany();
  
  console.log('--- ALL HOTELS STATUS ---');
  for (const s of sites) {
    const hasAd2 = s.url.includes('ad=2');
    const hasAd1 = s.url.includes('ad=1');
    const hasCh = s.url.includes('ch='); // children
    
    console.log(`${s.name}: ${hasAd2 ? '✅ 2 ADULTS' : (hasAd1 ? '❌ 1 ADULT' : '⚠️ NO AD PARAM')}`);
    if (!hasAd2) {
        console.log(`  -> Actual URL: ${s.url}`);
    }
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => await prisma.$disconnect());
