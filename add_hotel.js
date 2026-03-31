const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const url = "https://book.omnibees.com/hotelresults?q=9924&lang=pt-PT&version=4&CheckIn=&CheckOut=&NRooms=1&ad=2";
  const template = "https://book.omnibees.com/hotelresults?q=9924&lang=pt-PT&version=4&CheckIn={checkin}&CheckOut={checkout}&NRooms=1&ad=2";
  
  const site = await prisma.site.create({
    data: {
      name: "Hotel Nacional (Official)",
      url: url,
      urlTemplate: template,
      instructions: "Encontre os nomes dos quartos e os valores das diárias.",
      config: "{}" // Force discovery
    }
  });
  
  console.log('Site created:', site.name);
}

main().catch(console.error).finally(() => prisma.$disconnect());
