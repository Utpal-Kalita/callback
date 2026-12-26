import { chromium } from 'playwright';

const BASE = process.env.BASE || 'https://callback.adzeo2.workers.dev';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();

const shots = [
  ['/', 'cb-landing-top', 0],
  ['/', 'cb-landing-mid', 900],
  ['/sim', 'cb-sim', 0],
  ['/dashboard', 'cb-dashboard', 0],
];

for (const [path, name, scroll] of shots) {
  await page.goto(BASE + path, { waitUntil: 'networkidle' });
  if (scroll) await page.evaluate((y) => window.scrollTo(0, y), scroll);
  await page.waitForTimeout(700);
  await page.screenshot({ path: `/downloads/${name}.png` });
  console.log('shot', name);
}

// exercise the simulator so the dashboard has a fresh, real thread to show
await page.goto(BASE + '/sim', { waitUntil: 'networkidle' });
await page.click('button[data-kind="voicemail"]');
await page.waitForTimeout(800);
await page.fill('#reply', 'Furnace is dead, no heat since last night, 75204. My mother is 82.');
await page.click('#sendReply');
await page.waitForTimeout(1200);
await page.screenshot({ path: '/downloads/cb-sim-thread.png' });
console.log('shot cb-sim-thread');

await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.screenshot({ path: '/downloads/cb-dashboard-filled.png' });
console.log('shot cb-dashboard-filled');

await browser.close();
