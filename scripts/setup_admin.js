const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

async function main() {
  const prisma = new PrismaClient();
  const password = "admin123";
  const hashedPassword = await bcrypt.hash(password, 10);
  
  const user = await prisma.user.upsert({
    where: { username: "admin@hotel.com" },
    update: { password: hashedPassword },
    create: {
      username: "admin@hotel.com",
      password: hashedPassword
    }
  });
  
  console.log("Usuário configurado:", user.username);
  await prisma.$disconnect();
}

main().catch(err => {
  console.error("Erro Prisma:", err);
  process.exit(1);
});
