// Server-rendered pages. No framework, no build step.

const CSS = `
*,*::before,*::after{box-sizing:border-box}
:root{
  --ink:#14161a; --muted:#5b6472; --line:#e4e0da; --bg:#fbfaf7; --card:#ffffff;
  --accent:#c2410c; --accent-ink:#8a2c08; --ok:#166534; --warn:#b45309; --bad:#b91c1c;
  --radius:10px;
}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);
  font:16px/1.6 ui-sans-serif,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;
  -webkit-font-smoothing:antialiased}
a{color:inherit}
.wrap{max-width:1060px;margin:0 auto;padding:0 24px}
header.site{border-bottom:1px solid var(--line);background:rgba(251,250,247,.9);position:sticky;top:0;z-index:20;backdrop-filter:saturate(120%) blur(6px)}
header.site .wrap{display:flex;align-items:center;gap:28px;height:62px}
.brand{font-weight:650;letter-spacing:-.02em;font-size:18px;text-decoration:none;display:flex;align-items:center;gap:9px}
.brand .dot{width:9px;height:9px;border-radius:50%;background:var(--accent);display:inline-block}
nav.main{display:flex;gap:22px;margin-left:auto;align-items:center}
nav.main a{text-decoration:none;color:var(--muted);font-size:14.5px}
nav.main a:hover{color:var(--ink)}
nav.main a.on{color:var(--ink)}
nav.main a.btn{color:#fff}
nav.main a.btn:hover{color:#fff}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:1px solid var(--ink);
  background:var(--ink);color:#fff;padding:11px 18px;border-radius:8px;font-size:14.5px;font-weight:550;
  text-decoration:none;cursor:pointer;transition:transform .06s ease,opacity .15s ease}
.btn:hover{opacity:.92}
.btn:active{transform:translateY(1px)}
.btn.ghost{background:transparent;color:var(--ink);border-color:var(--line)}
.btn.ghost:hover{border-color:#c9c3bb}
.btn.small{padding:7px 12px;font-size:13.5px;border-radius:7px}
.btn.accent{background:var(--accent);border-color:var(--accent)}
.btn:disabled{opacity:.45;cursor:not-allowed}
section{padding:74px 0;border-bottom:1px solid var(--line)}
section:last-of-type{border-bottom:0}
.eyebrow{font-size:12.5px;letter-spacing:.11em;text-transform:uppercase;color:var(--accent-ink);font-weight:600;margin:0 0 14px}
h1{font-size:clamp(34px,5.2vw,54px);line-height:1.06;letter-spacing:-.028em;margin:0 0 20px;font-weight:660}
h2{font-size:clamp(24px,3.2vw,32px);line-height:1.15;letter-spacing:-.022em;margin:0 0 16px;font-weight:640}
h3{font-size:17px;margin:0 0 6px;letter-spacing:-.01em;font-weight:600}
p{margin:0 0 14px}
.lead{font-size:19px;line-height:1.55;color:#33383f;max-width:60ch}
.muted{color:var(--muted)}
.small{font-size:13.5px}
.tiny{font-size:12.5px}
.hero{padding-top:66px;padding-bottom:56px}
.hero .grid{display:grid;grid-template-columns:1.05fr .95fr;gap:52px;align-items:start}
.cta-row{display:flex;gap:12px;flex-wrap:wrap;margin:26px 0 16px}
.note{display:flex;gap:10px;align-items:flex-start;font-size:13px;color:var(--muted);
  border:1px solid var(--line);background:var(--card);padding:10px 12px;border-radius:8px;max-width:56ch}
.note b{color:var(--ink);font-weight:600}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--radius)}
.card .pad{padding:18px 20px}
.steps{display:grid;grid-template-columns:repeat(2,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden}
.step{background:var(--card);padding:24px 22px}
.step .num{font-variant-numeric:tabular-nums;font-size:12px;letter-spacing:.1em;color:var(--accent-ink);font-weight:650;margin-bottom:12px}
.step p{margin:0;color:var(--muted);font-size:15px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:44px}
.list{list-style:none;padding:0;margin:0}
.list li{padding:13px 0;border-bottom:1px solid var(--line);display:flex;gap:12px;align-items:flex-start}
.list li:last-child{border-bottom:0}
.list .tick{color:var(--ok);font-weight:700;flex:none}
.limits{border:1px solid var(--line);background:#fffdf9;border-radius:var(--radius);padding:22px 24px}
.limits h3{color:var(--accent-ink)}
.limits ul{margin:0;padding-left:18px;color:#3d444d;font-size:14.5px}
.limits li{margin-bottom:9px}
.price{display:flex;gap:34px;flex-wrap:wrap;align-items:baseline;margin:18px 0 6px}
.price .amount{font-size:40px;letter-spacing:-.03em;font-weight:660}
footer.site{padding:40px 0 60px;color:var(--muted);font-size:13.5px}
footer.site .wrap{display:flex;gap:18px;flex-wrap:wrap;justify-content:space-between;align-items:center}

/* app shell */
.app{padding:30px 0 60px}
.app-head{display:flex;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:22px}
.app-head h1{font-size:30px;margin:0}
.app-head p{margin:0;color:var(--muted);font-size:14.5px}
.badge{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;letter-spacing:.02em;
  padding:4px 9px;border-radius:999px;border:1px solid #f0d9cb;background:#fdf1ea;color:var(--accent-ink)}
.badge.grey{border-color:var(--line);background:#f6f4f1;color:var(--muted)}
.badge.ok{border-color:#cfe3d4;background:#eff7f1;color:var(--ok)}
.badge.warn{border-color:#f2e0bd;background:#fdf6e7;color:var(--warn)}
.badge.bad{border-color:#f2cfcf;background:#fdf0f0;color:var(--bad)}
.split{display:grid;grid-template-columns:380px 1fr;gap:22px;align-items:start}
.field{display:block;margin-bottom:14px}
.field span{display:block;font-size:12.5px;font-weight:600;color:var(--muted);margin-bottom:6px;letter-spacing:.02em}
input,select,textarea{width:100%;font:inherit;font-size:14.5px;padding:10px 11px;border:1px solid var(--line);
  border-radius:8px;background:#fff;color:var(--ink)}
input:focus,select:focus,textarea:focus{outline:2px solid #f3c9b5;outline-offset:1px;border-color:#e5b39b}
textarea{resize:vertical;min-height:66px}
.grid4{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.callbtn{display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:12px 13px;border:1px solid var(--line);
  background:#fff;border-radius:9px;cursor:pointer;text-align:left;transition:border-color .12s ease,background .12s ease}
.callbtn:hover{border-color:#c9c3bb;background:#fcfbf9}
.callbtn strong{font-size:14px;font-weight:600}
.callbtn em{font-style:normal;font-size:12px;color:var(--muted)}
.callbtn[data-kind="missed"]:hover{border-color:#e8b9a5}
.thread{min-height:220px;display:flex;flex-direction:column;gap:10px;padding:18px 20px}
.msg{max-width:78%;padding:10px 13px;border-radius:12px;font-size:14.5px;line-height:1.5;position:relative}
.msg .meta{display:block;font-size:11.5px;color:var(--muted);margin-top:6px}
.msg.out{background:#f4f1ec;border:1px solid #e9e4dd;align-self:flex-start;border-bottom-left-radius:4px}
.msg.in{background:#eef4fb;border:1px solid #d9e4f2;align-self:flex-end;border-bottom-right-radius:4px}
.msg.sys{align-self:center;background:transparent;border:0;color:var(--muted);font-size:12.5px;padding:2px}
.empty{color:var(--muted);font-size:14px;text-align:center;padding:52px 20px}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.rule{height:1px;background:var(--line);margin:16px 0}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden;margin-bottom:22px}
.stat{background:var(--card);padding:16px 18px}
.stat .k{font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);font-weight:600}
.stat .v{font-size:27px;font-weight:650;letter-spacing:-.02em;margin-top:4px;font-variant-numeric:tabular-nums}
table{width:100%;border-collapse:collapse;font-size:14px}
th{text-align:left;font-size:11.5px;letter-spacing:.07em;text-transform:uppercase;color:var(--muted);
  font-weight:600;padding:11px 12px;border-bottom:1px solid var(--line);white-space:nowrap}
td{padding:12px;border-bottom:1px solid var(--line);vertical-align:top}
tbody tr{cursor:pointer}
tbody tr:hover{background:#fcfbf9}
tbody tr.sel{background:#fdf6f1}
td.num{font-variant-numeric:tabular-nums;color:var(--muted);white-space:nowrap}
td.caller{white-space:nowrap}
.pill{display:inline-block;font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:999px;border:1px solid var(--line);background:#f7f5f2;color:#40474f;white-space:nowrap}
.pill.emergency{background:#fdf0f0;border-color:#f2cfcf;color:var(--bad)}
.pill.urgent{background:#fdf6e7;border-color:#f2e0bd;color:var(--warn)}
.pill.routine{background:#eff7f1;border-color:#cfe3d4;color:var(--ok)}
.pill.handed_off{background:#eef4fb;border-color:#d9e4f2;color:#1e4e8c}
.toast{position:fixed;left:50%;transform:translateX(-50%);bottom:24px;background:var(--ink);color:#fff;
  padding:10px 16px;border-radius:8px;font-size:13.5px;opacity:0;pointer-events:none;transition:opacity .2s ease}
.toast.show{opacity:1}
@media (max-width:900px){
  .hero .grid,.split,.two,.steps{grid-template-columns:1fr}
  .stats{grid-template-columns:1fr 1fr}
  nav.main{gap:14px}
  nav.main a.hide-sm{display:none}
  section{padding:52px 0}
}
`;

