const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function setManualConfig() {
  const siteId = 'cmmyaqq2h0000uwgwcltt6bnh'; // Hotel Nacional
  
  const manualConfig = {
    parentSelector: '.accommodation-item',
    fields: {
      nome_do_quarto: '.accommodation-name, .accommodation-title, .product-name',
      nome_tarifa: '.rate-name, .rate-title',
      valor_da_diaria: '.price-total-bold, .price-value, .total-value',
      centavos_da_diaria: '.price-total-bold .decimals, .centavos'
    }
  };

  await p.site.update({
    where: { id: siteId },
    data: {
      config: JSON.stringify(manualConfig),
      instructions: `
Página de resultados OmniBees. 
Cada quarto é um container '.accommodation-item'.
Extraia o nome do quarto, nome da tarifa e o preço total com desconto.
Ignorar calendário de preços do topo.
      `.trim()
    }
  });

  console.log('--- CONFIG MANUAL APLICADA ---');
  console.log('Site ID:', siteId);
  console.log('Config:', JSON.stringify(manualConfig, null, 2));

  await p.$disconnect();
}

setManualConfig();
