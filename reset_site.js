const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function resetToGeminiWithBetterPrompt() {
  const siteId = 'cmmyaqq2h0000uwgwcltt6bnh'; // Hotel Nacional
  
  await p.site.update({
    where: { id: siteId },
    data: {
      config: '{}', // Reset for rediscovery
      instructions: `
Página de resultados OmniBees do Hotel Nacional.
A página contém uma LISTA DE QUARTOS disponíveis para a data pesquisada.

Extraia apenas:
- nome_do_quarto: O nome do tipo de quarto.
- valor_da_diaria: O preço por noite (remova o símbolo R$ e os centavos para este campo).
- centavos_da_diaria: Os centavos do preço (o número após a vírgula).

Dica de localização: Cada quarto tem um container próprio.
NÃO use seletores do calendário do topo (aqueles com classes de datas).
Use os seletores dos resultados da lista de quartos no centro da página.
      `.trim()
    }
  });

  console.log('Site Hotel Nacional resetado para redescobrimento assistido pelo Gemini.');
}

resetToGeminiWithBetterPrompt().finally(() => p.$disconnect());
