const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function applyFinalFix() {
  const siteId = 'cmmyaqq2h0000uwgwcltt6bnh'; // Hotel Nacional
  
  const manualConfig = {
    parentSelector: '.accommodation-item',
    fields: {
      nome_do_quarto: '.accommodation-name',
      nome_tarifa: '.rate-name',
      valor_da_diaria: '.price-total-bold',
      centavos_da_diaria: '.price-total-bold' // Dash will parse full string
    }
  };

  await p.site.update({
    where: { id: siteId },
    data: {
      config: JSON.stringify(manualConfig),
      instructions: `
Página OmniBees resultados.
Cada '.accommodation-item' é um quarto.
- nome_do_quarto: '.accommodation-name'
- valor_da_diaria: '.price-total-bold'
Ignorar qualquer calendário de precos.
      `.trim()
    }
  });

  console.log('Site Hotel Nacional atualizado com seletores robustos.');
}

applyFinalFix().finally(() => p.$disconnect());
