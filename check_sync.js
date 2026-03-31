const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function checkSync() {
  try {
    const e = await p.extraction.findFirst({
      include: { site: true },
      where: { site: { name: { contains: 'Nacional' } } },
      orderBy: { createdAt: 'desc' }
    });

    if (!e) {
      console.log('Nenhuma extração encontrada.');
      return;
    }

    const data = JSON.parse(e.data);
    console.log(`LATEST EXTRACTION:`);
    console.log(`  forDate: ${e.forDate ? e.forDate.toISOString() : 'null'}`);
    console.log(`  CreatedAt: ${e.createdAt.toISOString()}`);
    console.log(`  Items: ${data.length}`);
    
    if (data.length > 0) {
      console.log(`  First item fields:`, Object.keys(data[0]));
      console.log(`  First item content:`, JSON.stringify(data[0]));
    }
  } catch (err) {
    console.error(err);
  } finally {
    await p.$disconnect();
  }
}

checkSync();
