# Documentação da Lógica do Scraper: Wyndham Olímpia Royal Hotels

Esta documentação serve como referência para manter o funcionamento do scraper do Wyndham no OmniBees (q=10883).

## 1. Estrutura da URL (OmniBees v4)

A URL utiliza o padrão `CheckIn=DDMMYYYY` e `CheckOut=DDMMYYYY`. Para maior estabilidade, adicionamos `&version=4` ao final.

**Template:**
`https://book.omnibees.com/hotelresults?c=6366&q=10883&currencyId=16&lang=pt-BR&NRooms=1&CheckIn={checkin}&CheckOut={checkout}&ad=1&ch=0&version=4`

## 2. Seletores CSS (Precisão)

Estes seletores foram verificados e estão funcionando para capturar os dados exatos:

- **Contêiner (Pai):** `.rate_plan` (Principal), `.product-item`.
- **Preço (Diária):** `.price-total-bold`, `.price_value`, `.total-value`.
- **Nome do Quarto/Tarifa:** `.rate_name`, `.room-name`.

## 3. Lógica de Otimização (Agilidade)

Para garantir rapidez e evitar bloqueios:

1. **Reutilização do Navegador:** O navegador (`chromium`) e o contexto são abertos apenas uma vez para todo o lote de 30 dias.
2. **Sincronização Paralela:** As datas são processadas em **lotes de 3** (`batchSize: 3`), abrindo 3 abas ao mesmo tempo. Isso reduz o tempo de 10 minutos para menos de 2 minutos.
3. **Esperas Inteligentes:** Em vez de tempos fixos longos, usamos `waitForSelector` com um timeout de 25s e um pequeno respiro de 3s para renderização final.

## 4. Como Rodar/Manter

O script principal é o `sync_wyndham_only.js`. 

- Para rodar manualmente: `node sync_wyndham_only.js`
- Logs de execução: `wyndham_sync.log`

> [!IMPORTANT]
> Se o OmniBees atualizar o layout, verifique primeiro se o `data-price` ou `data-room-name` na tag `.rate_plan` ainda estão lá. Eles são os seletores mais estáveis.
