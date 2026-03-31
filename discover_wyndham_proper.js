const { chromium } = require('playwright');
const { GoogleGenAI } = require("@google/genai");
const fs = require('fs');

async function main() {
  const apiKey = "AIzaSyC44Aulw8mQ9SgtLIs_N_nk3NXAHQ5sMe0";
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  const url = "https://book.omnibees.com/hotelresults?c=6366&q=10883&currencyId=16&lang=pt-BR&NRooms=1&CheckIn=27032026&CheckOut=28032026&ad=1&ch=0";
  
  console.log(`Navigating to ${url}...`);
  await page.goto(url, { waitUntil: 'load', timeout: 90000 });
  await page.waitForTimeout(15000); 
  
  const html = await page.content();
  fs.writeFileSync('wyndham_proper_debug.html', html);
  
  const simplifyHtml = (h) => h.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gm, '').replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gm, '').slice(0, 20000);
  
  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Analise este HTML do hotel Wyndham e retorne um JSON com os seletores para nome do quarto e o valor total (que deve ser por volta de 749,00 para este exemplo). 
  JSON esperado: { "parentSelector": "...", "fields": { "valor_da_diaria": "...", "nome_do_quarto": "..." } }
  HTML: ${simplifyHtml(html)}`;
  
  console.log("Analyzing with Gemini...");
  const model = ai.getGenerativeModel({ model: "gemini-1.5-flash" });
  const result = await model.generateContent(prompt);
  const response = await result.response;
  console.log("Gemini Result:", response.text());
  
  await browser.close();
}

main();
