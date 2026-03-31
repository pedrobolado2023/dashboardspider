const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function setUltimateConfig() {
  const siteId = 'cmmyaqq2h0000uwgwcltt6bnh'; // Hotel Nacional
  
  // By using a very broad parent, we capture ALL prices on the page.
  // The dashboard will then take Math.min() of all found values.
  const ultimateConfig = {
    parentSelector: '.product-item, .rooms-items-list, .accommodation-container',
    fields: {
      valor_da_diaria: '.price-total-bold, .price_value, .total-value'
    }
  };

  await p.site.update({
    where: { id: siteId },
    data: {
      config: JSON.stringify(ultimateConfig),
      instructions: `
OmniBees v4. 
Encontre todos os blocos de quartos e extraia o preco total.
O dashboard vai pegar o menor valor de todos os encontrados para garantir o 'a partir de'.
      `.trim()
    }
  });

  console.log('Site Hotel Nacional configurado para Captura Ampla (Mais robusto para OmniBees).');
}

setUltimateConfig().finally(() => p.$disconnect());