function shell({ title, active, body, script = '' }) {
  const nav = [
    ['/', 'How it works', 'hide-sm'],
    ['/sim', 'Live demo', ''],
    ['/dashboard', 'Dashboard', ''],
  ]
    .map(([href, label, cls]) => `<a href="${href}" class="${cls}${active === href ? ' on' : ''}">${label}</a>`)
    .join('');
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="CallBack: missed-call follow-up for owner-operated HVAC companies. Simulated prototype.">
<style>${CSS}</style>
</head><body>
<header class="site"><div class="wrap">
  <a class="brand" href="/"><span class="dot"></span>CallBack</a>
  <nav class="main">
    ${nav}
    <a class="btn small" href="/sim">Try the simulator</a>
  </nav>
</div></header>
${body}
<footer class="site"><div class="wrap">
  <div>CallBack · missed-call follow-up for small HVAC companies · simulated prototype, no live telephony</div>
  <div><a href="https://github.com/Utpal-Kalita/callback">Source on GitHub</a></div>
</div></footer>
<div class="toast" id="toast"></div>
<script>${script}</script>
</body></html>`;
}

const COMMON_JS = `
function toast(m){const t=document.getElementById('toast');if(!t)return;t.textContent=m;t.classList.add('show');
  clearTimeout(window.__tt);window.__tt=setTimeout(()=>t.classList.remove('show'),2200);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fmtTime(iso){try{return new Date(iso).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});}catch(e){return '';}}
