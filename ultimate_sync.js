const fs = require('fs');
const path = require('path');
if (fs.existsSync('.env')) {
  fs.readFileSync('.env', 'utf8').split('\n').forEach(line => {
    const [k, v] = line.split('=');
    if (k && v) process.env[k.trim()] = v.trim().replace(/^"|"$/g, '');
  });
}
const logFile = path.join(__dirname, 'ultimate_sync_raw.log');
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

const USER_AGENTS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:123.0) Gecko/20100101 Firefox/123.0",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_3_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.3.1 Mobile/15E148 Safari/604.1"
];

function getRandomUA() {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
}

async function randomWait(min, max) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(r => setTimeout(r, ms));
}

function simplifyHtml(html) {
  return html.replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gm, '')
             .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gm, '')
             .replace(/<svg\b[^>]*>([\s\S]*?)<\/svg>/gm, '')
             .replace(/\s(style|onclick|on\w+)="[^"]*"/gi, "");
}

async function detectSiteStructure(html, instructions) {
  const ai = new GoogleGenAI({ apiKey });
  const prompt = `Analise este HTML de um hotel e retorne um JSON:
    { "parentSelector": "...", "fields": { "valor_da_diaria": "..." } }
    Instrucoes: ${instructions}
    HTML: ${html.slice(0, 20000)}`;
  
  try {
    const result = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }]
    });
    
    // In @google/genai 1.44+, result.text is the final getter
    const text = result.text || "";
    
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON in AI response. Text: " + text.slice(0, 100));
    log(`[GEMINI] Result: ${match[0]}`);
    return JSON.parse(match[0]);
  } catch(err) {
    log(`[GEMINI ERROR]: ${err.message}`);
    throw err;
  }
}

function toNum(v) {
  if (!v) return -1;
  const clean = String(v).replace(/\./g, "").replace(",", ".");
  const n = parseFloat(clean.replace(/[^\d.]/g, ""));
  return isNaN(n) ? -1 : n;
}

