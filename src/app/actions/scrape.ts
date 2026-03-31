"use server";

import { prisma } from "@/lib/prisma";
import { scrapeSite } from "@/lib/scraper";
import { detectSiteStructure, simplifyHtml, ScraperConfig } from "@/lib/gemini";
import { revalidatePath } from "next/cache";
import { createLog } from "./logs";

export async function runScraper(siteId: string, targetDate?: Date) {
    const site = await prisma.site.findUnique({
        where: { id: siteId },
    });

    if (!site) throw new Error("Site not found");

    const geminiKeyConfig = await prisma.appConfig.findUnique({
        where: { key: "GEMINI_API_KEY" },
    });

    const apiKey = geminiKeyConfig?.value || process.env.GEMINI_API_KEY;

    if (!apiKey) {
        await createLog({ type: 'ERROR', message: `Falha: API Key do Gemini não configurada no banco ou no .env.`, siteId });
        throw new Error("Gemini API Key not configured");
    }

    await prisma.site.update({
        where: { id: siteId },
        data: { status: "RUNNING" },
    });

    const dateStr = targetDate ? targetDate.toISOString().split('T')[0] : 'atual';
    await createLog({ type: 'INFO', message: `Iniciando extração (${dateStr}) para o alvo: ${site.name}`, siteId });

    try {
        let config: ScraperConfig = JSON.parse(site.config);

        // Replace URL template if targetDate provided
        let targetUrl = site.url;
        if (targetDate && site.urlTemplate) {
            const nextDay = new Date(targetDate);
            nextDay.setDate(nextDay.getDate() + 1);
            
            const formatDate = (date: Date) => {
                const d = date.getDate().toString().padStart(2, '0');
                const m = (date.getMonth() + 1).toString().padStart(2, '0');
                const y = date.getFullYear().toString();
                return { iso: `${y}-${m}-${d}`, ddmmyyyy: `${d}${m}${y}` };
            };

            const inDate = formatDate(targetDate);
            const outDate = formatDate(nextDay);
            
            targetUrl = site.urlTemplate
                .replace(/{checkin}/g, inDate.ddmmyyyy) // Default to DDMMYYYY for hotel engines
                .replace(/{checkout}/g, outDate.ddmmyyyy)
                .replace(/{checkin_iso}/g, inDate.iso)
                .replace(/{checkout_iso}/g, outDate.iso)
                .replace(/{data_entrada}/g, inDate.ddmmyyyy)
                .replace(/{data_saida}/g, outDate.ddmmyyyy);
        }

        const proxy = site.proxyHost ? {
            server: `${site.proxyHost}:${site.proxyPort || '80'}`,
            username: site.proxyUser || undefined,
            password: site.proxyPass || undefined,
        } : undefined;

        // If config is empty or invalid, discover structure
        if (!config || !config.parentSelector) {
            await createLog({ type: 'GEMINI', message: `Analisando estrutura do site via Gemini AI...`, siteId });
            const { html } = await scrapeSite({ url: targetUrl, proxy });
            if (!html) throw new Error("Could not fetch site content");

            const cleanHtml = simplifyHtml(html);
            await createLog({ type: 'GEMINI', message: `Instruções enviadas: "${site.instructions}"`, siteId });
            config = await detectSiteStructure(cleanHtml, site.instructions, apiKey!);

            await prisma.site.update({
                where: { id: siteId },
                data: { config: JSON.stringify(config) },
            });
            await createLog({ type: 'GEMINI', message: `Estrutura detectada e salva com sucesso.`, siteId });
        }

        // Run actual extraction
        await createLog({ type: 'INFO', message: `Executando extração de dados via Playwright Engine...`, siteId });
        const { results } = await scrapeSite({ url: targetUrl, config, proxy });

        if (results) {
            await prisma.extraction.create({
                data: {
                    siteId,
                    data: JSON.stringify(results),
                    forDate: targetDate || null,
                },
            });
        }

        await prisma.site.update({
            where: { id: siteId },
            data: {
                status: "COMPLETED",
                lastRun: new Date()
            },
        });

        await createLog({ type: 'INFO', message: `Extração finalizada com sucesso. ${results?.length || 0} registros obtidos.`, siteId });

        revalidatePath("/");
        revalidatePath("/extractions");
        revalidatePath("/ai-logs");
        return { success: true, results };
    } catch (error: any) {
        await prisma.site.update({
            where: { id: siteId },
            data: { status: "FAILED" },
        });
        await createLog({ type: 'ERROR', message: `Erro na extração: ${error.message || "Desconhecido"}`, siteId });
        throw error;
    }
}

