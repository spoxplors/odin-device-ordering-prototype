/* ==========================================================================
   Shared state and chrome for the device ordering flow.

   Cart, delivery destination, who the order is for, the shipping address and
   submitted orders live in localStorage so the four pages share them. Every
   access is wrapped: in a private window or with site data blocked the reads
   come back empty and the pages still render.
   ========================================================================== */

const STORE_KEY = 'odin.deviceOrdering.v1';

const DEFAULT_STATE = {
  cart: {},
  /* 'US' | 'CA' — the region being ordered in, and the prototype's single
     delivery destination. It decides which devices are on offer, which
     currency they are priced in, and what the shipping address looks like.
     It replaced a free-standing `country`, which had had no control since the
     catalogue's controls row was removed. State saved before this change
     still carries that `country`; it is ignored, and the region defaults to
     the United States so nothing renders empty. */
  region: 'US',
  /* 1 = ordering form only, nothing charged.
     2 = payment added: real totals, and a card / payout choice unless the
         merchant is a government entity.
     Set from ?phase= on entry and switchable in the prototype bar. */
  phase: 1,
  /* 'standard'   = pays in Odin, by card or from next month's payout.
     'government' = pays nothing in Odin; the order goes to a sales rep, who
                    sends a purchase order and invoice outside the platform.
     Phase 2 only — Phase 1 has no such branch and ignores this. */
  merchantType: 'standard',
  /* 'card' | 'payout'. No longer read: the checkout offers no choice, and
     effectivePaymentMethod() returns 'card' for every standard merchant. Kept
     so state saved before that change still loads cleanly, and because
     flow.md has not retired the payout option. It never held card details —
     the CHOICE only, as the payment section in checkout.html explains. */
  paymentMethod: 'card',
  /* 'merchant' = signed-in merchant ordering for themselves.
     'ops'      = internal operations ordering on a merchant's behalf, which
                  requires an explicit merchant choice before submit. */
  mode: 'merchant',
  business: 'Clubessential',
  merchant: 'Clubessential',
  /* Phase 1: who the order is for is chosen on the order page before the
     catalogue shows. `businessChosen` is what lifts that gate; `division` is
     the first step for a user whose access sits at division level. */
  division: '',
  businessChosen: false,
  /* 'division' | 'business'. What the signed-in user's access covers. Real
     Odin would read it off the account; here the prototype bar sets it.
     Phase 1 only. */
  accessLevel: 'division',
  /* null = use the business's address on file for the current region. */
  address: null,
  /* Delivery contact the user has typed over the business owner on file. All
     empty means no override: currentContact() then answers with the owner. */
  contact: { firstName: '', lastName: '', phone: '' },
  /* 'standard' | 'nextDay'. The checkout always opens on standard. */
  shippingMethod: 'standard',
  /* Per-device availability and stock as internal ops has edited them, keyed
     by device id: { 'victa-portable': { available: false, stock: 12 } }.
     Only devices that have been edited appear here — everything else falls
     back to DEVICE_SUPPLY_DEFAULTS in js/devices-catalogue.js, which is what
     deviceSupply() below is for. It spans both regions, because the admin
     settings page lists every device on offer rather than one region's. */
  deviceSupply: {},
  /* The devices this order replaces, chosen in the Replace existing device
     dialog on the Devices page. Each entry is a SNAPSHOT — id, device name and
     model — not a reference: js/data.js, which holds the fleet, is loaded on
     devices.html alone, so the checkout and the order summary have no way to
     look a device up again. Empty means an ordinary new-device order, which is
     every Phase 1 order. */
  replacing: [],
  orders: []
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return Object.assign({}, DEFAULT_STATE);
    return Object.assign({}, DEFAULT_STATE, JSON.parse(raw));
  } catch (e) {
    return Object.assign({}, DEFAULT_STATE);
  }
}

function saveState(s) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch (e) {
    /* Nothing persists this session; the page still works. */
  }
}

const state = loadState();

function commit() { saveState(state); }