async function scrapeDate(site, targetDate, context) {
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
  if (url.includes("omnibees.com") && !url.includes("version=4")) url += "&version=4";
  
  url = url.replace(/{checkin}/g, `${d}${m}${y}`).replace(/{checkout}/g, `${nd}${nm}${ny}`);
  
  // Ensure we are searching for 2 adults as requested
  if (!url.includes('ad=2')) {
      url = url.replace(/ad=\d/g, 'ad=2');
      if (!url.includes('ad=2')) url += '&ad=2';
  }

  log(`[${site.name}] Syncing date ${d}/${m}/${y}...`);
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 90000 }).catch(() => log(`- Warning: Page load timeout for ${d}/${m}`));
    
    // Wait for content (Omnibees can be slow)
    try {
        await page.waitForSelector('.rate_plan, .product-item, .accommodation-container, .room-item', { timeout: 25000 });
    } catch(e) {}
    await page.waitForTimeout(5000); 

    let config = {};
    try { 
      config = JSON.parse(site.config || '{}'); 
    } catch(e) { log(`- Error parsing config: ${e.message}`); }
    
    const shouldDiscover = !config.parentSelector || config.parentSelector === "null";
    if (shouldDiscover) {
        log(`- Triggering Gemini detection...`);
        const html = await page.content();
        try {
            config = await detectSiteStructure(simplifyHtml(html), site.instructions);
            await prisma.site.update({ where: { id: site.id }, data: { config: JSON.stringify(config) } });
            site.config = JSON.stringify(config);
        } catch(geminiErr) {
            log(`- Gemini fallback applied.`);
            config = {
                parentSelector: '.rate_plan, .product-item, .room-item',
                fields: { valor_da_diaria: '.price-total-bold, .price_value, .total-value' }
            };
        }
    }

    const results = [];
    const parents = await page.locator(config.parentSelector || '.rate_plan, .product-item').all();
    for (const parent of parents) {
        try {
            // Try attributes first (v4)
            const dPrice = await parent.getAttribute('data-price');
            const dRate = await parent.getAttribute('data-rate-name') || "";
            const dRoom = await parent.getAttribute('data-room-name') || "Quarto";

            // Length of Stay (LOS) / Minimum Stay check
            const isRestricted = await parent.locator('button.room-btn-los-restricted').count() > 0;
            const containerText = await parent.innerText().catch(() => "");
            const hasMinStayText = containerText.includes("Mínimo") || containerText.includes("Noites!");

            // Capture Discount Incentive (e.g. 20%)
            const incentive = await parent.locator('.incentive_value').first().innerText().catch(() => null);

            const rateNameText = dRate.toLowerCase();
            const isBaseRate = rateNameText.includes("tarifa base") && rateNameText.includes("café da manhã");

            if (dPrice && dPrice !== '0') {
               results.push({ 
                   valor_da_diaria: dPrice, 
                   nome_do_quarto: `${dRoom} (${dRate})`,
                   isBaseRate,
                   restricted: isRestricted || hasMinStayText,
                   incentive: incentive ? incentive.trim() : null
               });
               continue;
            }
            // Fallback to text
            const priceText = await parent.locator(config.fields?.valor_da_diaria || '.price-total-bold, .price_value').first().innerText();
            if (priceText) results.push({ valor_da_diaria: priceText, nome_do_quarto: "Quarto" });
        } catch(e) {}
    }

    // Precision Filter for Wyndham
    let finalResults = results;
    if (site.name.toLowerCase().includes("wyndham")) {
        const baseRates = results.filter(r => r.isBaseRate);
        if (baseRates.length > 0) finalResults = baseRates;
    }

    if (finalResults.length > 0) {
        await prisma.extraction.create({
            data: { siteId: site.id, data: JSON.stringify(finalResults), forDate: targetDate }
        });
        const prices = finalResults.map(r=>toNum(r.valor_da_diaria)).filter(n=>n>0);
        const minPrice = prices.length > 0 ? Math.min(...prices) : 0;
        log(`- Success: ${finalResults.length} items. Min price: ${minPrice}`);
    } else {
        // Explicitly mark as Sold Out for the UI
        await prisma.extraction.create({
            data: { 
                siteId: site.id, 
                data: JSON.stringify([{ status: "sold_out" }]), 
                forDate: targetDate 
            }
        });
        log(`- No results (Marked as Sold Out) for ${d}/${m}/${y}`);
    }
  } finally {
    await page.close();
  }
}

async function main() {
  const sites = await prisma.site.findMany();
  const today = new Date();
  today.setHours(0,0,0,0);

  const browser = await chromium.launch({ headless: true });

  for (const site of sites) {
    if (site.name.includes("q-aura")) continue;
    log(`\n=== SYNCING HOTEL: ${site.name} ===`);
    
    // New Context with random UA for each hotel
    const context = await browser.newContext({ userAgent: getRandomUA() });
    
    const daysToSync = 30;
    const batchSize = 2; // Process 2 dates at a time for safety
    
    for (let i = 0; i < daysToSync; i += batchSize) {
        const promises = [];
        for (let j = 0; j < batchSize && (i + j) < daysToSync; j++) {
            const date = new Date(today);
            date.setDate(today.getDate() + (i + j));
            promises.push(scrapeDate(site, date, context));
        }
        await Promise.all(promises);
        
        // Random wait between batches (2s to 5s)
        await randomWait(2000, 5000);
    }
    
    await context.close();
    log(`=== COMPLETED HOTEL: ${site.name}. Cooling down proxy... ===`);
    // Random wait between hotels (10s to 20s)
    await randomWait(10000, 20000);
  }

  await browser.close();
  log(`\n=== ALL HOTELS SYNCED SUCCESSFULLY ===`);
}

main().finally(() => prisma.$disconnect());
