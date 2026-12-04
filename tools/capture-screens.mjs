// Refreshes the phone screenshots in screens/ from the live apps.
//   npm i --no-save playwright sharp && npx playwright install chromium
//   node tools/capture-screens.mjs            (all)   |   node tools/capture-screens.mjs tsw magen
// Each entry: output name, live URL, optional steps. A step is {click:"css or text=..."} or {wait:ms}.
// Output: screens/<name>.webp at 476x952 (the size the hub expects). Edit SHOTS to match the apps.
import { chromium } from "playwright";
import sharp from "sharp";
import { fileURLToPath } from "node:url";
import path from "node:path";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "screens");
const SHOTS = [
  { key: "tsw",   name: "tsw-1",   url: "https://travelsafetywatch.com/" },
  { key: "tsw",   name: "tsw-2",   url: "https://travelsafetywatch.com/", steps: [{ click: "text=Destinations" }] },
  { key: "tsw",   name: "tsw-3",   url: "https://travelsafetywatch.com/", steps: [{ click: "text=Alerts" }] },
  { key: "magen", name: "magen-1", url: "https://magenalert.com/" },
  { key: "magen", name: "magen-2", url: "https://magenalert.com/", steps: [{ click: "text=Live" }] },
  { key: "magen", name: "magen-3", url: "https://magenalert.com/", steps: [{ click: "text=My places" }] },
];

const want = process.argv.slice(2);
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 238, height: 476 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
for (const s of SHOTS.filter(s => !want.length || want.includes(s.key) || want.includes(s.name))) {
  const page = await ctx.newPage();
  await page.goto(s.url, { waitUntil: "networkidle" });
  for (const st of s.steps ?? []) {
    if (st.click) await page.click(st.click, { timeout: 8000 }).catch(() => console.warn(`  ! ${s.name}: could not click ${st.click} (edit SHOTS)`));
    await page.waitForTimeout(st.wait ?? 1200);
  }
  await page.waitForTimeout(1500);
  const png = await page.screenshot();
  await sharp(png).resize(476, 952).webp({ quality: 82 }).toFile(path.join(OUT, `${s.name}.webp`));
  console.log("wrote", `${s.name}.webp`);
  await page.close();
}
await browser.close();
