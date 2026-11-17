/* ==========================================================================
   Mock data for the Devices prototype.
   Everything here is synthetic. No real merchant, customer or payment data
   belongs in this file.
   ========================================================================== */

/* Model catalogue. The `fit` / `inset` values reproduce how each photo is
   cropped inside its 40px tile in the Figma frame. */
const MODELS = [
  { name: 'US Moby 5500',       img: 'assets/devices/us-moby-5500.png',       fit: 'contain', inset: 0 },
  { name: 'Verifone MX915',     img: 'assets/devices/verifone-mx915.png',     fit: 'cover',   inset: 10 },
  { name: 'Ingenico IPP320',    img: 'assets/devices/ingenico-ipp320.png',    fit: 'cover',   inset: 5 },
  { name: 'Ingenico ISMP4',     img: 'assets/devices/ingenico-ismp4.png',     fit: 'contain', inset: 12.5 },
  { name: 'Ingenico Lane 7000', img: 'assets/devices/ingenico-lane-7000.png', fit: 'cover',   inset: 7.5 },
  { name: 'Ingenico Move 5000', img: 'assets/devices/ingenico-move-5000.png', fit: 'contain', inset: 7.5 },
  { name: 'Ingenico Lane 3000', img: 'assets/devices/ingenico-lane-3000.png', fit: 'cover',   inset: 0 },
  { name: 'Ingenico Link 2500', img: 'assets/devices/ingenico-link-2500.png', fit: 'contain', inset: 7.5 },
  { name: 'Ingenico Lane 3600', img: 'assets/devices/ingenico-lane-3600.png', fit: 'cover',   inset: 0 }
];

const STATUSES = ['Activated', 'Sent', 'Pending', 'Deactivated', 'Failed'];

const STATUS_STYLE = {
  Activated:   { cls: 'badge--activated',   dot: 'assets/icons/dot-success.svg' },
  Sent:        { cls: 'badge--sent',        dot: 'assets/icons/dot-success.svg' },
  Pending:     { cls: 'badge--pending',     dot: 'assets/icons/dot-warning.svg' },
  Deactivated: { cls: 'badge--deactivated', dot: 'assets/icons/dot-gray.svg' },
  Failed:      { cls: 'badge--failed',      dot: 'assets/icons/dot-error.svg' }
};

const DEVICE_BUSINESSES = [
  { name: 'Clubessential',   merchants: ['Clubessential', 'Clubessential Golf', 'CE Hospitality'] },
  { name: 'ClubReady',       merchants: ['ClubReady', 'ClubReady Studios'] },
  { name: 'ForeUp',          merchants: ['ForeUp', 'ForeUp Pro Shop'] },
  { name: 'PrestoSports',    merchants: ['PrestoSports'] },
  { name: 'VAP Integration', merchants: ['VAP Integration', 'VAP Events'] },
  { name: 'Vermont Systems', merchants: ['Vermont Systems', 'Vermont Rec'] }
];

const DEVICE_NAMES = [
  'Front Desk 1', 'Front Desk 2', 'Pro Shop', 'Bar Terminal', 'Poolside',
  'Member Services', 'Tennis Hut', 'Halfway House', 'Event Kiosk', 'Test Device',
  'Spa Reception', 'Golf Cart 4', 'Snack Bar', 'Back Office'
];

/* Deterministic PRNG so the table is identical on every reload. */
function mulberry32(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HEX = '0123456789abcdef';

function makeId(rand) {
  let s = '';
  for (let i = 0; i < 12; i++) s += HEX[Math.floor(rand() * 16)];
  return 'pdv_' + s;
}

function formatDate(d) {
  const date = d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  return date + ' ' + time;
}

function pick(rand, arr) { return arr[Math.floor(rand() * arr.length)]; }

/* Weighted so the table reads like a real fleet: mostly activated/sent. */
function pickStatus(rand) {
  const r = rand();
  if (r < 0.42) return 'Activated';
  if (r < 0.70) return 'Sent';
  if (r < 0.84) return 'Pending';
  if (r < 0.94) return 'Deactivated';
  return 'Failed';
}

function buildDevices(count) {
  const rand = mulberry32(20261028);
  const start = Date.UTC(2024, 1, 13, 15, 43);
  const end = Date.UTC(2026, 9, 5, 17, 3);
  const rows = [];

  for (let i = 0; i < count; i++) {
    const business = pick(rand, DEVICE_BUSINESSES);
    const created = new Date(start + rand() * (end - start));
    // Updated lands between a minute and ~40 days after creation.
    const updated = new Date(created.getTime() + 60000 + rand() * 3.5e9);
    const model = pick(rand, MODELS);

    rows.push({
      id: makeId(rand),
      business: business.name,
      merchant: pick(rand, business.merchants),
      deviceName: pick(rand, DEVICE_NAMES),
      model: model.name,
      modelImg: model.img,
      modelFit: model.fit,
      modelInset: model.inset,
      createdAt: created,
      updatedAt: updated,
      createdLabel: formatDate(created),
      updatedLabel: formatDate(updated),
      status: pickStatus(rand)
    });
  }

  return rows;
}

function modelByName(name) {
  return MODELS.filter(function (m) { return m.name === name; })[0];
}

/* ---------- Devices already in the fleet ----------

   Hand-written rather than generated, because each one stands for something
   the prototype is telling you about this business rather than for fleet
   texture. `phase2Only` keeps a row out of the table in Phase 1: Phase 1 is
   the beta, where the business is ordering its first devices onto an empty
   table, and an already-deployed device would contradict that. js/app.js does
   the filtering — see fleetRows() there.

   The dates are built in local time, not UTC, so the table reads 10 March
   2025 wherever it is opened; a UTC date renders as the 9th west of
   Greenwich. The time of day, the activation date, the id, the device name
   and the merchant are invented, as all data in this file is. */
const LANE_3000 = modelByName('Ingenico Lane 3000');
const LANE_3000_ORDERED = new Date(2025, 2, 10, 9, 42);
const LANE_3000_ACTIVATED = new Date(2025, 2, 14, 14, 18);

const EXISTING_DEVICES = [
  {
    id: 'pdv_7c41ab30e925',
    business: 'Clubessential',
    merchant: 'Clubessential',
    deviceName: 'Front Desk 1',
    model: LANE_3000.name,
    modelImg: LANE_3000.img,
    modelFit: LANE_3000.fit,
    modelInset: LANE_3000.inset,
    createdAt: LANE_3000_ORDERED,
    updatedAt: LANE_3000_ACTIVATED,
    createdLabel: formatDate(LANE_3000_ORDERED),
    updatedLabel: formatDate(LANE_3000_ACTIVATED),
    status: 'Activated',
    phase2Only: true
  }
];

/* The table holds no generated rows. The prototype's story is a business
   ordering its first devices, so the 137 synthetic rows that used to fill this
   page are not generated. buildDevices() is kept intact — put a count back
   here to restore them. Nothing else depends on the rows: the filter panel is
   built from STATUSES, MODELS and DEVICE_BUSINESSES, not from what is in the
   table. */
const DEVICE_ROWS = buildDevices(0).concat(EXISTING_DEVICES);

/* The fleet for the phase being shown, and the only list anything should
   render: a `phase2Only` row contradicts Phase 1's story of a business
   ordering its first devices onto an empty table. The phase lives in the
   ordering module's state, which is why devices.html loads js/order.js before
   this file. Both the table (js/app.js) and the Replace existing device
   dialog (js/replace-devices.js) read it, so they can never disagree. */
function fleetRows() {
  return DEVICE_ROWS.filter(function (d) { return !d.phase2Only || isPhase2(); });
}