export async function addSite(
    name: string,
    url: string,
    instructions?: string,
    proxy?: { host?: string, port?: string, user?: string, pass?: string },
    urlTemplate?: string
) {
    const site = await prisma.site.create({
        data: {
            name,
            url,
            urlTemplate,
            instructions: instructions || undefined,
            proxyHost: proxy?.host,
            proxyPort: proxy?.port,
            proxyUser: proxy?.user,
            proxyPass: proxy?.pass,
        },
    });
    revalidatePath("/");
    return site;
}

export async function bulkAddSites(
    urls: string[],
    instructions?: string,
    proxy?: { host?: string, port?: string, user?: string, pass?: string }
) {
    const data = urls.map(url => {
        // Simple name from URL: https://example.com/foo -> Example
        let name = "Site";
        try {
            const domain = new URL(url).hostname;
            name = domain.replace('www.', '').split('.')[0];
            name = name.charAt(0).toUpperCase() + name.slice(1);
        } catch (e) { }

        return {
            name,
            url,
            instructions: instructions || undefined,
            proxyHost: proxy?.host,
            proxyPort: proxy?.port,
            proxyUser: proxy?.user,
            proxyPass: proxy?.pass,
        };
    });

    const result = await prisma.site.createMany({
        data,
    });

    revalidatePath("/");
    return result;
}

export async function updateSite(
    id: string,
    data: {
        name?: string,
        url?: string,
        instructions?: string,
        proxyHost?: string,
        proxyPort?: string,
        proxyUser?: string,
        proxyPass?: string
    }
) {
    // If instructions change, clear config to force re-detection
    const updateData: any = { ...data };
    if (data.instructions) {
        updateData.config = "{}";
    }

    const site = await prisma.site.update({
        where: { id },
        data: updateData,
    });
    revalidatePath("/");
    revalidatePath("/sites");
    return site;
}

export async function deleteSite(id: string) {
    // Delete related extractions first
    await prisma.extraction.deleteMany({
        where: { siteId: id }
    });
    // Delete logs
    await prisma.log.deleteMany({
        where: { siteId: id }
    });

    const result = await prisma.site.delete({
        where: { id }
    });
    revalidatePath("/");
    revalidatePath("/sites");
    return result;
}

export async function runCalendarBatch(siteId: string, days: number = 7, startDate?: Date) {
    const results = [];
    const baseDate = startDate ? new Date(startDate) : new Date();
    const finalDays = Math.min(days, 31);
    
    for (let i = 0; i < finalDays; i++) {
        const targetDate = new Date(baseDate);
        targetDate.setDate(baseDate.getDate() + i);
        
        try {
            const result = await runScraper(siteId, targetDate);
            results.push(result);
            // Polite delay: reduces CPU spikes and proxy pressure
            await new Promise(resolve => setTimeout(resolve, 3000));
        } catch (e) {
            console.error(`Failed to scrape date ${targetDate}:`, e);
        }
    }
    
    revalidatePath("/extractions");
    return { success: true, count: results.length };
}

export async function updateAppConfig(key: string, value: string) {
    const config = await prisma.appConfig.upsert({
        where: { key },
        update: { value },
        create: { key, value },
    });
    return config;
}

// --- QUEUE SYSTEM ---
type ScrapeTask = { siteId: string; days: number; startDate?: Date };
const scrapeQueue: ScrapeTask[] = [];
let isProcessingQueue = false;

export async function queueCalendarBatch(siteId: string, days: number = 7, startDate?: Date) {
    scrapeQueue.push({ siteId, days, startDate });
    await prisma.site.update({ where: { id: siteId }, data: { status: 'PENDING' } });
    revalidatePath("/");
    revalidatePath("/sites");
    
    if (!isProcessingQueue) {
        processQueue();
    }
    return { success: true, queued: true };
}

async function processQueue() {
    isProcessingQueue = true;
    const CONCURRENCY = 2; // 2 parallel browsers — balanced speed vs. RAM usage

    const worker = async () => {
        while (scrapeQueue.length > 0) {
            const task = scrapeQueue.shift();
            if (task) {
                try {
                    await runCalendarBatch(task.siteId, task.days, task.startDate);
                } catch (e) {
                    console.error("Queue task failed:", e);
                    // Ensure the site is not left in a RUNNING/PENDING state on failure
                    await prisma.site.update({ where: { id: task.siteId }, data: { status: 'FAILED' } });
                }
            }
        }
    };

    // Start parallel workers
    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
    
    isProcessingQueue = false;
}
