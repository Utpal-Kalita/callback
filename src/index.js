import { landing, simPage, dashPage } from './pages.js';
import { SCENARIOS, missedCallText, followUpText, classify } from './sms.js';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const html = (body) =>
  new Response(body, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });

const nowISO = () => new Date().toISOString();
const newId = (p) => `${p}_${crypto.randomUUID().replace(/-/g, '').slice(0, 20)}`;

// One Durable Object holds the whole lead store. Its storage is SQLite.
export class Leads {
  constructor(state) {
    this.sql = state.storage.sql;
    this.sql.exec(`
      CREATE TABLE IF NOT EXISTS leads (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        caller TEXT NOT NULL,
        scenario TEXT NOT NULL,
        service TEXT NOT NULL,
        zip TEXT NOT NULL,
        event TEXT NOT NULL,
        urgency TEXT NOT NULL DEFAULT 'unclassified',
        status TEXT NOT NULL,
        handoff_to TEXT,
        simulated INTEGER NOT NULL DEFAULT 1
      );
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        lead_id TEXT NOT NULL,
        direction TEXT NOT NULL,
        channel TEXT NOT NULL DEFAULT 'sms',
        body TEXT NOT NULL,
        created_at TEXT NOT NULL,
        simulated INTEGER NOT NULL DEFAULT 1
      );
    `);
    this.seed();
  }

