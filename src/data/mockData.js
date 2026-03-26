// Deterministic seeded pseudo-random (no external dep)
function rand(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const SOURCE_MARKETS = [
  { code: 'US', weight: 38 },
  { code: 'CA', weight: 14 },
  { code: 'UK', weight: 22 },
  { code: 'AU', weight: 12 },
  { code: 'DE', weight: 8 },
  { code: 'FR', weight: 6 },
];

const DEST_MARKETS = [
  { code: 'ES', weight: 22 },
  { code: 'IT', weight: 16 },
  { code: 'FR', weight: 12 },
  { code: 'US', weight: 9 },
  { code: 'UK', weight: 8 },
  { code: 'AU', weight: 7 },
  { code: 'DE', weight: 7 },
  { code: 'MX', weight: 6 },
  { code: 'PT', weight: 7 },
  { code: 'GR', weight: 6 },
];

// FX rates at time of transaction (approximations)
const FX = {
  US: { ccy: 'USD', rate: 1.000 },
  CA: { ccy: 'CAD', rate: 0.739 },
  UK: { ccy: 'GBP', rate: 1.271 },
  AU: { ccy: 'AUD', rate: 0.648 },
  DE: { ccy: 'EUR', rate: 1.085 },
  FR: { ccy: 'EUR', rate: 1.085 },
};

function pick(items, seed) {
  const total = items.reduce((s, i) => s + i.weight, 0);
  let r = rand(seed) * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item.code;
  }
  return items[items.length - 1].code;
}

const START = new Date('2025-10-01').getTime();
const END = new Date('2026-03-25').getTime();
const TOTAL = 480;

const data = [];

for (let i = 0; i < TOTAL; i++) {
  // Growth curve: bias toward more recent dates (later months have higher volume)
  const progress = Math.pow(rand(i * 31 + 7), 0.65);
  const dateObj = new Date(START + progress * (END - START));
  const bookingDate = dateObj.toISOString().split('T')[0];

  const source = pick(SOURCE_MARKETS, i * 3 + 1);
  const dest = pick(DEST_MARKETS, i * 5 + 2);
  const { ccy, rate } = FX[source];

  // Status: ~67% confirmed, ~11% cancelled, ~22% declined
  const sr = rand(i * 7 + 3);
  const status = sr < 0.67 ? 'confirmed' : sr < 0.78 ? 'cancelled' : 'declined';

  // Product split: 62% CDW, 38% Excess (only for non-declined)
  const product = status !== 'declined'
    ? (rand(i * 11 + 4) < 0.62 ? 'CDW' : 'Excess')
    : null;

  // Pricing in USD then convert to source currency
  let usdAmount = null;
  let originalAmount = null;
  if (status !== 'declined') {
    const priceRand = rand(i * 13 + 5);
    const baseUSD = product === 'CDW'
      ? 80 + priceRand * 140   // $80–$220 USD
      : 35 + priceRand * 75;   // $35–$110 USD
    usdAmount = Math.round(baseUSD * 100) / 100;
    originalAmount = Math.round((baseUSD / rate) * 100) / 100;
  }

  const seq = String(i + 1).padStart(5, '0');
  const id = `BK-${seq}`;
  const policyNumber = status !== 'declined'
    ? `POL-${bookingDate.replace(/-/g, '')}-${String(i + 1).padStart(4, '0')}`
    : null;

  data.push({
    id,
    policyNumber,
    bookingDate,
    sourceMarket: source,
    destinationMarket: dest,
    productType: product,
    currency: status !== 'declined' ? ccy : null,
    originalAmount,
    exchangeRate: status !== 'declined' ? rate : null,
    usdAmount,
    status,
  });
}

data.sort((a, b) => a.bookingDate.localeCompare(b.bookingDate));

export default data;
