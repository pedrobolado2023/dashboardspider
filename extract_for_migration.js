const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function run() {
  const sites = await prisma.site.findMany();
  const configs = await prisma.appConfig.findMany();
  
  const migrationData = {
    sites,
    configs
  };
  
  fs.writeFileSync('migration_data.json', JSON.stringify(migrationData, null, 2));
  console.log('Migration data written to migration_data.json');
}

run().catch(console.error).finally(() => prisma.$disconnect());
