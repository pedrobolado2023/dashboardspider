import { chromium, Browser, Page } from "playwright";
import * as cheerio from "cheerio";
import { ScraperConfig } from "./gemini";

export interface ScrapingOptions {
    url: string;
    config?: ScraperConfig;
    proxy?: {
        server: string;
        username?: string;
        password?: string;
    };
}

export async function scrapeSite(options: ScrapingOptions) {
    const browser: Browser = await chromium.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu', '--memory-pressure-off'],
    });

    const context = await browser.newContext({
        proxy: options.proxy,
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        // Smaller viewport = less GPU/render work
        viewport: { width: 1024, height: 600 }
    });

    const page: Page = await context.newPage();

    // PERFORMANCE: Block all non-essential resources (images, fonts, media)
    // This alone reduces memory usage by ~60% per scrape
    await page.route('**/*', (route) => {
        const type = route.request().resourceType();
        if (['image', 'media', 'font', 'stylesheet'].includes(type)) {
            route.abort();
        } else {
            route.continue();
        }
    });

    try {
        await page.goto(options.url, { waitUntil: "domcontentloaded", timeout: 45000 });

        // Wait for price container to appear (JS-rendered)
        if (options.config?.parentSelector) {
            try {
                await page.waitForSelector(options.config.parentSelector, { timeout: 12000 });
            } catch (e) {
                // Container not found — site may have no availability
            }
        }
        
        // Reduced padding: 2s is enough since we blocked heavy resources
        await page.waitForTimeout(2000);

        const html = await page.content();

        // If no config provided, we just want the HTML for discovery
        if (!options.config) {
            await browser.close();
            return { html };
        }

        const $ = cheerio.load(html);
        const results: any[] = [];

        $(options.config.parentSelector).each((_, element) => {
            const item: any = {};
            const textContent = $(element).text();
            
            for (const [fieldName, selector] of Object.entries(options.config!.fields)) {
                const els = $(element).find(selector);
                let value: any = '';
                
                if (els.length > 1) {
                    value = els.map((_, el) => $(el).text().trim() || $(el).attr("src") || $(el).attr("href")).get();
                } else {
                    const el = els.first();
                    value = el.text().trim() || el.attr("src") || el.attr("href") || '';
                }

                // Smart Discovery for Price
                if ((fieldName === 'price' || fieldName === 'valor_da_diaria') && (!value || value === '0' || value === '0,00')) {
                    const match = textContent.match(/R\$\s?([0-9.,]+)/);
                    if (match) value = match[1];
                }

                item[fieldName] = value;
            }

            // Detect Sold Out status
            if (textContent.toLowerCase().includes('esgotado') || textContent.toLowerCase().includes('sold out')) {
                item.status = 'sold_out';
            }

            results.push(item);
        });

        await context.close();
        await browser.close();
        return { results };
    } catch (error) {
        await context.close().catch(() => {});
        await browser.close().catch(() => {});
        throw error;
    }
}
