const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function showLogs() {
  try {
    const logs = await p.log.findMany({
      orderBy: { createdAt: 'desc' },
      take: 40
    });

    console.log('--- RECENT LOGS ---');
    logs.forEach(l => {
      console.log(`${l.createdAt.toISOString()} [${l.type}] ${l.message}`);
    });
  } catch (err) {
    console.error(err);
  } finally {
    await p.$disconnect();
  }
}

showLogs();
