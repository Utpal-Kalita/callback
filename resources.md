# Resources

Starting points used to build and scope this prototype. All links were checked on 26 December 2026.

## The plan this came from

- Original zero-budget plan for CallBack (offer, pricing, 14-day sprint, 90-day milestones), shared by Utpal Kalita: https://chatgpt.com/s/t_6b2fcfd6c49881918be84f662037be98

## Telephony and compliance (the next build step)

- Twilio, A2P 10DLC registration for US application-to-person messaging: https://www.twilio.com/docs/messaging/compliance/a2p-10dlc
  - Why it matters: a US 10-digit number cannot send application messages at volume without brand and campaign registration. This is the gate between the prototype and real texts.
- FCC, Stop Unwanted Robocalls and Texts (consumer-facing summary of the rules behind consent and opt-out): https://www.fcc.gov/consumers/guides/stop-unwanted-robocalls-and-texts

## Platform

- Cloudflare Workers docs: https://developers.cloudflare.com/workers/
- Cloudflare Durable Objects docs (SQLite-backed storage, which holds the lead store here): https://developers.cloudflare.com/durable-objects/

## Market context

- US Bureau of Labor Statistics, Heating, Air Conditioning, and Refrigeration Mechanics and Installers (occupational outlook, establishment and employment size): https://www.bls.gov/ooh/installation-maintenance-and-repair/heating-air-conditioning-and-refrigeration-mechanics-and-installers.htm
- Google Business Profile (where a contractor's inbound calls and reviews live): https://www.google.com/business/

## Notes

- No carrier account, phone number or paid service is used by this repository.
- The prospect list in `docs/prospects.md` is compiled from public business listings only. No one on it has been contacted.