/* ?phase=1|2 is how index.html picks a phase to open. It is sticky:
   once set it stays until the prototype bar or another ?phase= changes it. */
(function applyPhaseFromUrl() {
  const asked = Number(new URLSearchParams(location.search).get('phase'));
  if (asked === 1 || asked === 2) {
    state.phase = asked;
    commit();
  }
})();

function isPhase2() { return state.phase === 2; }

/* ---------- Region ---------- */

/* The whole record, not the code: callers want its currency, tax band,
   shipping rate and address labels as often as its name. */
function currentRegion() { return regionOf(state.region); }

/* Switching region changes what is for sale, so the cart cannot survive it —
   every device belongs to exactly one region and a Victa in a Canadian order
   is a thing the real product could never produce. The address goes too: it
   is the business's address for the old region, in the old region's format,
   and keeping it would put a US state in a Canadian form.

   Placed orders go with them, on the same reasoning and at the user's
   instruction: a reviewer in one region must not be able to read orders from
   the other, and Orders, the order summaries and the Devices table all read
   from the same place. Clearing is what the user asked for over filtering, so
   switching region DISCARDS every order placed before it — there is no
   undo, and a region switch is as destructive as Reset prototype for them.
   That is why `money()` still takes a region per order: an order can outlive
   a switch inside one page's lifetime, and the confirmation screen is still
   on screen when the bar is used. */
function setRegion(code) {
  const next = regionOf(code).code;
  if (next === state.region) return;
  state.region = next;
  state.cart = {};
  state.replacing = [];
  state.address = null;
  state.orders = [];
  /* `state.deviceSupply` deliberately survives this: it is catalogue
     configuration covering BOTH regions, set by internal ops rather than by
     the person ordering, and a US device's stock is none of a switch to
     Canada's business. Only *Reset prototype* clears it. */
  commit();
}

/* Phase 1 has no government branch, so the merchant type only bites in Phase 2. */
function isGovernment() { return isPhase2() && state.merchantType === 'government'; }

/* ---------- Who is ordering ---------- */

/* 'ops' is internal operations ordering on a merchant's behalf. It is set in
   the prototype bar and decides two things: the merchant has to be chosen
   deliberately before submit, and the Device Admin nav item and page are
   theirs alone — see js/shell.js and device-admin.html. Both phases. */
function isOps() { return state.mode === 'ops'; }

/* ---------- Device supply: availability and stock ----------

   What the Device Admin page reads and writes. The defaults live with the
   catalogue; the edits live in state, so nothing here ever mutates DEVICES.
   ------------------------------------------------------------------------ */

/* Always a fresh object, so a caller cannot write through it into state and
   skip commit(). An unknown id answers with an available device at no stock
   rather than throwing: the page renders from DEVICES, so it cannot ask for
   one that does not exist, but an id stored before a device was renamed can
   still be read back out of localStorage. */
function deviceSupply(deviceId) {
  const base = DEVICE_SUPPLY_DEFAULTS[deviceId] || { available: true, stock: 0 };
  const edited = (state.deviceSupply || {})[deviceId] || {};
  return {
    available: typeof edited.available === 'boolean' ? edited.available : base.available,
    stock: typeof edited.stock === 'number' ? edited.stock : base.stock
  };
}

/* Both values are written together, because the admin page saves a row at a
   time. Stock is clamped and squared off to a whole number here rather than
   in the page, so no caller can land a negative or a fraction in state. */
function setDeviceSupply(deviceId, next) {
  if (!state.deviceSupply) state.deviceSupply = {};
  state.deviceSupply[deviceId] = {
    available: !!next.available,
    stock: Math.max(0, Math.min(9999, Math.floor(Number(next.stock) || 0)))
  };
  commit();
}

/* What the ordering flow asks, rather than the two raw values: a device can
   be ordered when ops has it switched on AND there is stock to take from. A
   device switched on with nothing in stock reads as out of stock, not as
   withdrawn — the catalogue says so in its own words. */
