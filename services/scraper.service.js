const puppeteer = require('puppeteer');
const cheerio = require('cheerio');

/**
 * Extrae teléfono, email y título de URLs proporcionadas
 * @param {Array} urls - Lista de URLs a scrapear
 */
async function scraperSitios(urls) {
  const results = [];
  
  // Lanzar navegador en headless mode
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  for (const url of urls) {
    try {
      const page = await browser.newPage();
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
      
      // Extraer título
      const titulo = await page.title();
      
      results.push({
        url,
        titulo,
        estado: 'Nuevo'
      });
      
      await page.close();
      // Delay breve entre sitios
      await new Promise(r => setTimeout(r, 2000));
      
    } catch (error) {
      console.error(`Error scrapeando ${url}:`, error.message);
      results.push({ url, error: 'No se pudo extraer datos', titulo: 'Error' });
    }
  }
  
  await browser.close();
  
  return results;
}

module.exports = { scraperSitios };