# CallBack — product requirements (prototype v0.1)

## Problem

An owner-operated HVAC company (roughly 2–15 technicians) misses calls because the owner is on a roof, under a house, or driving. The homeowner with no heat does not leave a voicemail; they call the next company in the search results. The lead was already theirs. What was missing was a reply in the first few minutes.

## Who it is for

- US owner-operated HVAC contractors, 2–15 technicians.
- Has a working business line, a website and a Google Business Profile.
- Runs Google or Local Services ads, or otherwise gets inbound calls it cannot always answer.
- No reliable 24/7 call handling, and no dispatcher on staff at night.

Initial markets to test: Dallas–Fort Worth, Houston, Phoenix. These are hypotheses, not validated markets.

## The offer being tested

For the first three contractors: **$249 one-time setup + $199/month**, covering managed setup, two-way SMS, lead capture and qualification, owner alerts, lead tracking, monthly reporting and basic maintenance. Carrier usage (number and messages) is billed to the customer at cost. After the first three pilots the plan tests **$500 setup + $299/month**.

These are opening numbers to validate with real conversations. Nothing in this repo proves anyone will pay them.

## What the prototype has to prove

1. A missed call becomes a texted lead without the owner doing anything.
2. The homeowner's reply is turned into a usable lead: service, ZIP, urgency.
3. The owner can work the lead from a phone-sized screen in under a minute.
4. The mechanics are clear enough that a contractor watching a 90-second demo understands what they would be buying.

## In scope for v0.1 (built)

- Call-event simulator: answered, missed, voicemail, failed.
- Event engine that creates a lead and an outbound text for unanswered calls.
- SMS simulator: outbound text, homeowner reply, one automated follow-up.
- Keyword urgency classification: emergency / urgent / routine.
- SQLite store for leads and messages, every row marked simulated.
- Dashboard: lead list with time, caller, service, ZIP, urgency, status; conversation view; handoff with who and when.
- Landing page that tells the product story and carries a live demo widget.
- Demo video and a public prospect list of HVAC contractors.

## Out of scope for v0.1 (not built, on purpose)

- Real telephony: a number that receives calls, and messages that actually send.
- A2P 10DLC brand/campaign registration, consent capture, STOP/HELP handling, quiet hours.
- Owner alerts by SMS or email, calendar or CRM integration, job booking.
- Accounts, billing, multi-tenant isolation.
- Any AI model. Classification is keyword rules, deliberately: it is inspectable and cheap, and this stage does not need a model.

## Data model

`leads`

| Column | Notes |
| --- | --- |
| id | `lead_…` |
| created_at | ISO timestamp of the call event |
| caller | Caller number as shown to the business |
| scenario | What the homeowner needs (no cooling, no heat, water heater, quote, tune-up) |
| service | Human-readable service label |
| zip | ZIP code captured from the call or the reply |
| event | answered / missed / voicemail / failed |
| urgency | unclassified / emergency / urgent / routine |
| status | answered / texted / qualified / handed_off |
| handoff_to | Who took the lead |
| simulated | Always 1 in this prototype |

`messages`

| Column | Notes |
| --- | --- |
| id | `msg_…` |
| lead_id | FK to leads |
| direction | outbound (to homeowner) / inbound (from homeowner) |
| channel | sms |
| body | Message text |
| created_at | ISO timestamp |
| simulated | Always 1 |

## Flows

**Missed call.** Event → lead created (`status = texted`) → outbound text stored → dashboard shows it.
**Answered call.** Event → lead created (`status = answered`) → no text is sent.
**Homeowner reply.** Reply stored as inbound → urgency classified → lead `status = qualified` → one follow-up text stored (emergency replies get an emergency-specific follow-up).
**Handoff.** Owner assigns the lead → `status = handed_off`, `handoff_to` recorded.

## Success metrics for a real pilot (not measured yet)

- Share of missed calls that get a reply at all.
- Median time from missed call to first outbound text.
- Share of texted leads that reply.
- Share of replying leads that become booked jobs.
- Owner's own answer to: "would you pay $199 a month to keep this?"

## Risks and constraints

- **Compliance.** Automated texts to US mobiles need consent and A2P 10DLC registration. Sending without it risks the number being blocked. This is the main reason telephony is not connected in the prototype.
- **Consent.** The homeowner called the business, which is a strong signal, but the text still needs an opt-out and a record of consent.
- **False urgency.** Keyword rules will misclassify some replies. The dashboard shows the words, so the owner can always judge for themselves.
- **Delivery risk.** A contractor's phone may already be answered by voicemail; the text still helps, but the "missed call" trigger has to come from the carrier or phone system, which is the next integration question.
- **No proof of demand yet.** Zero conversations with contractors have happened as of this build.

## Open questions

1. Where does the missed-call event come from: the carrier, a VoIP provider, or call forwarding to a tracking number?
2. Who owns the number the text comes from: the contractor's existing number, or a new one?
3. What happens at 2am: text only, or also a call-out to an on-call technician?
4. Is $199/month right for a shop with three trucks?
