const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function setStableConfig() {
  const siteId = 'cmmyaqq2h0000uwgwcltt6bnh'; // Hotel Nacional
  
  const manualConfig = {
    parentSelector: '.rate_plan',
    fields: {
      nome_do_quarto: '.rate_name, .accommodation-name, .room-name',
      valor_da_diaria: '.price-total-bold, .price_value, .total-value'
    }
  };

  await p.site.update({
    where: { id: siteId },
    data: {
      config: JSON.stringify(manualConfig),
      instructions: `
OmniBees v4 results. 
The container is '.rate_plan'.
- nome_do_quarto: Get the rate/room name from '.rate_name'.
- valor_da_diaria: Get the price from '.price-total-bold'.
Always wait for elements to render.
      `.trim()
    }
  });

  console.log('Site Hotel Nacional configurado com seletores Granulares (.rate_plan).');
}

setStableConfig().finally(() => p.$disconnect());
