/**
 * Export an HTML landing page to a 16:9 PDF.
 *
 * Usage:
 *   node scripts/export-pdf.js <input.html> [output.pdf]
 *
 * If output is omitted, replaces .html with .pdf in the same directory.
 */

const puppeteer = require("puppeteer");
const path = require("path");

const args = process.argv.slice(2);
if (args.length < 1) {
  console.error("Usage: node export-pdf.js <input.html> [output.pdf]");
  process.exit(1);
}

const inputPath = path.resolve(args[0]);
const outputPath = args[1]
  ? path.resolve(args[1])
  : inputPath.replace(/\.html?$/i, ".pdf");

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  // Match viewport to 16:9 page size (96 DPI)
  await page.setViewport({ width: 1536, height: 864, deviceScaleFactor: 1 });

  await page.goto(`file://${inputPath}`, { waitUntil: "networkidle0" });

  await page.pdf({
    path: outputPath,
    width: "16in",
    height: "9in",
    landscape: false,
    printBackground: true,
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
    preferCSSPageSize: true,
  });

  console.log(`PDF saved to ${outputPath}`);
  await browser.close();
})();
