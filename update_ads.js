const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const sites = await prisma.site.findMany();
  for (const site of sites) {
    let updatedUrl = (site.url || "").replace(/ad=1/g, "ad=2");
    let updatedTemplate = (site.urlTemplate || "").replace(/ad=1/g, "ad=2");
    
    // Ensure ad=2 exists if it was missing entirely
    if (!updatedUrl.includes("ad=")) updatedUrl += "&ad=2";
    if (updatedTemplate && !updatedTemplate.includes("ad=")) updatedTemplate += "&ad=2";

    await prisma.site.update({
      where: { id: site.id },
      data: { url: updatedUrl, urlTemplate: updatedTemplate }
    });
    console.log(`Updated site: ${site.name}`);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
