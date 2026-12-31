// Refreshes the phone screenshots in screens/ and screens/sm/ from the live apps.
//   npm i --no-save playwright sharp && npx playwright install chromium
//   node tools/capture-screens.mjs            (all)   |   node tools/capture-screens.mjs tsw magen
// Each entry: output name, live URL, optional `heading`: scroll until that section heading sits under the header.
// Output: screens/<name>.webp at 900x1854 and screens/sm/<name>.webp at 320x659. English, dark, cookies declined.
import { chromium } from "playwright";
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import path from "node:path";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "screens");
const SHOTS = [
  { key: "tsw",   name: "tsw-1",   url: "https://travelsafetywatch.com/" },
  { key: "tsw",   name: "tsw-2",   url: "https://travelsafetywatch.com/", heading: "The World Right Now" },
  { key: "tsw",   name: "tsw-3",   url: "https://travelsafetywatch.com/region/japan" },
  { key: "magen", name: "magen-1", url: "https://magenalert.com/" },
  { key: "magen", name: "magen-2", url: "https://magenalert.com/", heading: "Live Threat Environment" },
  { key: "magen", name: "magen-3", url: "https://magenalert.com/region/london" }, // /alerts is empty on quiet days
];

const want = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 450, height: 927 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark", locale: "en-GB" });
await ctx.addInitScript(() => { try { localStorage.setItem("theme", "dark"); } catch {} });
for (const s of SHOTS.filter(s => !want.length || want.includes(s.key) || want.includes(s.name))) {
  const page = await ctx.newPage();
  await page.goto(s.url, { waitUntil: "load" });
  await page.waitForTimeout(5000);
  await page.getByRole("button", { name: /^(decline|reject|no thanks)/i }).first().click({ timeout: 2000 }).catch(() => {});
  await page.addStyleTag({ content: ".alerts-mobile-banner{display:none!important}" });
  if (s.heading) {
    const top = await page.getByRole("heading", { name: s.heading }).first().evaluate(h => h.getBoundingClientRect().top + scrollY);
    await page.evaluate(y => scrollTo({ top: y - 78, behavior: "instant" }), top);
    await page.waitForTimeout(7000); // the map background loads last
  }
  const png = await page.screenshot();
  await sharp(png).resize(900, 1854).webp({ quality: 80 }).toFile(path.join(OUT, `${s.name}.webp`));
  await sharp(png).resize(320, 659).webp({ quality: 78 }).toFile(path.join(OUT, "sm", `${s.name}.webp`));
  console.log("wrote", `${s.name}.webp`);
  await page.close();
}
await browser.close();