function isOrderable(deviceId) {
  const supply = deviceSupply(deviceId);
  return supply.available && supply.stock > 0;
}

function stockFor(deviceId) { return deviceSupply(deviceId).stock; }

/* The most that may be in the cart for one device: stock first, the flow's
   own ceiling of 99 second. An unavailable device is 0, which is what makes
   setQty() below drop it. */
function maxOrderable(deviceId) {
  const supply = deviceSupply(deviceId);
  return supply.available ? Math.min(99, supply.stock) : 0;
}

/* Anything in the cart the current supply will not honour. Carts outlive the
   admin page — ops can withdraw a device or cut its stock while it is sitting
   in someone's cart — so the checkout checks rather than trusting that
   setQty() caught it on the way in. Empty means the cart can be submitted. */
function cartIssues() {
  return cartLines().map(function (l) {
    const supply = deviceSupply(l.device.id);
    if (!supply.available) return { device: l.device, qty: l.qty, stock: supply.stock, reason: 'unavailable' };
    if (supply.stock === 0) return { device: l.device, qty: l.qty, stock: 0, reason: 'out-of-stock' };
    if (l.qty > supply.stock) return { device: l.device, qty: l.qty, stock: supply.stock, reason: 'short' };
    return null;
  }).filter(Boolean);
}

/* What one line's problem reads as, in one place so the checkout callout and
   the line note cannot drift apart. */
function issueText(issue) {
  if (issue.reason === 'unavailable') return issue.device.name + ' is no longer available to order.';
  if (issue.reason === 'out-of-stock') return issue.device.name + ' is out of stock.';
  return 'Only ' + issue.stock + ' of ' + issue.device.name +
    (issue.stock === 1 ? ' is' : ' are') + ' in stock — your order is for ' + issue.qty + '.';
}

/* Placing an order takes its devices out of stock. Availability is left
   alone: a device selling out is not a device ops has withdrawn, and the
   catalogue tells those two apart. Orders placed before this existed took
   nothing, and *Reset prototype* puts every figure back. */
function takeStockForOrder(lines) {
  lines.forEach(function (l) {
    const supply = deviceSupply(l.id);
    setDeviceSupply(l.id, { available: supply.available, stock: Math.max(0, supply.stock - l.qty) });
  });
}

/* ---------- Replacing existing devices ----------
   Phase 2 only, like the dropdown that sets it: Phase 1's Devices table has no
   existing devices to replace, and a list left over from a Phase 2 session
   must not surface after a switch down to Phase 1. */

function replacingDevices() {
  if (!isPhase2()) return [];
  return Array.isArray(state.replacing) ? state.replacing : [];
}

function setReplacing(list) {
  state.replacing = (list || []).map(function (d) {
    return { id: d.id, deviceName: d.deviceName, model: d.model };
  });
  commit();
}

/* The one rendering of a replacement list, used by the checkout, the
   confirmation and the order summary so the three cannot drift apart. */
function replacedListHtml(list) {
  return '<div class="replaced">' + list.map(function (d) {
    return '<div class="replaced__item">' +
      '<span class="ms ms--secondary" aria-hidden="true">swap_horiz</span>' +
      '<span class="replaced__body">' +
        '<span class="replaced__name">' + esc(d.deviceName) + '</span>' +
        '<span class="replaced__meta">' + esc(d.model) + ' · <span class="device-id">' +
          esc(d.id) + '</span></span>' +
      '</span>' +
    '</div>';
  }).join('') + '</div>';
}

/* 'card' | 'invoice' — what the order will actually be settled by.

   A standard merchant is always 'card': the payout option was removed from the
   checkout, and reading state.paymentMethod here would let a 'payout' stored
   before that change decide an order with no UI left to change it back.
   'payout' can still arrive on an OLD order record, which is why the
   confirmation in checkout.html still has a branch for it. */
function effectivePaymentMethod() {
  if (!isPhase2()) return 'none';
  return isGovernment() ? 'invoice' : 'card';
}

