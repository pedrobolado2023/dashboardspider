const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function showErrors() {
  try {
    const logs = await p.log.findMany({
      where: { type: 'ERROR' },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
    console.log('--- RECENT ERROR LOGS ---');
    logs.forEach(l => console.log(`${l.createdAt.toISOString()} [${l.type}] ${l.message}`));
  } catch (err) {
    console.error(err);
  } finally {
    await p.$disconnect();
  }
}

showErrors();
