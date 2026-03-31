const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('--- Database Check ---');
  const userCount = await prisma.user.count();
  console.log('User count:', userCount);
  
  if (userCount > 0) {
    const users = await prisma.user.findMany({
      select: { id: true, username: true, createdAt: true }
    });
    console.log('Users found:', JSON.stringify(users, null, 2));
  }
}

main()
  .catch(e => {
    console.error('Check Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