async function api(path,opts){const r=await fetch(path,Object.assign({headers:{'content-type':'application/json'}},opts||{}));
  if(!r.ok){throw new Error(await r.text());}return r.json();}
`;

/* ---------------------------------------------------------------- landing */

export function landing() {
  const body = `
<main>
<section class="hero"><div class="wrap"><div class="grid">
  <div>
    <p class="eyebrow">Missed-call follow-up for HVAC contractors</p>
    <h1>A missed call is a lost job.</h1>
    <p class="lead">CallBack answers the call you could not pick up. When a homeowner calls and nobody gets to the phone, it texts them back within seconds, asks the two questions that matter, and puts a qualified lead in front of you with the service, the ZIP code and how urgent it is.</p>
    <div class="cta-row">
      <a class="btn accent" href="/sim">Open the live simulator</a>
      <a class="btn ghost" href="/dashboard">See the dashboard</a>
    </div>
    <div class="note"><span>●</span><div><b>Simulated prototype.</b> No phone number, no carrier, no real calls or texts. Every call event here is one you trigger, and every message is stored in this app's database instead of being sent.</div></div>
  </div>
  <div class="card">
    <div class="pad" style="border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center">
      <div><strong style="font-size:14px">Live demo</strong><div class="tiny muted">Same code as the simulator page</div></div>
      <span class="badge">Simulated SMS</span>
    </div>
    <div class="pad">
      <div class="grid4" id="heroButtons">
        <button class="callbtn" data-kind="missed"><strong>Missed call</strong><em>Nobody picked up</em></button>
        <button class="callbtn" data-kind="voicemail"><strong>Voicemail</strong><em>Left a message</em></button>
        <button class="callbtn" data-kind="answered"><strong>Answered</strong><em>You took it</em></button>
        <button class="callbtn" data-kind="failed"><strong>Failed</strong><em>No connection</em></button>
      </div>
      <div class="rule"></div>
      <div id="heroOut" class="small muted">Pick a call outcome to see what the homeowner would receive.</div>
    </div>
  </div>
