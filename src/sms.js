// Deterministic message templates and lead classification.
// Nothing here talks to a carrier. Every message is stored with simulated = 1.

export const SCENARIOS = {
  no_cooling: { service: 'AC not cooling', zip: '75080' },
  no_heat: { service: 'Furnace not heating', zip: '75204' },
  water_heater: { service: 'Water heater out', zip: '77007' },
  quote: { service: 'New system quote', zip: '85016' },
  maintenance: { service: 'Seasonal tune-up', zip: '76107' },
};

const BUSINESS = 'Northline Heating & Air';

export function missedCallText() {
  return `Hi, this is ${BUSINESS}. Sorry we missed your call. Reply with what is going on with your system and your ZIP code and we will get a technician out. Reply STOP to opt out.`;
}

export function followUpText() {
  return `Thanks, that helps. A technician will call you back shortly. If it is an emergency (no heat, no cooling, gas smell, or a leak), reply URGENT.`;
}

export function answeredText() {
  return '';
}

const EMERGENCY = [
  'no heat', 'no heating', 'no ac', 'no a/c', 'not cooling', 'not heating',
  'gas', 'smell', 'leak', 'flood', 'smoke', 'baby', 'infant', 'newborn',
  'elderly', 'freezing', 'urgent', 'emergency',
];

const URGENT = ['asap', 'today', 'tonight', 'right now', 'now', 'hot', 'cold', 'soon', 'quick'];

export function classify(text) {
  const t = String(text || '').toLowerCase();
  if (EMERGENCY.some((w) => t.includes(w))) return 'emergency';
  if (URGENT.some((w) => t.includes(w))) return 'urgent';
  return 'routine';
}
