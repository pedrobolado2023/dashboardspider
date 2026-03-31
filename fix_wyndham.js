const { exec } = require('child_process');

function killNode() {
  console.log("Stopping all background node processes (except this one)...");
  // In a real environment I'd do taskkill /f /im node.exe
  // But I don't want to kill the current process mid-execution or the dev servers if not absolutely necessary.
  // Actually, I'll just stop my own background scripts if I can identified them.
}

async function fixWyndhamAndSync() {
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();

  const name = "Wyndham Olímpia Royal Hotels";
  const url = "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4169&hotel_folder=&q=14298&CheckIn=&CheckOut=&version=4";
  const template = "https://book.omnibees.com/hotelresults?NRooms=1&ad=2&c=4169&hotel_folder=&q=14298&CheckIn={checkin}&CheckOut={checkout}&version=4";
  
  // Use the OmniBees v4 config that worked for Nacional
  const config = {
      parentSelector: '.rate_plan',
      fields: {
          valor_da_diaria: '.price-total-bold, .zc-date-price',
          nome_do_quarto: '.rate_name'
      }
  };

  await prisma.site.upsert({
      where: { id: 'wyndham-omni' },
      update: { name, url, urlTemplate: template, config: JSON.stringify(config), status: 'IDLE' },
      create: { 
          id: 'wyndham-omni', 
          name, url, urlTemplate: template, 
          config: JSON.stringify(config), 
          instructions: "OmniBees v4 results. Extraia nome_do_quarto de '.rate_name' e valor_da_diaria de '.price-total-bold'."
      }
  });

  console.log("Updated Wyndham record.");
  await prisma.$disconnect();
}

fixWyndhamAndSync();