</div></div></section>

<section><div class="wrap">
  <p class="eyebrow">The problem</p>
  <div class="two">
    <div>
      <h2>Nobody leaves a voicemail. They call the next company.</h2>
    </div>
    <div>
      <p>You are on a roof, under a house, or elbow deep in a condenser. The phone rings and you cannot get to it.</p>
      <p>The homeowner with no heat in January does not wait. They call the next name in the search results, and that company gets the repair and the customer.</p>
      <p>The lead was already yours. The only thing missing was a reply in the first few minutes.</p>
    </div>
  </div>
</div></section>

<section><div class="wrap">
  <p class="eyebrow">How it works</p>
  <h2>Four steps, no new phone system</h2>
  <div class="steps" style="margin-top:26px">
    <div class="step"><div class="num">01</div><h3>The call comes in</h3><p>Answered, missed, sent to voicemail, or failed. CallBack reads the call event for your business line.</p></div>
    <div class="step"><div class="num">02</div><h3>The text goes out</h3><p>If the call was not answered, the homeowner gets a text from your business number asking what is wrong and where they are.</p></div>
    <div class="step"><div class="num">03</div><h3>The reply comes back</h3><p>CallBack reads the answer, pulls out the service and the ZIP code, and flags emergencies first: no heat, no cooling, gas, leaks.</p></div>
    <div class="step"><div class="num">04</div><h3>The lead lands</h3><p>It shows up in your dashboard with the full thread, ready to call back or hand to a dispatcher.</p></div>
  </div>
</div></section>

<section><div class="wrap">
  <p class="eyebrow">What you get</p>
  <div class="two">
    <div>
      <h2>A lead list you can work from the truck.</h2>
      <p class="muted">Built for a shop with two to fifteen technicians: one screen, no training, no CRM migration.</p>
    </div>
    <div>
      <ul class="list">
        <li><span class="tick">✓</span><div><strong>Every missed call becomes a lead</strong><div class="small muted">With service, ZIP code, and the time it came in.</div></div></li>
        <li><span class="tick">✓</span><div><strong>The full text thread on each lead</strong><div class="small muted">What the homeowner said, in their words.</div></div></li>
        <li><span class="tick">✓</span><div><strong>Emergencies separated from quotes</strong><div class="small muted">No heat and no cooling first, tune-ups last.</div></div></li>
        <li><span class="tick">✓</span><div><strong>Handoff recorded</strong><div class="small muted">Who took the lead, and when.</div></div></li>
      </ul>
    </div>
  </div>
</div></section>

