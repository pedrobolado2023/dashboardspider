const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const sites = [
  { name: "Enjoy Solar das Águas", url: "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4768&hotel_folder=&q=8598" },
  { name: "Enjoy Olímpia Park Resort", url: "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4768&hotel_folder=&q=13494" },
  { name: "Wyndham", url: "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4169&hotel_folder=&q=14298" },
  { name: "Hot Beach Raízes", url: "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4169&hotel_folder=&q=13494" }, // User to verify if same q?
  { name: "Hot Beach Celebration", url: "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4169&hotel_folder=&q=9858" },
  { name: "Hot Beach Resort", url: "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4169&hotel_folder=&q=14298" }, // Verify q?
  { name: "Hot Beach Suites", url: "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4169&hotel_folder=&q=14298" }
];

async function main() {
  for (const s of sites) {
    const existing = await prisma.site.findFirst({ where: { name: s.name } });
    if (!existing) {
      console.log(`Adding ${s.name}...`);
      let urlTemplate = s.url;
      if (s.url.includes("book.omnibees.com")) {
        const baseUrl = s.url.split('&CheckIn=')[0].split('&CheckOut=')[0];
        urlTemplate = `${baseUrl}&CheckIn={checkin}&CheckOut={checkout}&version=4`;
      }
      await prisma.site.create({
        data: {
          name: s.name,
          url: s.url,
          urlTemplate,
          instructions: "OmniBees. Extraia o preco total.",
          config: "{}"
        }
      });
    } else {
      console.log(`${s.name} already exists.`);
    }
  }
}

main().finally(() => prisma.$disconnect());
