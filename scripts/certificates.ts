/**
 * Creates the link-preview picture of every recognition certificate:
 * public/certificates/<period>/<id>.jpg (1600×900), used as og:image on /featured/<period>/<id>.
 *
 * The pictures are drawn by the site itself (the same canvas code as the "تحميل صورة" button), so
 * they always match the certificate people download.
 *
 *   1. bun run dev                       (or any running copy of the site)
 *   2. bun run certificates              (SITE=http://localhost:3000 by default)
 *
 * It also rewrites public/sitemap.xml, so every month and certificate page is listed for search
 * engines. Existing pictures are kept; pass --force to redraw them. Needs Chrome or Chromium: set CHROME_PATH
 * if it is not found automatically.
 */
import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";
import { featuredMonths } from "../src/data/featured";
import { siteUrl } from "../src/data/site";

const site = (process.env["SITE"] ?? "http://localhost:3000").replace(/\/$/, "");
const force = process.argv.includes("--force");
const out = path.resolve(import.meta.dir, "../public/certificates");

const exists = (p: string) =>
  access(p).then(
    () => true,
    () => false,
  );

const browser = await chromium.launch({
  ...(process.env["CHROME_PATH"]
    ? { executablePath: process.env["CHROME_PATH"] }
    : { channel: "chrome" }),
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
let made = 0;
for (const month of featuredMonths) {
  await mkdir(path.join(out, month.period), { recursive: true });
  for (const person of month.people) {
    const file = path.join(out, month.period, `${person.id}.jpg`);
    if (!force && (await exists(file))) continue;
    await page.goto(`${site}/featured/${month.period}/${person.id}`, { waitUntil: "networkidle" });
    await page.waitForFunction(
      () => {
        const c = document.querySelector<HTMLCanvasElement>("[role=dialog] canvas");
        return !!c && !c.classList.contains("invisible") && c.width > 0;
      },
      undefined,
      { timeout: 20_000 },
    );
    const dataUrl = await page.evaluate(() => {
      const src = document.querySelector<HTMLCanvasElement>("[role=dialog] canvas")!;
      const c = document.createElement("canvas");
      c.width = 1600;
      c.height = 900;
      c.getContext("2d")!.drawImage(src, 0, 0, 1600, 900);
      return c.toDataURL("image/jpeg", 0.86);
    });
    await writeFile(file, Buffer.from(dataUrl.split(",")[1]!, "base64"));
    made++;
    console.log(`✓ ${month.period}/${person.id}  ${person.name}`);
  }
}
await browser.close();

// Sitemap: the public pages, every recognition month and every certificate.
const paths = ["/", "/about", "/projects", "/partners", "/structure", "/featured"];
for (const month of featuredMonths) {
  paths.push(`/featured/${month.period}`);
  for (const p of month.people) paths.push(`/featured/${month.period}/${p.id}`);
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${siteUrl}${p}</loc></url>`).join("\n")}
</urlset>
`;
await writeFile(path.resolve(import.meta.dir, "../public/sitemap.xml"), sitemap);
console.log(`sitemap.xml: ${paths.length} addresses`);
console.log(made ? `${made} picture(s) written to public/certificates` : "Nothing to do.");