<section><div class="wrap">
  <p class="eyebrow">What this is not</p>
  <div class="limits">
    <h3>Honest limits of this build</h3>
    <ul>
      <li><strong>No telephony is connected.</strong> Calls are events you trigger in the simulator, and texts are written to this app's database. Nothing is sent to a phone.</li>
      <li><strong>Real two-way SMS is a separate job.</strong> It needs a registered US number (A2P 10DLC registration), consent capture, STOP handling and carrier approval. That is the next build step, not this one.</li>
      <li><strong>No real customer data.</strong> Every lead in the demo is synthetic, created by you clicking a button.</li>
      <li><strong>Pricing is a hypothesis.</strong> The numbers below are the plan's opening offer to test with the first three contractors, not a validated market price.</li>
    </ul>
  </div>
</div></section>

<section><div class="wrap">
  <p class="eyebrow">Pricing</p>
  <div class="two">
    <div>
      <h2>First three contractors</h2>
      <div class="price"><span class="amount">$249</span><span class="muted">one-time setup</span></div>
      <div class="price" style="margin-top:0"><span class="amount">$199</span><span class="muted">per month</span></div>
      <p class="small muted" style="max-width:44ch">Managed setup, two-way SMS, lead capture and qualification, owner alerts, lead tracking, monthly reporting and basic maintenance. Carrier usage (Twilio number and messages) is billed to you at cost. After the first three pilots the plan tests $500 setup and $299 per month.</p>
      <div class="cta-row"><a class="btn" href="/sim">Try the simulator</a></div>
    </div>
    <div class="card"><div class="pad">
      <h3>What happens in a pilot</h3>
      <ul class="list small">
        <li><span class="tick">1</span><div>Your business line gets a missed-call trigger and a text-back template in your words.</div></li>
        <li><span class="tick">2</span><div>Every missed call texts back and lands in the dashboard for two weeks.</div></li>
        <li><span class="tick">3</span><div>We count how many came back, how fast, and how many turned into booked jobs.</div></li>
      </ul>
      <p class="tiny muted" style="margin-bottom:0">This prototype exists to show the mechanics before any of that is connected.</p>
    </div></div>
  </div>
</div></section>
</main>`;

  const script = `${COMMON_JS}
const scenarios=['no_cooling','no_heat','water_heater','quote','maintenance'];
const out=document.getElementById('heroOut');
document.getElementById('heroButtons').addEventListener('click',async(e)=>{
  const b=e.target.closest('.callbtn'); if(!b) return;
  b.disabled=true;
  try{
    const scenario=scenarios[Math.floor(Math.random()*scenarios.length)];
    const r=await api('/api/call',{method:'POST',body:JSON.stringify({event:b.dataset.kind,scenario,zip:'75080',caller:'(214) 555-0143'})});
    const lead=r.lead, msgs=r.messages||[];
    out.className='';
    out.innerHTML='<div class="small"><span class="pill '+lead.urgency+'">'+esc(lead.urgency)+'</span> <strong>'+esc(lead.service)+'</strong> · ZIP '+esc(lead.zip)+' · '+esc(lead.event)+'</div>'+
      (msgs.length?msgs.map(m=>'<div class="msg '+(m.direction==='outbound'?'out':'in')+'" style="margin-top:10px;max-width:100%">'+esc(m.body)+'<span class="meta">'+(m.direction==='outbound'?'Text to homeowner':'Homeowner reply')+' · simulated · '+fmtTime(m.created_at)+'</span></div>').join(''):'<div class="small muted" style="margin-top:10px">Call was answered, so no text was sent.</div>')+
      '<div class="small" style="margin-top:12px"><a href="/sim">Open the full simulator →</a></div>';
  }catch(err){out.textContent='Could not run that: '+err.message;}
  b.disabled=false;
});`;

  return shell({ title: 'CallBack · missed-call follow-up for HVAC contractors', active: '/', body, script });
}

/* --------------------------------------------------------------- simulator */

export function simPage() {
  const body = `