  seed() {
    const count = this.sql.exec('SELECT COUNT(*) AS n FROM leads').one().n;
    if (count > 0) return;
    const seeds = [
      { mins: 214, caller: '(469) 555-0182', scenario: 'no_heat', event: 'missed', urgency: 'emergency', status: 'handed_off', handoff: 'Dave R. (dispatch)',
        reply: 'No heat since last night, thermostat is blank. 75204. We have a newborn.' },
      { mins: 96, caller: '(713) 555-0119', scenario: 'water_heater', event: 'voicemail', urgency: 'urgent', status: 'qualified', handoff: null,
        reply: 'Water heater is leaking from the bottom, 77007. Can someone come today?' },
      { mins: 23, caller: '(602) 555-0164', scenario: 'quote', event: 'missed', urgency: 'routine', status: 'texted', handoff: null,
        reply: '' },
    ];
    for (const s of seeds) {
      const ts = new Date(Date.now() - s.mins * 60000).toISOString();
      const leadId = newId('lead');
      const zip = SCENARIOS[s.scenario].zip;
      this.sql.exec(
        `INSERT INTO leads (id, created_at, caller, scenario, service, zip, event, urgency, status, handoff_to, simulated)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
        leadId, ts, s.caller, s.scenario, SCENARIOS[s.scenario].service, zip, s.event, s.urgency, s.status, s.handoff
      );
      this.sql.exec(
        `INSERT INTO messages (id, lead_id, direction, channel, body, created_at, simulated)
         VALUES (?, ?, 'outbound', 'sms', ?, ?, 1)`,
        newId('msg'), leadId, missedCallText(), ts
      );
      if (s.reply) {
        const t2 = new Date(Date.now() - (s.mins - 3) * 60000).toISOString();
        this.sql.exec(
          `INSERT INTO messages (id, lead_id, direction, channel, body, created_at, simulated)
           VALUES (?, ?, 'inbound', 'sms', ?, ?, 1)`,
          newId('msg'), leadId, s.reply, t2
        );
      }
    }
  }

  messages(leadId) {
    return this.sql.exec('SELECT * FROM messages WHERE lead_id = ? ORDER BY created_at ASC', leadId).toArray();
  }

  lead(leadId) {
    return this.sql.exec('SELECT * FROM leads WHERE id = ?', leadId).toArray()[0] || null;
  }

  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    if (method === 'POST' && path === '/call') {
      const body = await request.json().catch(() => ({}));
      const event = ['answered', 'missed', 'voicemail', 'failed'].includes(body.event) ? body.event : 'missed';
      const scenarioKey = SCENARIOS[body.scenario] ? body.scenario : 'no_cooling';
      const scenario = SCENARIOS[scenarioKey];
      const caller = String(body.caller || '(214) 555-0143').slice(0, 40);
      const zip = String(body.zip || scenario.zip).slice(0, 12);
      const leadId = newId('lead');
      const ts = nowISO();
      const status = event === 'answered' ? 'answered' : 'texted';
      this.sql.exec(
        `INSERT INTO leads (id, created_at, caller, scenario, service, zip, event, urgency, status, simulated)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'unclassified', ?, 1)`,
        leadId, ts, caller, scenarioKey, scenario.service, zip, event, status
      );
      if (event !== 'answered') {
        this.sql.exec(
          `INSERT INTO messages (id, lead_id, direction, channel, body, created_at, simulated)
           VALUES (?, ?, 'outbound', 'sms', ?, ?, 1)`,
          newId('msg'), leadId, missedCallText(), ts
        );
      }
      return json({ lead: this.lead(leadId), messages: this.messages(leadId), simulated: true });
    }

    if (method === 'POST' && path === '/reset') {
      this.sql.exec('DELETE FROM messages');
      this.sql.exec('DELETE FROM leads');
      this.seed();
      return json({ ok: true, reset: true });
    }

    if (method === 'GET' && path === '/leads') {
      const limit = Math.min(Number(url.searchParams.get('limit')) || 50, 200);
      return json({ leads: this.sql.exec('SELECT * FROM leads ORDER BY created_at DESC LIMIT ?', limit).toArray() });
    }

    if (method === 'GET' && path === '/state') {
      const leads = this.sql.exec('SELECT * FROM leads ORDER BY created_at DESC LIMIT 100').toArray();
      const calls = this.sql.exec('SELECT COUNT(*) AS n FROM leads').one().n;
      const missed = this.sql.exec("SELECT COUNT(*) AS n FROM leads WHERE event <> 'answered'").one().n;
      const handed = this.sql.exec("SELECT COUNT(*) AS n FROM leads WHERE status = 'handed_off'").one().n;
      return json({ stats: { calls, missed, leads: missed, handed }, leads });
    }

    const one = path.match(/^\/leads\/([A-Za-z0-9_]+)$/);
    if (method === 'GET' && one) {
      const lead = this.lead(one[1]);
      if (!lead) return json({ error: 'lead not found' }, 404);
      return json({ lead, messages: this.messages(lead.id) });
    }

    const reply = path.match(/^\/leads\/([A-Za-z0-9_]+)\/reply$/);
    if (method === 'POST' && reply) {
      const lead = this.lead(reply[1]);
      if (!lead) return json({ error: 'lead not found' }, 404);
      const body = await request.json().catch(() => ({}));
      const text = String(body.body || '').trim().slice(0, 600);
      if (!text) return json({ error: 'empty reply' }, 400);
      this.sql.exec(
        `INSERT INTO messages (id, lead_id, direction, channel, body, created_at, simulated)
         VALUES (?, ?, 'inbound', 'sms', ?, ?, 1)`,
        newId('msg'), lead.id, text, nowISO()
      );
      const urgency = classify(text);
      this.sql.exec(
        "UPDATE leads SET urgency = ?, status = CASE WHEN status = 'handed_off' THEN status ELSE 'qualified' END WHERE id = ?",
        urgency, lead.id
      );
      this.sql.exec(
        `INSERT INTO messages (id, lead_id, direction, channel, body, created_at, simulated)
         VALUES (?, ?, 'outbound', 'sms', ?, ?, 1)`,
        newId('msg'),
        lead.id,
        urgency === 'emergency'
          ? 'Got it. Flagged as an emergency, a technician will call you back within the hour. If you smell gas, call your utility first.'
          : followUpText(),
        nowISO()
      );
      return json({ lead: this.lead(lead.id), messages: this.messages(lead.id), simulated: true });
    }

    const handoff = path.match(/^\/leads\/([A-Za-z0-9_]+)\/handoff$/);
    if (method === 'POST' && handoff) {
      const lead = this.lead(handoff[1]);
      if (!lead) return json({ error: 'lead not found' }, 404);
      const body = await request.json().catch(() => ({}));
      const to = String(body.to || 'Dispatch').slice(0, 80);
      this.sql.exec("UPDATE leads SET status = 'handed_off', handoff_to = ? WHERE id = ?", to, lead.id);
      return json({ lead: this.lead(lead.id), messages: this.messages(lead.id) });
    }

    return json({ error: 'not found' }, 404);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '') || '/';

    try {
      if (request.method === 'GET' && path === '/') return html(landing());
      if (request.method === 'GET' && path === '/sim') return html(simPage());
      if (request.method === 'GET' && path === '/dashboard') return html(dashPage());

      if (path.startsWith('/api/')) {
        const sub = path.slice(4);
        const stub = env.LEADS.get(env.LEADS.idFromName('main'));
        const res = await stub.fetch(new Request(new URL(sub, 'https://do.local'), request));
        return new Response(res.body, res);
      }

      return json({ error: 'not found' }, 404);
    } catch (err) {
      return json({ error: 'server error', detail: String(err && err.message ? err.message : err) }, 500);
    }
  },
};
