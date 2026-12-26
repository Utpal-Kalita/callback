import { chromium } from 'playwright';
import fs from 'fs';

const BASE = process.env.BASE || 'https://callback.adzeo2.workers.dev';
const DIR = '/tmp/cbframes';
fs.rmSync(DIR, { recursive: true, force: true });
fs.mkdirSync(DIR, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const t0 = Date.now();
const frames = [];
let capturing = true;

async function captureLoop() {
  while (capturing) {
    const ts = Date.now() - t0;
    const file = `${DIR}/f${String(frames.length).padStart(5, '0')}.png`;
    try {
      await page.screenshot({ path: file });
      frames.push({ file, ts });
    } catch (e) {}
    await sleep(170);
  }
}
const loopPromise = captureLoop();

const caps = [];
function caption(text) {
  caps.push({ start: Date.now() - t0, text });
}
async function hold(text, ms) {
  caption(text);
  await sleep(ms);
}

const card = (title, sub, foot) => `<!doctype html><html><head><meta charset="utf-8"><style>
  html,body{height:100%;margin:0;background:#fbfaf7;color:#14161a;
    font-family:ui-sans-serif,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
    display:flex;align-items:center;justify-content:center}
  .box{max-width:900px;padding:0 60px}
  .eyebrow{font-size:15px;letter-spacing:.16em;text-transform:uppercase;color:#8a2c08;font-weight:600;margin:0 0 26px}
  h1{font-size:64px;line-height:1.02;letter-spacing:-.035em;margin:0 0 26px;font-weight:660}
  p{font-size:22px;line-height:1.45;color:#3a4149;margin:0 0 14px;max-width:44ch}
  .foot{font-size:15px;color:#6b7280;margin-top:34px;border-top:1px solid #e4e0da;padding-top:18px}
</style></head><body><div class="box">
  ${title}
  <div class="foot">${foot}</div>
</div></body></html>`;

// 1. title card
await page.setContent(card(
  `<p class="eyebrow">CallBack · simulated prototype</p>
   <h1>A missed call<br>is a lost job.</h1>
   <p>Missed-call follow-up for owner-operated HVAC companies. Every call and text in this demo is simulated.</p>`,
  '', 'Built by Utpal Kalita · December 2026'
), { waitUntil: 'load' });
await hold('CallBack: missed-call follow-up for HVAC contractors. This is a simulated prototype.', 6000);

// 2. landing hero
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await sleep(400);
await hold('A homeowner calls about a dead furnace. Nobody picks up, because the owner is on a roof.', 5500);
await page.mouse.wheel(0, 520);
await hold('The homeowner does not leave a voicemail. They call the next company in the search results.', 5000);

// 3. how it works
await page.evaluate(() => {
  const h = [...document.querySelectorAll('h2')].find((x) => x.textContent.includes('Four steps'));
  if (h) h.scrollIntoView({ block: 'start' });
});
await hold('CallBack texts them back within seconds, asks two questions, and turns the answer into a lead.', 7000);

// 4. honest limits
await page.evaluate(() => {
  const h = [...document.querySelectorAll('h3')].find((x) => x.textContent.includes('Honest limits'));
  if (h) h.scrollIntoView({ block: 'center' });
});
await hold('What it is not: no telephony, no carrier, no real texts. Calls are events you trigger.', 6500);

// 5. simulator: missed call
await page.goto(BASE + '/sim', { waitUntil: 'networkidle' });
await page.fill('#caller', '(972) 555-0177');
await page.selectOption('#scenario', 'no_heat');
await page.fill('#zip', '75204');
await hold('The simulator. A call comes in on the shop line: missed, voicemail, failed, or answered.', 5500);
await page.click('button[data-kind="missed"]');
await page.waitForTimeout(900);
await hold('Missed. The engine creates the lead and writes the text back to the homeowner.', 6500);

// 6. homeowner reply
await page.fill('#reply', 'Furnace is dead, no heat since last night. 75204. My mother is 82.');
await page.waitForTimeout(600);
await hold('The homeowner answers: what is wrong, and the ZIP code.', 5000);
await page.click('#sendReply');
await page.waitForTimeout(1200);
await hold('The reply is classified: an emergency, because there is no heat and an elderly person at home.', 7000);

// 7. handoff
await page.click('#handoff');
await page.waitForTimeout(1000);
await hold('One click hands the lead to a technician, and the handoff is recorded with the time.', 5500);

// 8. dashboard
await page.goto(BASE + '/dashboard', { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
await hold('The dashboard: every missed call, with service, ZIP code, urgency and status.', 6500);
await page.click('tbody tr');
await page.waitForTimeout(900);
await hold('Open a lead and the whole conversation is there, in the homeowner\'s own words.', 6500);
await page.mouse.wheel(0, 260);
await hold('Emergencies sit at the top of the list. Quotes and tune-ups can wait.', 5500);

// 9. what is next
await page.goto(BASE + '/', { waitUntil: 'networkidle' });
await page.evaluate(() => {
  const h = [...document.querySelectorAll('h2')].find((x) => x.textContent.includes('First three'));
  if (h) h.scrollIntoView({ block: 'start' });
});
await hold('The opening offer to test: $249 setup and $199 a month for the first three contractors.', 6500);

// 10. closing card
await page.setContent(card(
  `<p class="eyebrow">What is next</p>
   <h1>Connect a<br>real number.</h1>
   <p>The next build step is a US number with A2P 10DLC registration, consent capture and STOP handling. Until then, nothing here sends a real text.</p>`,
  '', 'github.com/Utpal-Kalita/callback'
), { waitUntil: 'load' });
await hold('Next: a real US number, carrier registration and consent. Then one contractor, one week, real calls.', 6000);

capturing = false;
await loopPromise;
await browser.close();

// build concat list with per-frame durations, and an SRT from caption timings
const total = Date.now() - t0;
const lines = [];
for (let i = 0; i < frames.length; i++) {
  const next = i + 1 < frames.length ? frames[i + 1].ts : total;
  const dur = Math.max(0.08, (next - frames[i].ts) / 1000);
  lines.push(`file '${frames[i].file}'`);
  lines.push(`duration ${dur.toFixed(3)}`);
}
lines.push(`file '${frames[frames.length - 1].file}'`);
fs.writeFileSync('/tmp/cb-frames.txt', lines.join('\n'));

const srtTime = (ms) => {
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const s = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  const t = String(ms % 1000).padStart(3, '0');
  return `${h}:${m}:${s},${t}`;
};
let srt = '';
caps.forEach((c, i) => {
  const end = i + 1 < caps.length ? caps[i + 1].start : total;
  srt += `${i + 1}\n${srtTime(c.start)} --> ${srtTime(end - 40)}\n${c.text}\n\n`;
});
fs.writeFileSync('/tmp/cb-caps.srt', srt);

console.log(JSON.stringify({ frames: frames.length, seconds: (total / 1000).toFixed(1), captions: caps.length }));