<main class="app"><div class="wrap">
  <div class="app-head">
    <div>
      <h1>Call simulator</h1>
      <p>Trigger an inbound call and watch the follow-up happen. Every message is stored, none is sent.</p>
    </div>
    <span class="badge" style="margin-left:auto">Simulated · no carrier</span>
  </div>

  <div class="split">
    <div class="card"><div class="pad">
      <h3 style="margin-bottom:14px">Inbound call</h3>
      <label class="field"><span>Caller number</span><input id="caller" value="(214) 555-0143"></label>
      <label class="field"><span>What the homeowner needs</span>
        <select id="scenario">
          <option value="no_cooling">AC not cooling</option>
          <option value="no_heat">Furnace not heating</option>
          <option value="water_heater">Water heater out</option>
          <option value="quote">New system quote</option>
          <option value="maintenance">Seasonal tune-up</option>
        </select>
      </label>
      <label class="field"><span>ZIP code</span><input id="zip" value="75080"></label>
      <div class="grid4">
        <button class="callbtn" data-kind="missed"><strong>Missed</strong><em>Nobody picked up</em></button>
        <button class="callbtn" data-kind="voicemail"><strong>Voicemail</strong><em>Left a message</em></button>
        <button class="callbtn" data-kind="answered"><strong>Answered</strong><em>You took it</em></button>
        <button class="callbtn" data-kind="failed"><strong>Failed</strong><em>No connection</em></button>
      </div>
      <div class="rule"></div>
      <div class="tiny muted">Northline Heating &amp; Air is a made-up shop used for the demo. Change the fields and trigger another call to see a different thread.</div>
    </div></div>

    <div>
      <div class="card">
        <div class="pad" style="border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:10px">
          <div><strong id="threadTitle">Text thread</strong><div class="tiny muted" id="threadSub">No lead selected yet</div></div>
          <span class="badge grey" id="threadBadge">simulated SMS</span>
        </div>
        <div class="thread" id="thread">
          <div class="empty">Trigger a call on the left.<br>Missed, voicemail and failed calls get a text back.</div>
        </div>
        <div class="pad" style="border-top:1px solid var(--line)">
          <label class="field" style="margin-bottom:10px"><span>Homeowner reply (simulated)</span>
            <textarea id="reply" placeholder="e.g. AC is running but not cooling, 75080. Baby in the house."></textarea></label>
          <div class="row">
            <button class="btn small" id="sendReply" disabled>Send reply</button>
            <button class="btn small ghost" id="handoff" disabled>Hand off to technician</button>
            <span class="tiny muted" id="leadState"></span>
          </div>
        </div>
      </div>

      <div class="card" style="margin-top:18px"><div class="pad">
        <h3>Recent calls</h3>
        <div id="recent" class="small muted">Nothing yet.</div>
      </div></div>
    </div>
  </div>
</div></main>`;

  const script = `${COMMON_JS}
let current=null;
const thread=document.getElementById('thread');
const replyEl=document.getElementById('reply');
const sendBtn=document.getElementById('sendReply');
const handBtn=document.getElementById('handoff');
const stateEl=document.getElementById('leadState');

function renderThread(lead,messages){
  document.getElementById('threadTitle').textContent=lead?lead.service+' · ZIP '+lead.zip:'Text thread';
  document.getElementById('threadSub').textContent=lead?('Lead '+lead.id.slice(-6)+' · '+lead.caller+' · '+lead.event):'No lead selected yet';
  document.getElementById('threadBadge').className='badge'+(lead&&lead.event==='answered'?' grey':'');
  document.getElementById('threadBadge').textContent=lead?('simulated · '+lead.status.replace('_',' ')):'simulated SMS';
  if(!messages||!messages.length){
    thread.innerHTML='<div class="empty">No messages on this lead. The call was answered, so nothing was sent.</div>';
  }else{
    thread.innerHTML=messages.map(m=>'<div class="msg '+(m.direction==='outbound'?'out':'in')+'">'+esc(m.body)+
      '<span class="meta">'+(m.direction==='outbound'?'Text to homeowner':'Homeowner reply')+' · simulated · '+fmtTime(m.created_at)+'</span></div>').join('');
  }
  stateEl.innerHTML=lead?('<span class="pill '+lead.urgency+'">'+esc(lead.urgency)+'</span> <span class="pill">'+esc(lead.status.replace('_',' '))+'</span>'):'';
  sendBtn.disabled=!lead||lead.event==='answered';
  handBtn.disabled=!lead||lead.event==='answered'||lead.status==='handed_off';
  current=lead;
}

