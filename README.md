# CallBack

Missed-call follow-up for owner-operated HVAC companies.

A homeowner calls about a dead furnace. Nobody picks up, because the owner is on a roof. CallBack texts them back within seconds, asks what is wrong and where they are, and puts a qualified lead in front of the owner with the service, the ZIP code and how urgent it is.

**This repository is a simulated prototype.** There is no phone number, no carrier and no real messaging. Calls are events you trigger in the app, and texts are rows in the app's own database. Nothing is sent to a phone, and no real customer data is used anywhere.

- Live app: https://callback.adzeo2.workers.dev
- Simulator: https://callback.adzeo2.workers.dev/sim
- Dashboard: https://callback.adzeo2.workers.dev/dashboard

## What actually works

| Piece | State |
| --- | --- |
| Call-event simulator (answered / missed / voicemail / failed) | Working |
| Event engine: missed, voicemail and failed calls create a lead and an outbound text | Working |
| SMS simulator: stored outbound text, typed homeowner reply, follow-up reply | Working, simulated |
| Urgency classification from the homeowner's words (emergency / urgent / routine) | Working, keyword rules |
| Lead and conversation store | Working, SQLite (Cloudflare Durable Object storage) |
| Dashboard: leads with service, ZIP, urgency, status, handoff, full thread | Working |
| Landing page with a live demo widget | Working |
| Real telephony (a real number that receives calls and sends texts) | **Not built** |
| Carrier registration (A2P 10DLC), consent capture, STOP handling | **Not built** |
| Payments, accounts, multi-tenant login | **Not built** |

Every message row carries `simulated = 1`. There is no code path in this repo that sends a real message.

## How it works

1. A call event arrives (`answered`, `missed`, `voicemail`, `failed`).
2. If it was not answered, the engine writes an outbound text asking what is wrong and for the ZIP code.
3. The homeowner's reply is stored, and keyword rules classify it: emergencies (no heat, no cooling, gas, leaks, a baby or an elderly person in the house) come first.
4. The engine sends one follow-up text and marks the lead `qualified`.
5. The owner opens the dashboard, reads the thread, and hands the lead to a technician or dispatcher, which is recorded with who took it.

## Stack

- Cloudflare Worker, single module, no framework and no build step (`src/index.js`, `src/pages.js`, `src/sms.js`).
- One Durable Object (`Leads`) holds the store in SQLite: `leads` and `messages` tables.
- Server-rendered HTML with a small amount of vanilla JavaScript. No React, no bundler.
- Free tier only: Workers free plan, Durable Objects with SQLite storage, `workers.dev` subdomain.

## Run it locally

```bash
npm install
npx wrangler dev          # http://localhost:8787
```

The Durable Object creates its tables and seeds three synthetic leads on first run.

## Deploy

```bash
npx wrangler deploy
```

`POST /api/reset` wipes the demo leads and re-seeds them. It exists so the demo can be reset; it is not an authenticated admin route.

## API

| Method | Path | What it does |
| --- | --- | --- |
| POST | `/api/call` | `{event, scenario, zip, caller}` → creates a lead, and an outbound text unless the call was answered |
| GET | `/api/leads?limit=` | Recent leads |
| GET | `/api/leads/:id` | One lead with its messages |
| POST | `/api/leads/:id/reply` | `{body}` → stores the homeowner reply, classifies urgency, sends the follow-up text |
| POST | `/api/leads/:id/handoff` | `{to}` → marks the lead handed off and records who took it |
| GET | `/api/state` | Counts plus the 100 most recent leads |
| POST | `/api/reset` | Wipe and re-seed the demo data |

## What has to be built before this touches a real phone

1. A US number through a carrier or Twilio, with A2P 10DLC brand and campaign registration.
2. Consent capture and an opt-out path (STOP / HELP) that is honoured on every message.
3. Quiet-hours handling and a real escalation path for emergencies.
4. A callback loop from the owner's phone, and alerts (SMS or email) when a new lead lands.
5. Accounts, so more than one shop can use it.

None of that is in this repo. The point of the prototype is to show the mechanics and to have something concrete to put in front of a contractor.

## Repo layout

```
src/index.js     Worker router, API, and the Durable Object that owns the SQLite store
src/pages.js     Landing page, simulator and dashboard, server-rendered
src/sms.js       Message templates, scenarios, urgency classification
schema.sql       The same schema as plain SQL, for reference
scripts/         Playwright screenshot and demo-video capture; verify_email.py for SMTP-level address checks
docs/            Prospect list (public business listings) and demo script
```

## Checking an address before sending to it

`scripts/verify_email.py` looks up a domain's MX records, connects to its mail exchanger and asks whether a mailbox exists (`RCPT TO`), without sending anything. It needs `pip install dnspython` and outbound port 25.

Known limitation: this environment blocks outbound port 25, so the checker cannot reach recipient mail servers from here. It returns `unknown` for every address, including addresses already known to be dead. Run it from a host with port 25 open, or use an email-verification API, before trusting it as a gate.
