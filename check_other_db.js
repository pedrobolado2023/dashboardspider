const { PrismaClient } = require('@prisma/client');
const path = require('path');

async function main() {
  const dbPath = path.resolve('..', 'hotel_spider.db');
  console.log(`Checking DB at: ${dbPath}`);
  
  const p = new PrismaClient({
    datasources: {
      db: {
        url: `file:${dbPath}`
      }
    }
  });

  try {
    const sites = await p.site.findMany();
    console.log("Sites found in the other DB:");
    sites.forEach(s => console.log(`- ${s.name} (ID: ${s.id})` || "Unnamed"));
    
    const nacional = sites.filter(s => s.name.toLowerCase().includes('nacional'));
    if (nacional.length > 0) {
      console.log("Nacional sites found!");
      nacional.forEach(s => console.log(`ID: ${s.id} | Name: ${s.name} | URL: ${s.url}`));
    }
  } catch (e) {
    console.error("Error checking DB:", e);
  } finally {
    await p.$disconnect();
  }
}

main();