async function refreshRecent(){
  try{
    const r=await api('/api/leads?limit=6');
    const el=document.getElementById('recent');
    if(!r.leads.length){el.innerHTML='Nothing yet.';return;}
    el.innerHTML='<table><tbody>'+r.leads.map(l=>'<tr data-id="'+l.id+'"><td class="num">'+fmtTime(l.created_at)+'</td><td>'+esc(l.service)+'</td><td>'+esc(l.zip)+'</td><td><span class="pill '+l.urgency+'">'+esc(l.urgency)+'</span></td><td class="num">'+esc(l.status.replace('_',' '))+'</td></tr>').join('')+'</tbody></table>';
    el.querySelectorAll('tr').forEach(tr=>tr.addEventListener('click',async()=>{
      const r2=await api('/api/leads/'+tr.dataset.id);renderThread(r2.lead,r2.messages);
    }));
  }catch(e){}
}

document.querySelectorAll('.callbtn').forEach(b=>b.addEventListener('click',async()=>{
  b.disabled=true;
  try{
    const r=await api('/api/call',{method:'POST',body:JSON.stringify({
      event:b.dataset.kind,
      scenario:document.getElementById('scenario').value,
      zip:document.getElementById('zip').value,
      caller:document.getElementById('caller').value
    })});
    renderThread(r.lead,r.messages);
    toast(b.dataset.kind==='answered'?'Call answered, no follow-up needed':'Follow-up text created');
    refreshRecent();
  }catch(err){toast('Could not run that: '+err.message);}
  b.disabled=false;
}));

sendBtn.addEventListener('click',async()=>{
  if(!current)return;
  const body=replyEl.value.trim();
  if(!body){toast('Type the homeowner reply first');return;}
  sendBtn.disabled=true;
  try{
    const r=await api('/api/leads/'+current.id+'/reply',{method:'POST',body:JSON.stringify({body})});
    renderThread(r.lead,r.messages);replyEl.value='';refreshRecent();
  }catch(err){toast('Could not send: '+err.message);}
  sendBtn.disabled=false;
});

handBtn.addEventListener('click',async()=>{
  if(!current)return;
  handBtn.disabled=true;
  try{
    const r=await api('/api/leads/'+current.id+'/handoff',{method:'POST',body:JSON.stringify({to:'Dave R. (dispatch)'})});
    renderThread(r.lead,r.messages);toast('Handed off to '+r.lead.handoff_to);refreshRecent();
  }catch(err){toast('Could not hand off: '+err.message);}
  handBtn.disabled=false;
});

refreshRecent();`;

  return shell({ title: 'Call simulator · CallBack', active: '/sim', body, script });
}

/* --------------------------------------------------------------- dashboard */

export function dashPage() {
  const body = `
<main class="app"><div class="wrap">
  <div class="app-head">
    <div>
      <h1>Leads</h1>
      <p>Every missed call, with the thread behind it.</p>
    </div>
    <span class="badge" style="margin-left:auto">Simulated data</span>
  </div>

  <div class="stats" id="stats">
    <div class="stat"><div class="k">Calls</div><div class="v" id="sCalls">0</div></div>
    <div class="stat"><div class="k">Missed</div><div class="v" id="sMissed">0</div></div>
    <div class="stat"><div class="k">Leads captured</div><div class="v" id="sLeads">0</div></div>
    <div class="stat"><div class="k">Handed off</div><div class="v" id="sHanded">0</div></div>
  </div>

  <div class="split" style="grid-template-columns:1fr 420px">
    <div class="card" style="overflow:hidden">
      <table>
        <thead><tr><th>Time</th><th>Caller</th><th>Service</th><th>ZIP</th><th>Urgency</th><th>Status</th></tr></thead>
        <tbody id="rows"><tr><td colspan="6" class="empty">Loading…</td></tr></tbody>
      </table>
    </div>
    <div class="card">
      <div class="pad" style="border-bottom:1px solid var(--line)">
        <strong id="dTitle">Lead detail</strong>
        <div class="tiny muted" id="dSub">Select a lead to see the thread</div>
      </div>
      <div class="thread" id="dThread"><div class="empty">No lead selected.</div></div>
      <div class="pad" style="border-top:1px solid var(--line)">
        <div class="row">
          <button class="btn small ghost" id="dHandoff" disabled>Hand off to dispatch</button>
          <span class="tiny muted" id="dState"></span>
        </div>
      </div>
    </div>
  </div>
  <p class="tiny muted" style="margin-top:16px">All leads on this page are synthetic, created by the simulator. Nothing here came from a real caller.</p>
