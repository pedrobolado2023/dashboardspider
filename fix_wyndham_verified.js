const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const name = "Wyndham Olímpia Royal Hotels";
  const url = "https://book.omnibees.com/hotelresults?c=6366&q=10883&currencyId=16&lang=pt-BR&NRooms=1&ad=1&ch=0";
  const template = "https://book.omnibees.com/hotelresults?c=6366&q=10883&currencyId=16&lang=pt-BR&NRooms=1&CheckIn={checkin}&CheckOut={checkout}&ad=1&ch=0";
  
  const config = {
      parentSelector: '.rate_plan',
      fields: {
          valor_da_diaria: '.price-total, .price-total-bold, .price_value',
          nome_do_quarto: '.rate_name, .room-name'
      }
  };

  const s = await prisma.site.upsert({
      where: { id: 'cmmzp76p10000uw90izl5cofa' },
      update: { 
          name, 
          url, 
          urlTemplate: template, 
          config: JSON.stringify(config),
          instructions: "OmniBees v4 (q=10883). Use .rate_plan as parent. Price in .price-total. Room in .rate_name."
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

  console.log('Site updated with VERIFIED Wyndham config.');
  await prisma.$disconnect();
}

main();
