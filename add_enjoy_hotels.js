const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function addRequestedHotels() {
  const hotels = [
    {
      name: "Enjoy Solar das Águas",
      url: "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4768&hotel_folder=&q=8598",
      urlTemplate: "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4768&hotel_folder=&q=8598&CheckIn={checkin}&CheckOut={checkout}&version=4",
    },
    {
      name: "Enjoy Olímpia Park Resort",
      url: "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4768&hotel_folder=&q=13494",
      urlTemplate: "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4768&hotel_folder=&q=13494&CheckIn={checkin}&CheckOut={checkout}&version=4",
    }
  ];

  for (const h of hotels) {
    await p.site.upsert({
      where: { id: h.name.toLowerCase().replace(/\s/g, '-') }, // Deterministic ID for upsert
      update: h,
      create: { 
        ...h,
        id: h.name.toLowerCase().replace(/\s/g, '-'),
        instructions: "OmniBees v4 results. The container is '.rate_plan'. Extraia nome_do_quarto de '.rate_name' e valor_da_diaria de '.price-total-bold'."
      }
    });
    console.log(`Hotel ${h.name} adicionado.`);
  }

  await p.$disconnect();
}

addRequestedHotels();
