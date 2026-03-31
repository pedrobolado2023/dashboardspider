const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const name = "Wyndham Olímpia Royal Hotels";
  // Fix the URL to a clean Omnibees v4 version
  const url = "https://book.omnibees.com/hotelresults?q=8598&lang=pt-BR&version=4&CheckIn=&CheckOut=&NRooms=1&ad=2";
  const template = "https://book.omnibees.com/hotelresults?q=8598&lang=pt-BR&version=4&CheckIn={checkin}&CheckOut={checkout}&NRooms=1&ad=2";
  
  const config = {
      parentSelector: '.rate_plan',
      fields: {
          valor_da_diaria: '.price-total-bold',
          nome_do_quarto: '.rate_name'
      }
  };

  const s = await prisma.site.upsert({
      where: { id: 'cmmzp76p10000uw90izl5cofa' }, // Existing Wyndham ID
      update: { 
          name, 
          url, 
          urlTemplate: template, 
          config: JSON.stringify(config),
          instructions: "OmniBees v4 results. Use container .rate_plan, price .price-total-bold and room name .rate_name"
      },
      create: {
          id: 'cmmzp76p10000uw90izl5cofa',
          name,
          url,
          urlTemplate: template,
          config: JSON.stringify(config),
          instructions: "OmniBees v4 results."
      }
  });

  console.log('Site updated/fixed:', s.name);
  await prisma.$disconnect();
}

main();