/* The payout a deduction would come out of: next calendar month. */
function nextPayoutMonth() {
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() + 1);
  return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

/* ---------- Escaping: every value below reaches the DOM via innerHTML ---------- */

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

/* ---------- Business / address ---------- */

function businessByName(name) {
  return BUSINESSES.filter(function (b) { return b.name === name; })[0] || BUSINESSES[0];
}

/* The shipping address defaults to the business address on file and is only
   overridden once the user edits it (flow.md Phase 1, step 2). */
function currentAddress() {
  if (state.address) return state.address;
  const addresses = businessByName(state.business).addresses;
  return Object.assign({}, addresses[currentRegion().code] || addresses.US);
}

/* The delivery contact defaults to the business owner on file and is only
   overridden once the user edits it. */
function contactOverridden() {
  const c = state.contact || {};
  return !!(c.firstName || c.lastName || c.phone);
}

function currentContact() {
  if (contactOverridden()) return Object.assign({ firstName: '', lastName: '', phone: '' }, state.contact);
  const owner = businessByName(state.business).owner;
  return { firstName: owner.firstName, lastName: owner.lastName, phone: owner.phone };
}

function resetContactToBusiness() {
  state.contact = { firstName: '', lastName: '', phone: '' };
  commit();
}

/* The two ways an order can ship. Standard is included in the price; next day
   is costed by hand and goes on the final invoice, so neither adds a figure to
   the order total. */
const SHIPPING_METHODS = {
  standard: {
    label: 'Standard Delivery (2-5 working days)',
    name: 'Standard Delivery',
    text: 'Free shipping included in device order price',
    summary: 'Free'
  },
  nextDay: {
    label: 'Next Day Delivery (Order before 12pm to receive next day)',
    name: 'Next Day Delivery',
    text: 'Cost will be calculated and provided on final invoice',
    summary: 'Calculated on final invoice'
  }
};

function currentShippingMethod() {
  return SHIPPING_METHODS[state.shippingMethod] ? state.shippingMethod : 'standard';
}

function resetAddressToBusiness() {
  state.address = null;
  commit();
}

/* ---------- Cart ---------- */

/* Both of these read the region's devices rather than all of them, so a cart
   entry that somehow outlived a region switch cannot be counted or charged. */
function cartLines() {
  return devicesForRegion(state.region)
    .filter(function (d) { return (state.cart[d.id] || 0) > 0; })
    .map(function (d) {
      const qty = state.cart[d.id];
      return { device: d, qty: qty, lineTotal: d.price * qty };
    });
}

function cartCount() {
  return devicesForRegion(state.region).reduce(function (n, d) { return n + (state.cart[d.id] || 0); }, 0);
}

/* The one place a cart quantity is written, so the stock ceiling is enforced
   here rather than in each of the three controls that call it. A device ops
   has withdrawn has a ceiling of 0, so setting any quantity on it removes the
   line instead of adding one. */
function setQty(deviceId, qty) {
  const ceiling = maxOrderable(deviceId);
  const n = Math.max(0, Math.min(ceiling, Math.floor(Number(qty) || 0)));
  if (n === 0) delete state.cart[deviceId];
  else state.cart[deviceId] = n;
  commit();
}

function addToCart(deviceId, qty) {
  setQty(deviceId, (state.cart[deviceId] || 0) + (Number(qty) || 1));
}

/* The replacement list is part of the same intent as the cart — this order is
   replacing those devices — so it goes when the cart goes, and a new order
   starts from the Devices page again rather than inheriting the last one's. */
function clearCart() {
  state.cart = {};
  state.replacing = [];
  commit();
}

/* ---------- Totals ----------
   There is no discount in either phase. Phase 1 shows the order total but
   takes no payment at the time of order; shipping and tax are not calculated.

   Phase 2 adds tax from the PLACEHOLDER table in js/devices-catalogue.js, so
   there is a real amount for the card or payout choice to act on. Those rates are indicative, not a tax calculation —
   the checkout says so on screen. */