</div></main>`;

  const script = `${COMMON_JS}
let selected=null;
function paint(lead,messages){
  document.getElementById('dTitle').textContent=lead?lead.service:'Lead detail';
  document.getElementById('dSub').textContent=lead?(lead.caller+' · ZIP '+lead.zip+' · '+lead.event+' · '+new Date(lead.created_at).toLocaleString()):'Select a lead to see the thread';
  document.getElementById('dState').innerHTML=lead?('<span class="pill '+lead.urgency+'">'+esc(lead.urgency)+'</span> <span class="pill '+lead.status+'">'+esc(lead.status.replace('_',' '))+'</span>'+(lead.handoff_to?' <span class="tiny muted">'+esc(lead.handoff_to)+'</span>':'')):'';
  const t=document.getElementById('dThread');
  if(!messages||!messages.length){t.innerHTML='<div class="empty">No messages on this lead.</div>';}
  else{t.innerHTML=messages.map(m=>'<div class="msg '+(m.direction==='outbound'?'out':'in')+'">'+esc(m.body)+'<span class="meta">'+(m.direction==='outbound'?'To homeowner':'Homeowner')+' · simulated · '+fmtTime(m.created_at)+'</span></div>').join('');}
  document.getElementById('dHandoff').disabled=!lead||lead.status==='handed_off';
  selected=lead;
}
async function load(){
  const r=await api('/api/state');
  document.getElementById('sCalls').textContent=r.stats.calls;
  document.getElementById('sMissed').textContent=r.stats.missed;
  document.getElementById('sLeads').textContent=r.stats.leads;
  document.getElementById('sHanded').textContent=r.stats.handed;
  const rows=document.getElementById('rows');
  if(!r.leads.length){rows.innerHTML='<tr><td colspan="6" class="empty">No leads yet. <a href="/sim">Run the simulator</a> to create one.</td></tr>';return;}
  rows.innerHTML=r.leads.map(l=>'<tr data-id="'+l.id+'"><td class="num">'+fmtTime(l.created_at)+'</td><td class="caller">'+esc(l.caller)+'</td><td>'+esc(l.service)+'</td><td class="num">'+esc(l.zip)+'</td><td><span class="pill '+l.urgency+'">'+esc(l.urgency)+'</span></td><td><span class="pill '+l.status+'">'+esc(l.status.replace('_',' '))+'</span></td></tr>').join('');
  rows.querySelectorAll('tr').forEach(tr=>tr.addEventListener('click',async()=>{
    rows.querySelectorAll('tr').forEach(x=>x.classList.remove('sel'));tr.classList.add('sel');
    const d=await api('/api/leads/'+tr.dataset.id);paint(d.lead,d.messages);
  }));
  if(!selected&&r.leads[0]){const d=await api('/api/leads/'+r.leads[0].id);paint(d.lead,d.messages);rows.querySelector('tr').classList.add('sel');}
}
document.getElementById('dHandoff').addEventListener('click',async()=>{
  if(!selected)return;
  const r=await api('/api/leads/'+selected.id+'/handoff',{method:'POST',body:JSON.stringify({to:'Dave R. (dispatch)'})});
  paint(r.lead,r.messages);toast('Handed off');load();
});
load();setInterval(load,8000);`;

  return shell({ title: 'Leads · CallBack', active: '/dashboard', body, script });
}
