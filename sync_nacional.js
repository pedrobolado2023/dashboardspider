const fs = require('fs');
const path = require('path');
if (fs.existsSync('.env')) {
  fs.readFileSync('.env', 'utf8').split('\n').forEach(line => {
    const [k, v] = line.split('=');
    if (k && v) process.env[k.trim()] = v.trim().replace(/^"|"$/g, '');
  });
}
const logFile = path.join(__dirname, 'nacional_sync.log');
function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}\n`;
  console.log(msg);
  fs.appendFileSync(logFile, line);
}

const { PrismaClient } = require('@prisma/client');
const { chromium } = require('playwright');
const { GoogleGenAI } = require("@google/genai");

const prisma = new PrismaClient();
const apiKey = process.env.GEMINI_API_KEY || "AIzaSyC44Aulw8mQ9SgtLIs_N_nk3NXAHQ5sMe0";

function simplifyHtml(html) {
  return html.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gm, '')
             .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gm, '')
             .replace(/<svg\b[^>]*>([\s\S]*?)<\/svg>/gm, '')
             .replace(/\s(style|onclick|on\w+)="[^"]*"/gi, "");
}

const OMNIBEES_V4_CONFIG = {
    parentSelector: '.rate_plan',
    fields: {
        valor_da_diaria: '.price-total-bold',
        nome_do_quarto: '.rate_name'
    }
};

async function detectSiteStructure(html, instructions) {
  // Try Gemini
  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Analise este HTML de um hotel e retorne um JSON:
    { "parentSelector": "...", "fields": { "valor_da_diaria": "..." } }
    Instrucoes: ${instructions}
    HTML: ${html.slice(0, 20000)}`;
  
  try {
    const result = await ai.getGenerativeModel({ model: "gemini-1.5-flash" }).generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON in AI response.");
    return JSON.parse(match[0]);
  } catch(err) {
    log(`[GEMINI ERROR]: ${err.message}. Falling back to default OmniBees v4 config.`);
    return OMNIBEES_V4_CONFIG;
  }
}

function toNum(v) {
  if (!v) return -1;
  const clean = String(v).replace(/\./g, "").replace(",", ".");
  const n = parseFloat(clean.replace(/[^\d.]/g, ""));
  return isNaN(n) ? -1 : n;
}

async function scrapeDate(site, targetDate) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36" });
  const page = await context.newPage();
  
  const d = targetDate.getDate().toString().padStart(2, '0');
  const m = (targetDate.getMonth() + 1).toString().padStart(2, '0');
  const y = targetDate.getFullYear().toString();
  const nextD = new Date(targetDate);
  nextD.setDate(nextD.getDate() + 1);
  const nd = nextD.getDate().toString().padStart(2, '0');
  const nm = (nextD.getMonth() + 1).toString().padStart(2, '0');
  const ny = nextD.getFullYear().toString();

  let url = site.urlTemplate || site.url;
  url = url.replace(/{checkin}/g, `${d}${m}${y}`).replace(/{checkout}/g, `${nd}${nm}${ny}`);

  log(`[${site.name}] Navigating to: ${url}`);
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 90000 });
    log(`[${site.name}] Page loaded, waiting 8s for JS...`);
    await page.waitForTimeout(8000); 
    
    let config = {};
    try { config = JSON.parse(site.config || '{}'); } catch(e) {}
    
    if (!config.parentSelector || config.parentSelector === "{}") {
        log(`[${site.name}] Discovering structure...`);
        const html = await page.content();
        config = await detectSiteStructure(simplifyHtml(html), site.instructions);
        await prisma.site.update({ where: { id: site.id }, data: { config: JSON.stringify(config) } });
    }

    const results = [];
    const parents = await page.locator(config.parentSelector).all();
    for (const parent of parents) {
        try {
            const priceText = await parent.locator(config.fields.valor_da_diaria).first().innerText();
            const roomName = await parent.locator('.rate_name, .room-name, .product-name').first().innerText().catch(() => "Quarto");
            if (priceText) results.push({ valor_da_diaria: priceText, nome_do_quarto: roomName });
        } catch(e) {}
    }

    if (results.length > 0) {
        await prisma.extraction.create({
            data: { siteId: site.id, data: JSON.stringify(results), forDate: targetDate }
        });
        log(`- Success: ${results.length} items for ${d}/${m}/${y}`);
    } else {
        log(`- Empty results for ${d}/${m}/${y}`);
    }
  } catch(e) {
    log(`- Error: ${e.message}`);
  } finally {
    await browser.close();
  }
}

async function main() {
  const site = await prisma.site.findFirst({
    where: { name: { contains: 'Nacional' } }
  });

  if (!site) {
    console.error("Hotel Nacional não encontrado no banco.");
    return;
  }

  log(`\n=== SYNCING NACIONAL: ${site.name} ===`);
  const today = new Date();
  today.setHours(0,0,0,0);

  // Run for 30 days
  const daysToScrape = 30; 
  for (let i = 0; i < daysToScrape; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    await scrapeDate(site, date);
    await new Promise(r => setTimeout(r, 1000));
  }
}

main().finally(() => prisma.$disconnect());