function totals() {
  const lines = cartLines();
  const subtotal = lines.reduce(function (sum, l) { return sum + l.lineTotal; }, 0);

  if (!isPhase2()) {
    return {
      lines: lines,
      subtotal: subtotal,
      discount: 0,
      shipping: 0,
      tax: 0,
      taxLabel: 'Tax',
      taxNote: null,
      total: subtotal
    };
  }

  /* Nothing in the cart means nothing to ship, so the flat rate stays off. */
  const shipping = 0;
  const band = taxFor(state.region);
  const tax = (subtotal + shipping) * band.rate;

  return {
    lines: lines,
    subtotal: subtotal,
    discount: 0,
    shipping: shipping,
    tax: tax,
    taxLabel: band.label,
    taxNote: band.note || null,
    total: subtotal + shipping + tax
  };
}

/* ---------- Orders ---------- */

function makeOrderNumber() {
  const n = String(state.orders.length + 1).padStart(4, '0');
  return 'ORD-' + new Date().getFullYear() + '-' + n;
}

/* The order record carries the payment METHOD and nothing else about payment.
   No card number, expiry, CVC or last four digits is written here, to
   localStorage, or anywhere else — see the payment section in checkout.html. */
function submitOrder() {
  const t = totals();
  const method = effectivePaymentMethod();
  const order = {
    number: makeOrderNumber(),
    placedAt: new Date().toISOString(),
    phase: state.phase,
    business: state.business,
    merchant: state.merchant,
    merchantType: isPhase2() ? state.merchantType : 'standard',
    paymentMethod: method,
    /* The region is recorded so this order keeps its own currency when it is
       re-read after the prototype has been switched to the other region. */
    region: state.region,
    country: currentRegion().country,
    address: currentAddress(),
    contact: currentContact(),
    shippingMethod: currentShippingMethod(),
    /* Snapshotted onto the order, so the summary still shows what this order
       replaced long after state.replacing has been cleared for the next one. */
    replacing: replacingDevices(),
    lines: t.lines.map(function (l) {
      return { id: l.device.id, name: l.device.name, qty: l.qty, unit: l.device.price, lineTotal: l.lineTotal };
    }),
    subtotal: t.subtotal,
    discount: t.discount,
    shipping: t.shipping,
    tax: t.tax,
    taxLabel: t.taxLabel,
    total: t.total,
    /* A government order is not on its way until the purchase order and
       invoice have been dealt with outside Odin, so it does not start as
       In transit the way every other order does. */
    status: method === 'invoice' ? 'Awaiting purchase order' : 'Order Placed'
  };
  /* The history starts with the placement; each status change appends to it. */
  order.history = [{ event: 'Order placed', status: order.status, at: order.placedAt, by: currentActorName() }];
  state.orders.unshift(order);
  takeStockForOrder(order.lines);
  clearCart();
  state.shippingMethod = 'standard';
  /* The next order starts by choosing its business again. */
  state.businessChosen = false;
  state.division = '';
  commit();
  return order;
}

/* ---------- Order status ----------
   Lifecycle: Order Placed, then Central Ops marks it Shipped or Canceled from
   the order summary. Phase 2 government orders start at Awaiting purchase order
   and can be moved the same way. There is no sign-in in the prototype, so the
   "by" on each event is a fixed name per role. */
const ORDER_ACTORS = { ops: 'Tony Stark', merchant: 'Pepper Potts' };

function currentActorName() { return ORDER_ACTORS[state.mode] || ORDER_ACTORS.ops; }

/* Orders saved before this lifecycle existed say 'In transit'. */
function orderStatus(order) { return order.status === 'In transit' ? 'Order Placed' : order.status; }

function orderIsOpen(order) {
  const s = orderStatus(order);
  return s !== 'Shipped' && s !== 'Canceled';
}

function orderHistory(order) {
  return order.history && order.history.length ? order.history
    : [{ event: 'Order placed', status: orderStatus(order), at: order.placedAt, by: ORDER_ACTORS.ops }];
}

function setOrderStatus(order, status, tracking) {
  order.history = orderHistory(order).concat([
    { event: 'Order status updated', status: status, at: new Date().toISOString(), by: currentActorName(),
      tracking: tracking || '' }
  ]);
  order.status = status;
  if (tracking) order.trackingNumber = tracking;
  commit();
}

function statusBadgeHtml(status) {
  const cls = status === 'Shipped' ? 'badge--success'
    : status === 'Canceled' ? 'badge--error'
    : status === 'Order Placed' || status === 'In transit' ? 'badge--brand' : 'badge--neutral';
  return '<span class="badge badge--status ' + cls + '">' + esc(status === 'In transit' ? 'Order Placed' : status) + '</span>';
}

function orderByNumber(num) {
  return state.orders.filter(function (o) { return o.number === num; })[0];
}

function addressLines(a) {
  return [a.company, a.line1, a.line2, a.city, a.region, a.postcode, a.country]
    .filter(function (v) { return v; });
}

function formatPlaced(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) +
    ' ' + d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' });
}

/* ==========================================================================
   Shared flow controls.

   The catalogue lays the cart out itself, beside the page title, so the
   control is a separate piece. renderFlowBar() composed it with a breadcrumb
   for the screens deeper in the flow; nothing calls it any more.
   ========================================================================== */

/* deliverToHtml() and bindDeliverTo() used to live here — a Deliver to select
   over COUNTRIES, last seen in the catalogue's controls row. The region in the
   prototype bar is the delivery destination now, so both they and COUNTRIES
   are gone rather than left dead: two competing destinations would be worse
   than none. git history has them if the control is ever wanted back. */

function cartButtonHtml() {
  return '<a class="btn btn--secondary" href="checkout.html">' +
    '<span class="ms" aria-hidden="true">shopping_cart</span>' +
    '<span>Cart</span>' +
    '<span class="badge badge--neutral" id="flow-cart-count">' + cartCount() + '</span>' +
  '</a>';
}

/* ---------- Toast ----------
   Atlas publishes no toast, so .atlas .flow-toast in css/atlas-components.css
   is composed from tokens. One element is reused per page: a second message
   replaces the first rather than stacking below it, and restarts the three
   seconds.

   role="status" announces it politely rather than interrupting — by the time
   it appears the cart count beside the page title has already changed, so the
   toast is confirmation and not the only signal. */

let flowToastTimer;

function showFlowToast(message, position) {
  let toast = document.getElementById('flow-toast');

  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'flow-toast';
    toast.className = 'flow-toast';
    toast.setAttribute('role', 'status');
    /* Inside .atlas, or the component's scoped rules do not reach it. */
    document.querySelector('.atlas').appendChild(toast);
  }

  toast.classList.toggle('flow-toast--top', position === 'top');
  toast.innerHTML =
    '<span class="ms ms--success" aria-hidden="true">check_circle</span>' +
    '<span>' + esc(message) + '</span>';

  /* Replay the slide when a toast lands while one is already showing. */
  toast.classList.remove('is-visible');
  void toast.offsetWidth;
  toast.classList.add('is-visible');

  clearTimeout(flowToastTimer);
  flowToastTimer = setTimeout(function () {
    toast.classList.remove('is-visible');
  }, 3000);
}

function renderFlowBar(mount, crumbs) {
  const trail = crumbs.map(function (c, i) {
    const last = i === crumbs.length - 1;
    const label = esc(c.label);
    return (c.href && !last ? '<a class="flowbar__crumb link" href="' + esc(c.href) + '">' + label + '</a>'
                            : '<span class="flowbar__crumb flowbar__crumb--current">' + label + '</span>') +
      (last ? '' : '<span class="ms flowbar__sep" aria-hidden="true">chevron_right</span>');
  }).join('');

  mount.innerHTML =
    '<div class="flowbar__left">' + trail +
      '<span class="badge badge--brand flowbar__beta">BETA</span>' +
    '</div>' +
    '<div class="flowbar__right">' + cartButtonHtml() + '</div>';
}

