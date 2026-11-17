# Handover — Odin device ordering POC

Last updated: 17 November 2026

Picking this up fresh: read this file top to bottom first. *Decisions already
made* and *Gotchas worth knowing* are the two sections that will save you
repeating work — several of them were arrived at the hard way. `README.md`
covers the same ground in more detail for the Devices page and the flow.

## Where this stands

Five things exist and work:

1. **The Odin Devices list page** (`devices.html`) — a static replica of the live
   portal page, styled in Odin green. Its table is empty in Phase 1 and holds
   one existing device in Phase 2, both on purpose; see *Decisions*.
2. **Phases 1 and 2 of the device ordering flow** — the same five screens on
   **Atlas** tokens in Xplor Pay purple, entered from the *Order devices* button
   on the Devices page. Which phase is live is a setting, not a separate set of
   pages: see *Phases are a setting* below.
3. **A Device Admin page** (`device-admin.html`) — internal ops only, in
   both phases: every device on offer in both regions, with its status, stock
   and price, and status and stock editable in place. The nav item and the
   page are hidden from a merchant. **What ops sets there governs the
   ordering flow**: an unavailable device cannot be added to a cart, a
   quantity cannot exceed stock, a stale cart is refused at the checkout, and
   placing an order takes its devices out of stock. See *Decisions*.
4. **`index.html`** — the way in. It carries the opportunity statement and
   one *Start Prototype* button, which always opens Phase 1. **Read the
   warning in *Publishing* before pushing it:** its copy is internal.
5. **A published copy.** The whole prototype is on GitHub Pages at
   <https://spoxplors.github.io/odin-device-ordering-prototype/> so the link can
   be shared with colleagues. Read *Publishing* below before pushing anything.

The flow renders **inside the Odin content area**, not as a full page: every
screen draws the Odin app bar and sidebar and puts its own content straight onto
the page background — no panel, no **Devices** heading above it.

Everything below was driven end to end in a browser and verified. **None of it
has been reviewed by a human.** The user has been steering it screen by screen,
so the *Decisions* section is where their instructions are recorded — read it
before changing anything there.

**Everything is committed and pushed**, as of 17 November 2026: `main` is
clean, in step with `origin/main`, and the live site is built from it. The
history is below, newest first — not counting the commit that recorded this
line, which lands on top of it.

- `684bc1d` — Carry Order devices onto Orders, and name each order's type
- `123b2a1` — Add a Device Admin page, and let stock govern the ordering flow
- `bd5832e` — Add an existing device and a replace-device path, both Phase 2
- `7700d86` — Fix device images overflowing their box in Safari
- `a8f0eb8` — Make the starter page the opportunity statement
- `aec87c3` — Add US and Canada regions to the ordering flow
- `b446764` — Empty the Devices table, add a cart toast, simplify Phase 2
- `261d0a2` — Use the real device prices, in USD
- `b53c27b` — Make the sidebar collapse button work
- `a9fa4f8` — Add a phone field to the checkout's contact card
- `b0ca118` — Remove the catalogue's controls row
- `b9d1d51` — Record publication and this round's changes in the handover
- `96d10b0` — Device ordering prototype for Odin

The loose end worth knowing about before you start is the note under *The
Devices table is empty on purpose*: ordering does not fill it back in. Nobody
has asked for it; it would be real work.

Most recent round of changes, in order:

- **Internal ops has a Device Admin page.** A third item in the sidebar's
  **Devices** group, shown only while *Ordering as* is **Internal ops**, opens
  `device-admin.html`: one row per device across both regions, with device
  name, region, status, stock and price, and *Edit* on each row turning Status
  and Stock into controls in place. Saving writes `state.deviceSupply`
  through `setDeviceSupply()`, so the values survive navigation and a region
  switch and are cleared only by *Reset prototype*. Four bullets in
  *Decisions* cover the shape of it.
- **Availability and stock now govern the ordering flow**, in both phases and
  both modes, which the user asked for after the page itself. A withdrawn
  device keeps its place in the catalogue, dimmed and badged *Not available*,
  and its detail page refuses *Add to cart* with the reason; one at zero stock
  reads *Out of stock* the same way. The quantity stepper is capped at what is
  left after what is already in the cart, `setQty()` enforces the same ceiling
  for every control that writes a quantity, the checkout refuses to submit a
  cart the current supply will not honour and says which line is wrong, and
  **placing an order takes its devices out of stock** — so the Device Admin
  figures move as orders are placed. Four bullets in *Decisions*.
- **Order devices is a dropdown in Phase 2, with a replace path behind it.**
  *Order new devices* is the flow as it was; *Replace existing device* opens a
  dialog to pick which devices this order replaces, and that list is then
  carried through the checkout, the confirmation and the order summary. The
  control is on **both** `devices.html` and `orders.html`, from the same
  script, and the dialog's header row carries a *select all*. See the bullet
  in *Decisions*.
- **Orders has an Order type column** — *Replacement devices* when the order
  carries a replacement list, *New devices* when it does not. See the bullet
  in *Decisions*.
- **The Devices table has one existing device, in Phase 2 only.** An Ingenico
  Lane 3000 at Clubessential, ordered 10 March 2025 and Activated. It is
  hand-written in `js/data.js` and carries `phase2Only`, so Phase 1 still opens
  on *No devices yet.* See the bullet in *Decisions*.
- **Device images no longer overflow their box in Safari.** The image boxes
  size their image by the flex line instead of a percentage max-height. See
  the bullet in *Decisions* and the Safari entry in *Gotchas*.
- **The starter page is now the opportunity statement.** The three phase
  cards and their three *Open Phase N* buttons are gone; in their place are
  the user's own copy — problem context, impact, desired outcome, the plan by
  phase and the PRD dates — and a single **Start Prototype** button near the
  top that always opens Phase 1. **The copy is internal and the site is
  public: see the warning in *Publishing*.**
- **The prototype sells into two regions now, and they do not overlap.** A
  **Region** dropdown in the prototype settings bar switches between the
  **United States** and **Canada**. The United States keeps the two Verifone
  Victa devices, priced in USD. Canada gets two Ingenico devices — **Link 2500
  LE** and **Lane 3600**, both at 400.00 — priced in CAD, and the Victa devices
  are not offered there at all. Six bullets in *Decisions* cover what the
  region decides and why; read them before changing any of it.
- **Every amount now carries its ISO code** — `$522.17 USD`, `$400.00 CAD` —
  on every screen, because `money()` appends it. An order records the region it
  was placed in and is formatted in that region's currency, so nothing is ever
  relabelled under a reader. Switching region **discards** the orders placed
  before it, which the user asked for after the rest of this round — see the
  bullet in *Decisions*, because it cannot be undone.
- **The region replaced the delivery country**, which closes an open item that
  stood here for two rounds: `state.country` had had no control since the
  catalogue's controls row was removed. Shipping and tax key off the region,
  `COUNTRIES` and the dead `deliverToHtml()` / `bindDeliverTo()` are gone, and
  the checkout's Country field is now read-only.
- **The shipping address changes shape with the region** — *State* and *ZIP
  code* in the United States, *Province* and *Postal code* in Canada, each with
  a picker over that region's own list.
- **Phase 2 lost three things on the user's instruction**: the beta callout on
  the device detail page, the *order is placed once payment completes* callout
  on the checkout, and the card / payout choice. A standard merchant now goes
  straight to the card fields. Phase 1 and the government branch are untouched.
- **Add to cart no longer leaves the device detail page.** It updates the cart
  count in the page head and raises a toast instead of jumping to the
  checkout. See the bullet in *Decisions*.
- **The Devices table starts empty.** The 137 synthetic rows are no longer
  generated, so the page opens on *No devices yet.* — the user wants the
  prototype to begin before any device has been ordered. See the bullet in
  *Decisions*, including the fact that ordering does not fill the table back in.
- **The device prices are the user's real figures** — Victa Portable 522.17,
  Victa Mobile 549.63 — **and the currency moved from GBP to USD** with them.
  Shipping and tax are still invented; see *Open items*.
- **The sidebar collapses.** Its collapse button now works on every page that
  draws the shell, toggling to a 72px icons-only rail and back. The preference
  is remembered — see the bullet in *Decisions*.
- **The checkout's Contact card became *Delivery Contact Information***, gained
  a description reading *Optionally add contact information for delivery
  updates.* and a **Contact phone number** field under Email, sharing Email's
  *Used for delivery updates only.* helper. `state.contact` grew a `phone`.
- **The catalogue's controls row was removed** — the *Deliver to* control and
  the filter chips both, on the user's instruction. The catalogue now shows
  every device, and the chips survive only as the plain `.tag`s on each card.
  This took the last writer of `state.country` with it, which stood as an open
  item until the Region dropdown replaced the whole idea.

The round before that:

- **The prototype was published** — a public GitHub repo and a GitHub Pages
  site. See *Publishing* below; it changes what may go into a commit.
- `prototype-start.html` became **`index.html`**, and what was `index.html` —
  the Odin Devices page — became **`devices.html`**. Pages serves `index.html`
  at the site root and the user chose the starter page as the landing page.
  Every link, the nav entry in `js/shell.js` and the comments in `js/order.js`
  and `js/prototype-bar.js` moved with them
- **the prototype settings bar went onto every page except the starter page**,
  `devices.html` included — see the bullet in *Decisions* for the script
  collision that caused, which is the one trap in this round
- **the *Available to order* badge stopped being a pill** and took the Atlas
  Badge component's 4px radius. Every other badge stays a pill, deliberately
- **the gap under every page head halved** to one `--space-gap-section` (32px).
  The user asked for it on checkout first, then for all pages
- the catalogue's card image boxes came down from 320px to **250px**
  (`.atlas .device-card__media`), and the device detail page's hero box from
  560px to **450px** (`.atlas .detail__media`)
- the order summary gained a *Back to orders* link, as must any summary page
  added later

The round before that again:

- **Phase 2 was built**: real totals in place of the beta discount, a payment
  section on checkout (card or next month's payout), a government-entity branch
  that takes no payment in Odin at all, and a prototype settings bar for driving
  all of it. Read *Card data* and *Phases are a setting* below before changing
  any of it
- `index.html` was added — a starter page listing the three phases
  and what each contains, with a single button into Phase 1 (the user chose
  `devices.html`, the Devices page, over the catalogue) and the Phase 2 and 3
  buttons disabled until those are built
- the flow bar came off `order-summary.html` too, along with that page's
  *Order Devices* button — **no page has a flow bar now**, and `renderFlowBar()`
  in `js/order.js` and the `.flowbar*` rules in `css/order.css` are dead code
- the flow bar came off `checkout.html` (both its screens) and `device.html`
- `checkout.html` gained a page title, and *Edit order* now opens a Cart dialog
  instead of linking back to the catalogue
- *Included accessories* on both devices became the device name plus *Charger*
- a back link went onto `device.html` (*Back*) and all three of `checkout.html`'s
  screens (*Return to Devices*), all reaching `order.html`

```bash
node .claude/serve.js   # http://localhost:4178
```

No build step, no dependencies.

## What is where

| | |
|---|---|
| `index.html` | Starter page — the opportunity statement and the one way in. `css/prototype-start.css` |
| `devices.html` | Devices list (Odin green). `css/styles.css`, `js/app.js`, `js/data.js`, plus the ordering state module for the prototype bar and, in Phase 2, the Atlas stylesheets for the Order devices control |
| `js/replace-devices.js` | The Order devices control on `devices.html` **and** `orders.html`, and the Replace existing device dialog behind it. Each page supplies an empty `#order-action` and an `#atlas-layer` |
| `device-admin.html` | Device Admin — every device's status, stock and price, editable in place. Internal ops only. `js/device-admin.js` |
| `js/shell.js` | The Odin app bar and sidebar, shared by all seven pages; also the sidebar's collapse toggle, and the ops-only nav item |
| `order.html` | Catalogue — device cards. No filters, no *Deliver to* |
| `device.html?id=…` | Device detail — specs, accessories, quantity, Add to cart |
| `checkout.html` | Checkout, the Cart dialog behind *Edit order*, and the confirmation screen after submit |
| `orders.html` | Submitted orders, status *In transit*, Order type *New devices* / *Replacement devices*; rows open a summary. Carries the same Order devices control as the Devices page |
| `order-summary.html?no=…` | One order: status, address, lines, totals |
| `css/atlas.css` | Atlas design tokens (Light + Xplor Pay purple) |
| `css/atlas-components.css` | Atlas primitives built on those tokens |
| `css/order.css` | Layout for the ordering flow only |
| `css/prototype-start.css` | Layout for the starter page only |
| `js/devices-catalogue.js` | Regions, every device, prices, businesses, money |
| `js/order.js` | Cart, totals, address, orders; the phase / merchant-type helpers and the Cart control |
| `js/prototype-bar.js` | The prototype settings bar. `css/prototype-bar.css` |
| `user-flows/flow.md` | The source flow spec — three phases |
| `assets/devices/victa/` | Victa renders from the datasheets skill |
| `assets/devices/ingenico/` | Link/2500 and Lane/3600 renders the user supplied |

`index.html` is the exception to everything below: it is the way into
the prototype rather than a screen inside Odin, so it draws no app bar or
sidebar, loads no `css/styles.css` and runs no JavaScript — `.atlas` is the
whole page there, which is why `css/prototype-start.css` gives it the page
background and min-height that `css/order.css` deliberately withholds. Its
copy is the user's opportunity statement, pasted in and formatted, not a
reading of `user-flows/flow.md`; neither follows the other, so a change to
one leaves the other stale.

Every other page follows the same shape: `renderShell(activeKey)` writes the Odin app
bar and sidebar and returns `<main class="content">`, then the page moves its
own `<template id="page-template">` into it. The key is the nav item to
highlight — `'device-list'` on `devices.html`, `order.html`, `device.html` and
`checkout.html`, `'orders'` on `orders.html` and `order-summary.html`. The nav
is defined once, in `js/shell.js`.

The flow pages load both design systems, so scoping is now load-bearing: every
rule in `css/atlas-components.css` and `css/order.css` is prefixed with
`.atlas`, and the Odin shell lives outside that scope. **`devices.html` loads
them too**, as of 17 Nov, for the Order devices dropdown and the Replace
existing device dialog — it used to load `css/styles.css` alone. The Atlas
scope there is two elements and nothing else: `#order-action` in the page head
and `#atlas-layer` at the end of the body, where the dialog is mounted.

**Scoping alone is not enough.** Both systems publish `.card` and `.badge`, and
a property that Atlas never declares still falls through to Odin's rule — which
is how Odin's `display: flex`, `overflow: hidden` and `mix-blend-mode: multiply`
were reaching Atlas components. `css/order.css` now declares those explicitly
under *Keeping the two systems apart*. If you add a component whose class name
exists in both systems, check it the same way: disable `styles.css` in devtools
and diff the computed styles. Anything that changes was coming from Odin.

## Publishing — this repo is public

| | |
|---|---|
| Repo | <https://github.com/spoxplors/odin-device-ordering-prototype> |
| Live site | <https://spoxplors.github.io/odin-device-ordering-prototype/> |
| Pages source | `main`, root folder, legacy deploy-from-branch — no Actions workflow |

Pushing to `main` redeploys. The build takes well under a minute.

```bash
git add -A && git commit -m "…" && git push
```

**Public means public.** A Pages site is reachable by anyone with the link and
is indexable; there is no internal-only setting, and a free account cannot
serve Pages from a private repo at all. The user was told this and chose public
with the sensitive material withheld. So, before every push:

> **⚠ `index.html` has not cleared this bar.** The starter page now carries
> the opportunity statement as the user supplied it, and three things in it
> are internal: the **named PM and PD** (colleagues, which is personal data), a
> **link to an internal Jira board** on `clubessentialholdings.atlassian.net`,
> and the **roadmap itself** — dated commitments, named business units,
> partners and acquirers, and GA targets. The rules below say none of that
> should go onto a public site. The page was written as asked and the risk was
> put to the user; **whoever pushes it next must check that the user has
> decided**, rather than assuming the copy was cleared because it is in the
> file. The cheap fix, if it has not been: drop the owner line and the Jira
> link, and keep the rest behind the button rather than on the landing page.
> `git log` for the commit that added it will say what was decided.

- **No Figma file keys, library keys or internal URLs.** The three Figma
  identifiers were redacted out of this file and out of the header comment in
  `css/atlas.css` when the repo went up — see *Reference*. Do not put them back.
- **No real merchant, cardholder, payment or personal data.** That was already
  the rule (*Data and content* below); publication gives it a public blast
  radius. The personal email address in the supplied checkout mockup stayed out
  for this reason among others.
- `assets/odin-devices-current.png` — a reference screenshot of the live Odin
  portal, used by no page — is **gitignored**. Keep it that way.
- `.DS_Store` is gitignored, at the root and anywhere below it.

`.nojekyll` at the root stops Pages running the files through Jekyll, which
would otherwise drop anything whose name begins with an underscore.

**Pages serves from Linux, which is case-sensitive; macOS is not.** A reference
to `assets/Devices/…` works locally and 404s on the live site. Every asset was
checked at publish time and all returned 200 — check again on the live URL, not
localhost, whenever you add files.

Taking it down: deleting the repo stops the link working immediately, though
anything already crawled may persist in caches for a while.

## Decisions already made — do not relitigate without asking

- **The region is the one delivery setting, and the two regions do not
  overlap.** `REGIONS` in `js/devices-catalogue.js` holds the United States and
  Canada, and the region decides four things at once: which devices are on
  offer, which currency they are priced in, which shipping and tax apply, and
  what the shipping address looks like. A device carries a `region` and belongs
  to exactly one, which is why a price needs no currency of its own. The
  control is a **Region** dropdown in the prototype bar, built from
  `REGION_CODES` so a third region would appear there on its own.
- **Switching region empties the cart, drops the address and discards every
  placed order.** The user was asked about the cart and chose clearing over
  warning or keeping; they later asked for the orders to go the same way, so a
  reviewer in one region cannot read orders from the other. Every device
  belongs to one region, so a Victa in a Canadian order is something the real
  product could never produce; the address goes because it is the business's
  address for the old region, in the old region's format. `setRegion()` in
  `js/order.js` does all three, and the bar reloads the page after it.
  **This is destructive and there is no undo** — a region switch costs you the
  order history exactly as *Reset prototype* does, and a summary URL for a
  discarded order falls to *Order not found*. Clearing was asked for over
  filtering, which would have kept the records and merely hidden them. Two
  consequences worth knowing: `makeOrderNumber()` counts `state.orders`, so
  numbering restarts at `ORD-<year>-0001` after a switch and an order number
  can be reused across one; and `money()` still takes a per-order region,
  because an order outlives the switch within a page's lifetime — the
  confirmation screen is still on screen when the bar is used — and because an
  order stored before regions existed carries none.
- **Every amount carries its ISO code.** `money()` returns `$522.17 USD` and
  `$400.00 CAD`, and the user chose this for every amount rather than device
  prices alone — unit prices, line totals, subtotal, shipping, tax, totals, the
  orders table and the summaries. `money()` takes an optional region so a
  **record** formats in its own currency: `submitOrder()` writes `region` onto
  the order, and `orders.html`, `order-summary.html` and the confirmation in
  `checkout.html` pass `order.region`. An order placed before regions existed
  has none and falls back to the current one, as it did before.
- **The shipping address differs by region, and the country is not typed.**
  The United States takes a **State** and a **ZIP code**, Canada a **Province**
  and a **Postal code** — different things, not relabelled ones, so the picker
  behind each is that region's own list (51 US states and DC, 13 Canadian
  provinces and territories) and the field holds the two-letter code the
  address block already prints. The user was offered plain relabelled text
  fields and chose the pickers. **Country is read-only**, showing the region's
  country with a helper saying so: it is the region, and letting it be typed
  would let the address contradict the setting that decides the devices, the
  currency and those very fields.
- **The two Canadian devices are Ingenico, and their specs are only as good as
  the datasheets read.** The Link/2500 datasheet decoded in full, but it gives
  four columns — Slim and Standard, two each — without saying which the LE is,
  so size, weight and battery are given as the range it covers rather than
  pinned to one column. The Lane/3600 specification table is set in a
  subset-embedded font that could not be read on this machine, so its spec rows
  come from the feature copy alone and its display size, dimensions, weight,
  connectivity and in-box contents are **left out rather than guessed** — which
  is why its *Included accessories* list has one entry. See *Open items*. The
  hardware facts that are there are Ingenico's; do not edit them.
- **The two Ingenico renders are multiplied onto the image box.** They are
  product shots on white, not cut-outs like the Victa renders, and a white
  rectangle inside the sunken grey box reads as a mistake. A device opts in
  with `imageOnWhite: true` and the image gets `.on-white`, which sets
  `mix-blend-mode: multiply` in `css/order.css`. That is the same property
  blocked on `.badge` under *Keeping the two systems apart* — there it was
  Odin's rule leaking into an Atlas component, here it is an Atlas rule put on
  an image deliberately. If a cut-out render of either device turns up, drop
  the flag rather than keeping the blend.
- **The starter page is the opportunity statement, with one way in.** The
  user supplied the copy — problem context, impact, desired outcome, the plan
  by phase, PRD dates — and asked for it formatted clearly with a single
  **Start Prototype** button near the top that **always opens Phase 1**,
  whatever was last used; the prototype bar takes over from there. That
  replaced three phase cards with their own *Open Phase 1 / 2 / 3* buttons, so
  Phase 2 no longer has a way in from this page and the `.phase*` rules in
  `css/prototype-start.css` went with the markup. The *DRAFT v2* pill is
  `badge--warning` rather than `badge--neutral`: the page background is
  `surface-sunken` (#fafafc) and the neutral badge is `info-subtle` (#f4f4f7),
  so a neutral pill is invisible there. **The copy is internal — see the
  warning in *Publishing*.**
- **`index.html` is the starter page; `devices.html` is the Devices list.**
  They were the other way round until publication: Pages serves `index.html` at
  the site root and the user picked the starter page as the landing page.
  Swapping them back would change the public URL and break any link already
  shared.
- **One section gap under every page head.** `.atlas .page__head` carries
  `--space-gap-section` (32px), half what it was. The user asked for it on
  checkout, was told the rule is shared by five pages, and asked for all of
  them — so a `page__head--tight` modifier existed for one turn and was then
  removed. Editing that rule now moves every page, which is the intent.
- **Phases are a setting, not separate pages.** Phase 1 and Phase 2 are the
  same five screens. `state.phase` decides which behaviour is live: 1 keeps the
  100% beta discount and shows no payment step, 2 charges a real total. It is
  set from `?phase=` — which is how `index.html`'s two buttons differ
  — and then from the prototype bar, which strips the parameter so a reload
  cannot undo the last change. `BETA_DISCOUNT_RATE` was not deleted; it is
  applied in Phase 1 only.
- **The prototype settings bar is deliberately outside both design systems.**
  Which phase is live and whether the merchant is a government entity would
  come off the merchant's account in real Odin; in a static prototype they have
  nowhere to come from, so the reviewer sets them. The bar sits above the Odin
  app bar in its own hardcoded dark greys — the only colours in the repo
  belonging to neither Odin nor Atlas — because anything token-derived would
  read as product. **This is the one sanctioned exception to the Atlas-only
  rule**; do not extend it, and do not reference those greys from anywhere else.
  It also takes its own height out of `.shell`'s viewport budget, or the whole
  document gains a scrollbar and the content area stops being what scrolls.
- **The bar is on every page except `index.html`**, the Odin
  Devices page included. Putting it on `devices.html` meant loading
  `js/devices-catalogue.js` and `js/order.js` there too, since the bar reads
  and writes the flow's `state` and there is to be one source of truth for
  the settings. Those files and the Devices page's own scripts both declared
  `DEVICES`, `BUSINESSES` and `state`, which is a fatal redeclaration in one
  document, so `js/data.js`'s two constants became `DEVICE_ROWS` and
  `DEVICE_BUSINESSES` and **`js/app.js` is now wrapped in an IIFE** — nothing
  outside it referenced its globals. If you add a script to `devices.html`,
  check it against those two files first. `devices.html` still loads no Atlas
  stylesheet: `css/prototype-bar.css` belongs to neither system.
- **The Merchant / Internal ops toggle moved into that bar**, out of the
  *Ordering for* card on checkout. It is a prototype setting, not something a
  real user would flip mid-checkout. The business and merchant pickers stayed.
- **Two nav icons are drawn here, not exported from Figma.** Neither a
  document-with-cart nor a cog existed in `assets/icons/`, so
  `order-cart.svg` (Orders, every phase and both modes) and `cog.svg` (Device
  Admin) were drawn to the set's own conventions — 20×20 box, 1.6 stroke,
  round caps and joins, `#667085` — the way the Reversals icon already was.
  The user supplied a reference image for the Orders one: a page of ruled
  lines with a shopping cart over its bottom-right corner, which is why the
  document's outline stops short of that corner rather than running behind
  the cart. Device Admin was on `user-settings.svg` before this, which is
  **mislabelled — it draws a bar chart**, and is what made the item look like
  a report. The file is left alone in case something else wants it.
  **`payment-device.svg` is the odd one out in the sidebar**: it strokes
  `#101828` where every other nav icon strokes `#667085`, so *Device list*
  reads heavier than the two items under it. It came that way from Figma and
  was left as it is rather than changed unasked.
- **Device Admin is internal ops only, and the nav knows it.** The item in
  `NAV_GROUPS` in `js/shell.js` is marked `opsOnly`, and `navGroupsForMode()`
  drops it unless `isOps()` — along with any group it would leave empty,
  which nothing does today. **It sits inside the existing Devices group**,
  under *Device list* and *Orders*, on the user's instruction: it is device
  administration and belongs with the device items rather than in a group of
  its own at the foot of the nav, which is where it first landed. It was
  called *Admin Settings* then, and the files were renamed to match in the
  same round: `admin-settings.html` and `js/admin-settings.js` became
  `device-admin.html` and `js/device-admin.js`, and the nav key went with
  them. **The old path is not redirected**, so any link to
  `admin-settings.html` — including one already shared from the live site —
  404s. A one-line meta-refresh stub at the old name would fix that if it
  turns out anyone had one. That is why **`devices.html` now loads
  `js/devices-catalogue.js` and `js/order.js` BEFORE it calls
  `renderShell()`** — it was the one page that called the shell first, and the
  nav cannot ask the mode before the state module exists. The page itself does
  not rely on the hidden nav item: reached directly in merchant mode it shows
  a callout pointing at the prototype bar, because the mode is a prototype
  setting and a reviewer can be standing on the URL when they flip it.
- **The page is Atlas, not Odin green.** It is where internal ops sets up what
  the Atlas ordering flow offers, so it is read as part of that flow and uses
  its tokens, its `.otable` and its `.card`. `devices.html` stays green; this
  is not a second exception to the colour split, it is the flow's own system
  on a flow page.
- **Editing is in place, not in a drawer.** The user offered either; a row has
  two editable fields, and a drawer would wrap a two-field change in a layer
  of chrome and a round trip. *Edit* turns that row's Status and Stock cells
  into controls and the button into Save / Cancel, Enter saves, Escape
  cancels, and **one row is open at a time** — so there is never a screenful
  of half-made edits with a single Submit at the bottom to reason about. A
  refused save keeps what was typed rather than resetting the box, and a save
  raises the same toast the cart uses.
- **Only status and stock are editable.** Price is the user's own figure and
  region is a property of the device, not a setting — both are shown and
  neither is editable. The page lists **every** device rather than the current
  region's, which is what the Region column is for.
- **Stock and availability survive a region switch**, unlike the cart, the
  address and the orders. They are catalogue configuration covering both
  regions, set by ops rather than by the person ordering, so `setRegion()`
  leaves `state.deviceSupply` alone; *Reset prototype* is what clears it, back
  to `DEVICE_SUPPLY_DEFAULTS` in `js/devices-catalogue.js`. Those opening
  numbers are **invented**, like shipping and tax.
- **An unavailable device is dimmed, not removed.** It keeps its catalogue
  card with a *Not available* or *Out of stock* badge, and the card is still a
  link, because the specs are worth reading either way — a merchant who was
  sent a link should be told the device is off rather than left wondering
  where it went. *Add to cart* is where the refusal happens, with the reason
  said in a callout rather than left to a dead button.
- **Stock is a ceiling, not a warning.** `maxOrderable()` is stock, or 0 if
  ops has the device switched off, and **`setQty()` in `js/order.js` clamps to
  it** — so the detail page's stepper, the cart dialog's stepper and
  `addToCart()` all land inside it without each re-deriving the rule. The
  detail page counts what is already in the cart as spoken for, which is why
  a cart holding all the stock says so instead of offering a stepper.
- **A stale cart is flagged, not silently corrected.** Ops can withdraw a
  device or cut its stock while it sits in a cart, and the cart outlives the
  session in `localStorage`. `cartIssues()` is the check; the checkout shows
  an error callout with an *Edit order* button, marks the offending line, and
  **disables submit** until it is fixed. What to drop is the merchant's call,
  not the prototype's — but `setQty()` will not let them go back up.
- **Placing an order takes stock down; it does not change availability.**
  `submitOrder()` calls `takeStockForOrder()`, so a device can sell out
  through the flow and then read *Out of stock* everywhere. Availability stays
  ops's own switch: selling out and being withdrawn are different things and
  the catalogue says which is which. Orders placed before this existed took
  nothing, and *Reset prototype* puts every figure back to
  `DEVICE_SUPPLY_DEFAULTS`. **Nothing puts stock back** — there is no returns
  or cancellation path, and nobody has asked for one.
- **Phase 2 has no separate review screen.** flow.md gives one; the user chose
  to put payment on the checkout page instead, so the checkout is the review.
- **A standard merchant pays by card, with no choice offered.** The *Pay by
  card* / *Deduct from next month's payout* radio pair came off the checkout on
  the user's instruction, in both modes — the payment section is the heading
  and the card fields. `payOption()` and the radio listener went with it, and
  `.atlas .pay-options` / `.pay-option*` in `css/order.css` are dead but kept
  and marked, so the choice can be put back as it was.
  **`effectivePaymentMethod()` in `js/order.js` now returns `'card'` for every
  non-government Phase 2 order rather than reading `state.paymentMethod`.**
  That is deliberate and load-bearing: anyone who chose *payout* before this
  change still has it in `localStorage`, with no UI left to change it back, and
  reading the stored value would have sent them down a payout path with no card
  fields. `state.paymentMethod` is now read nowhere; it is kept in
  `DEFAULT_STATE` so older stored state still loads and because flow.md has not
  retired the option. The confirmation's `order.paymentMethod === 'payout'`
  branch stays live — orders **already placed** that way must still render.
- **Phase 2 shows no callouts to a standard merchant.** The device detail
  page's *Device ordering is in beta* callout is now Phase 1 only, which is
  also a correction: it promises a 100% discount and that nothing is charged,
  neither of which is true once Phase 2 is live. The checkout's *The order is
  placed once payment completes* callout was removed outright, so
  `headerCallout()` returns an empty string in that case — `.checkout__right`
  is a flex column with a gap, so nothing is left behind. The Phase 1 callout
  and the government one are untouched.
- **A government entity never reaches a payment step.** The section is headed
  *Place order* rather than *Payment* and holds a single callout in place of
  the options, the submit button reads *Submit to sales rep*, and the order
  lands as **`Awaiting purchase order`** rather than
  *In transit* — it is not on its way until the purchase order and invoice are
  settled outside Odin. Both status badge helpers already treat anything that
  is not *In transit* as neutral, so that status needed no badge work.
- **The merchant type is ignored in Phase 1**, which has no government branch
  in flow.md. The bar's control is disabled there and says *Phase 2 only*.
- **Atlas only.** Pull components and variables from the Atlas Figma library and
  nothing else. Never `ODIN - Design System`, `Apollo-Web`, `Audit: ODIN DS` or
  legacy Stardust, even when an unscoped search surfaces a closer match. Scope
  every `search_design_system` call with the Atlas `includeLibraryKeys`.
- **Light + Xplor Pay purple only.** Dark mode, the EzyPay orange brand and the
  Compact/Comfortable density modes are out of scope. This is why the single
  resolved value the Figma MCP returns per token is enough.
- **The flow does not match the Devices page, on purpose.** Atlas is purple and
  restyles form fields (label above the input, 32/40 control heights, 8px
  radius, a focus ring). The user accepted this.
- **Inside the Odin content area**, not a full page and not the drawer +
  stepper Odin uses elsewhere. The flow sits on the page background with no
  panel around it. The user supplied two revised screenshots as the target.
- **No page has the flow bar.** It started on the three deeper screens, then
  came off `checkout.html` (both its screens, checkout and the confirmation)
  and `device.html`, and finally off `order-summary.html`. Nothing calls
  `renderFlowBar()` any more. The summary lost its *Order Devices* button in
  the same pass — the nav's *Device list* item is the way back to ordering.
  Of the three controls it composed, only `cartButtonHtml()` is still called —
  by the catalogue and the device detail page. `deliverToHtml()` and
  `bindDeliverTo()` went dead when the catalogue's controls row was removed and
  were deleted outright when the region replaced the destination they set, so
  `renderFlowBar()` is now a breadcrumb and a cart button.
- **The order summary carries a back link to Orders**, and so must any
  summary page added later. It is the same `.back-link` tertiary button with a
  chevron as the two pages below, but it reads *Back to orders* and goes to
  `orders.html` rather than `order.html` — the summary is reached from the
  orders table, not from the catalogue. It sits above the page head on both the
  rendered order and the *Order not found* state; the not-found state keeps its
  inline *Back to orders* link in the prose as well, on the same reasoning as
  checkout's empty state. This does not bring the flow bar back: the head is
  still the title alone.
- **The *Available to order* badge follows the Atlas Badge component, so it is
  not a pill.** Atlas's Badge (node `2359:1068`) binds
  `component/badge/radius` = 4px, and its description names Odin's 16px pills
  as a known divergence. The user asked for this badge to match the
  brand-subtle variant, so `.atlas .device-card > .badge` in `css/order.css`
  overrides the radius to `--radius-small`. Everything else about `.badge`
  already matched the component exactly — `background/brand/subtle` (#f4f2ff),
  `text/brand` (#6923f4), 24px height, 8px padding-x, 4px gap, Label/Default.
  **Every other badge in the prototype stays a pill** — the order statuses,
  the starter page's *Built* / *Not built yet*. The user was asked whether to
  align those with Atlas's 4px radius as well and chose to keep them as
  pills, so the divergence below is deliberate on both sides: this one badge
  follows the component, the rest follow Odin's pill convention. Changing
  that is a one-line edit to `.atlas .badge`, but do not make it unasked.
- **A back link stands in for the breadcrumb on those two pages.** Both go to
  `order.html`, both use `.back-link` in `css/order.css` — a tertiary button
  with a chevron, pulled left by its own padding so the label lines up with
  the content edge. The labels differ because the user chose them: *Back* on
  the device detail page, *Return to Devices* on all three of checkout's
  screens — the checkout itself, the empty cart and the confirmation. On the
  last two it sits alongside a button going to the same place (*Browse
  devices*, *Order more devices*); the user asked for it there anyway, so that
  the way out is in the same spot on every screen.
- **Add to cart stays on the device page.** It used to add the line and
  redirect straight to `checkout.html`. On the user's instruction it now adds
  the line, re-renders the cart button in the page head so the count moves, and
  raises a toast reading *Device(s) have been added to your cart* that dismisses
  itself after three seconds. Reaching the checkout is the cart button's job
  now, exactly as it is on the catalogue — so adding two different devices no
  longer means navigating back and forth.
- **The toast is composed, and is deliberately not called `.toast`.** Atlas
  publishes no toast, so `.atlas .flow-toast` in `css/atlas-components.css` is
  built from tokens like the chip, the stepper and the cart dialog — success
  subtle background, success border, `check_circle` in icon/success. Odin
  publishes an unscoped `.toast` in `css/styles.css` that the flow pages also
  load, and naming this one `.toast` would have walked straight into the
  leakage trap described above, so it has its own name.
  `showFlowToast()` in `js/order.js` owns it: one element per page, reused, so
  a second message replaces the first and restarts the three seconds rather
  than stacking. It is hidden with `visibility` as well as `opacity`, so it is
  neither clickable nor read out while away, carries `role="status"` to be
  announced politely, and its slide is dropped under
  `prefers-reduced-motion: reduce`. Nothing else calls it yet.
- **The device detail page repeats the catalogue's page head.** Same
  `.page__head`, same *Order Devices* title, same cart button filled by
  `cartButtonHtml()` — so the title and the cart stay put as you move between
  the two. The *Back* link sits above it, and the device's own name stepped
  down to an `h2` (keeping `.t-page-title`, so it looks unchanged) to leave one
  `h1` per page. This partly reverses the bullet below: the detail page shows
  the cart count again, though never *Deliver to*.
- **The delivery country is the region, and nothing else sets it.** This
  bullet used to say the destination could not be set at all: it had shrunk
  with the flow bar to the catalogue's controls row and went entirely when the
  user had that row removed. The Region dropdown replaced it. `state.country`
  is gone, `COUNTRIES` with it, and `deliverToHtml()` / `bindDeliverTo()` were
  deleted rather than left dead — two competing destinations would have been
  worse than none, and git history has them if the control is ever wanted back.
  The country field in the checkout's address form writes
  `state.address.country`, the shipping label, and is now read-only.
- **The catalogue follows its own mockup**, minus its controls row. The cart
  sits beside the page title; the mockup dropped the BETA badge and the *Which
  device is right for me?* link, and the user later dropped *Deliver to* and the
  filter chips as well, so the page head is now followed straight by the grid.
  `.atlas .controls` and `.atlas .filters` in `css/order.css` and `.atlas .chip`
  in `css/atlas-components.css` are dead but kept, marked as such, so the row
  can go back as it was.
- **The Devices table generates no rows.** `DEVICE_ROWS` in `js/data.js` is
  `buildDevices(0)` rather than `buildDevices(137)`: the user asked for the
  previous devices to be gone before any are ordered. The generator is
  untouched, so putting a count back restores them, and nothing else broke —
  the filter panel is built from `STATUSES`, `MODELS` and `DEVICE_BUSINESSES`,
  not from the rows, so it still offers 5 statuses, 10 models and 7 businesses
  against an empty table.
- **The table does know about phases, as of 17 Nov.** It did not before, and
  an earlier round of this file said making it phase-dependent would be
  strange; the user then asked for an existing device in Phase 2, which
  settles it. `EXISTING_DEVICES` in `js/data.js` holds rows written by hand
  rather than generated, and a row marked `phase2Only` is filtered out in
  Phase 1 by `fleetRows()` in `js/app.js`. Phase 1 is the beta, where the
  business is ordering its first devices onto an empty table, so it still
  opens on *Viewing 0 - 0*, *No devices yet.* and a header-only CSV export.
  Three things follow from this and are easy to get wrong:
  - **`devices.html` loads `js/order.js` before `js/data.js` and `js/app.js`.**
    It used to load it last. `js/app.js` renders as it loads and now asks
    `isPhase2()`, which is the ordering module's. Putting the table's scripts
    back first makes the row vanish from Phase 2 with no error.
  - **The empty-state message reads `fleetRows()`, not `DEVICE_ROWS`**, or
    Phase 1 would blame the filters for a table the phase emptied.
  - **The one row is a story, not fleet texture.** Clubessential's *Front Desk
    1*, Activated. The ordered date is the user's; the time of day, the
    activation date four days later, the id, the device name and the merchant
    are invented, like everything else in `js/data.js`. The dates are built in
    **local** time so the table reads 10 March 2025 wherever it is opened — a
    `Date.UTC` would render as the 9th west of Greenwich.
  - **The model is an Ingenico Lane 3000**, changed from a Lane 3600 at the
    user's instruction on 17 Nov. Either way it is the table's own legacy
    model from `MODELS` in `js/data.js`, with its own photo, and NOT a device
    from the ordering catalogue — nothing ties the row to the region setting.
    The Lane 3600 the Canadian catalogue sells is a different record in a
    different file (`js/devices-catalogue.js`) and was not touched; the two
    merely used to share a name, which is the trap this bullet exists for.
  **Ordering does not fill it back in.** Submitted orders live in
  `state.orders` under `odin.deviceOrdering.v1`; this table renders
  `DEVICE_ROWS` from `js/data.js`, and `js/app.js` is wrapped in an IIFE whose
  own `state` shadows the ordering module's. Nothing connects the two, so the
  table stays empty however many orders are placed. Wiring an order's lines
  into it as new rows is a real piece of work and nobody has asked for it yet.
- **The collapsed sidebar is remembered, under its own key.** Every page is
  its own document, so a collapse held only in memory would undo itself on the
  first nav click — the user asked for the button to work, and across a
  multi-page prototype that means persisting it. It is written to
  **`odin.sidebarCollapsed`**, not to `odin.deviceOrdering.v1`: pages draw a
  sidebar whether or not they load `js/order.js`, and *Reset prototype* should
  not spring the menu open. Dropping the persistence is a matter of deleting
  the two `localStorage` lines in `js/shell.js`.
  Collapsed, `.sidebar.is-collapsed` in `css/styles.css` takes the rail to
  `--sidebar-w-collapsed` (72px) and hides the labels and group titles with
  `display: none` rather than removing them, so a screen reader still reads the
  full nav; `applySidebarCollapsed()` adds each label as a `title` so sighted
  users get a tooltip, and swaps the button's `aria-label` and `aria-expanded`.
  There is no animation, because `css/styles.css` uses no transitions anywhere.
- **The contact card is the same in both modes.** The user asked for the new
  heading, description and phone field while looking at the page as internal
  ops, and was asked whether the change should be ops-only; they chose both
  modes, so there is one card and one copy. All three fields stay optional —
  the description says so and nothing gates submit on them.
- **Checkout has a page title.** `<h1 class="t-page-title">Checkout</h1>` in
  the same `.page__head` the catalogue, Orders and the order summary use, on
  both the filled and the empty-cart screens.
- **The cart is edited in a dialog, not back at the catalogue.** *Edit order*
  on checkout opens the composed `.modal` — one row per line with the
  thumbnail, unit price, a quantity stepper, a remove button and the line
  total, and the subtotal above *Return to checkout*. Quantity changes land in
  the cart as they are made; there is no Cancel. Emptying the cart in the
  dialog drops the checkout to its empty state on close. The user supplied a
  Stripe screenshot for the anatomy only — the colour and type are Atlas.
- **Merchant self-serve and internal ops**, where ops must pick the merchant
  before submit.
- **Orders has its own nav item.** The Devices group is *Device list* →
  `devices.html` and *Orders* → `orders.html`. That is why the Devices page no
  longer carries a *Device orders* button: the nav covers it. The two shared
  one icon — the user's mockup put them both on `payment-device.svg` — until
  the user asked for Orders to carry a document-and-cart instead; see the
  icons bullet below.
- **One purple button on the Devices page.** *+ Order Devices* uses
  `.btn--brand` in `css/styles.css` — Xplor Pay purple on an otherwise green
  page, marking the doorway into the Atlas flow. Its three values mirror the
  Atlas brand tokens and are the only purple in `styles.css`. Odin green is
  otherwise untouched.
- **100% BETA discount.** Prices and totals are shown, the discount cancels the
  subtotal exactly, the payment total is always 0.00 and there is no payment
  step. Shipping and tax are rows but are not calculated — that is Phase 2.
- **Phase 1 is five screens, not one form.** flow.md's Phase 1 is a single form;
  the supplied mockups (Stripe's Terminal hardware flow) show catalogue →
  detail → checkout → confirmation, and the user chose the mockups. If it feels
  oversized, collapsing back to one form is a small change.
- **Device images are sized by the flex line, not by a percentage.** Every
  image box in the flow — the catalogue card, the device detail page and the
  cart dialog's thumbnails — gives its `<img>` `flex: 1 1 auto; min-width: 0;
  align-self: stretch` and `object-fit: scale-down`, with no `max-height` or
  `max-width`. WebKit ignores a percentage max-height on an image that is a
  flex item in some containing contexts, even when the box carries an explicit
  `height`; the image then drew at its intrinsic size and spilled across the
  page. Reported on the two Victa
  detail pages in Safari on 13 Nov, and reproduced in the cart dialog too.
  Stretching the image box to the container and letting `object-fit` do the
  fitting resolves no percentage at all. `scale-down` rather than `contain`
  keeps the old behaviour for an image smaller than its box. **Do not put
  `max-height: 100%` back on any image in a fixed-height box here.**
- **Order devices is a dropdown in Phase 2 only, and it is Atlas.** Phase 1
  keeps the plain purple link straight to `order.html` — there are no existing
  devices to replace there, so a replace option would open an empty dialog.
  Phase 2 renders a two-item menu: *Order new devices*, which is the flow
  unchanged, and *Replace existing device*, which opens a dialog listing
  `fleetRows()` with a checkbox per row. *Continue* is disabled until at least
  one row is ticked, records the picks and goes to `order.html`; the flow from
  there is untouched. `js/replace-devices.js` owns all of it.
  - **It is on `orders.html` too**, at the user's instruction, and from the
    same script rather than a copy: both pages supply an empty `#order-action`
    for the control and an `#atlas-layer` for the dialog, and both render the
    shell in a script of its own *before* loading `js/data.js` and
    `js/replace-devices.js`, because the control runs on load and looks for a
    mount the template has to be in the page to provide. `orders.html` now
    loads `js/data.js` as well, for `fleetRows()`.
  - **The one thing that differs between the two pages is the button class.**
    The script asks `host.closest('.atlas')`: `devices.html` is an Odin page
    and its Phase 1 button is `btn--brand`, Odin's own purple, while
    `orders.html` is already inside the flow's `.atlas` wrapper, where that
    Odin class has no scoped rules to match and `btn--primary` is the same
    control. Both resolve to `rgb(121, 62, 247)` — checked, not assumed. For
    the same reason the Phase 2 control sets `host.className` to `atlas` only
    on the Devices page.
  - **The dialog's header row carries a *select all*.** It drives every row
    box; `syncSelection()` drives it back, including the native half-tick
    (`indeterminate`) when only some rows are ticked, so the box, the count
    and *Continue* can never disagree. It renders only when there are rows,
    because an empty fleet returns a paragraph instead of the table.
  - **Both are Atlas on an Odin page**, which the user chose when asked: they
    belong to the ordering flow rather than to the portal page they sit on.
    That is why `devices.html` now loads `css/atlas.css`,
    `css/atlas-components.css` and `css/order.css`, and why the Atlas scope
    there is exactly two elements — see *What is where*.
  - **Atlas publishes no Menu**, though it does publish `--component-menu-*`
    tokens, so `.menu` is composed from them in `css/atlas-components.css`
    beside the modal and the stepper. Atlas publishes no checkbox either; the
    picker uses the native control tinted with `accent-color`, which is
    honest about being one control in one dialog rather than a component.
  - **`state.replacing` holds snapshots, not references** — id, device name
    and model. `js/data.js` is loaded on `devices.html` alone, so the checkout
    and the order summary have no way to look a device up again. The same
    snapshot is copied onto the order in `submitOrder()`, so a summary read
    months later still shows what that order replaced.
  - **It is cleared with the cart**, by `clearCart()`, and by a region switch:
    one trip through the dialog sets up one order, and the next order starts
    from the Devices page again. `replacingDevices()` also returns nothing in
    Phase 1, so a list left over from a Phase 2 session cannot surface after a
    switch down.
  - **The number of devices replaced is not tied to the quantity ordered.**
    Put to the user, who chose to leave them free: nothing warns and nothing
    blocks submit if two devices are replaced by an order for five. The three
    screens that show the list render it through one helper,
    `replacedListHtml()` in `js/order.js`, so they cannot drift apart.

## Card data — read before touching the payment section

**No card data is stored anywhere, and it must stay that way.**

The card fields on checkout are inert mocks. Nothing typed into them is written
to `state`, to `localStorage`, to the order record, or to the console. They are
read once — in the submit handler, to check they are not empty — and discarded.
Only the *choice* of method (`card` | `payout` | `invoice`) is recorded on the
order. Not even a last four digits is kept.

There is **no on-screen warning** saying so: the section carried one and the
user had it removed, so nothing on the page now tells a reviewer the fields are
fake. The guarantee is in the code, not in the UI — keep it that way when
editing `cardFieldsBlock()` and the submit handler in `checkout.html`.

A side effect worth knowing: because nothing is retained, anything that
re-renders the checkout (editing the address, closing the Cart dialog) clears
the card fields and they have to be typed again. That is the intended
trade-off, not a bug.

**This is not the pattern for the real build.** Production Odin must use the
payment provider's hosted or tokenised fields, so a card number never enters
Odin's DOM at all — that is what keeps Odin out of PCI DSS SAQ-D scope. The
prototype deliberately does not model that, because the point here is the
layout and the branching, not the integration.

The simulated payment always succeeds. Failed-payment behaviour is still an
open question in flow.md.

## Open items

1. **Tax and shipping are placeholders; the unit prices are not.**
   `UNIT_PRICES` at the top of `js/devices-catalogue.js` are the user's own
   figures — the two Victa devices in USD, the two Ingenico devices at 400.00
   CAD. The `shipping` and `tax` on each region beside them are invented.

   `shipping` is a flat charge per order, not per device and not
   carrier-derived. The tax treatment is a simplification rather than a
   calculation, and the two regions are simplified differently:

   - **United States** — no rate at all. Sales tax is set by state and turns on
     nexus, so there is no national rate to show; the row reads *Varies by
     state* in place of an amount, as it always has.
   - **Canada** — a flat **GST at 5%**, which is federal and does genuinely
     apply everywhere. Provincial PST, and the provinces on HST, add more on
     top and are **not** modelled, so a Canadian total is a floor rather than a
     figure anyone should quote. This was added with the region and put to the
     user as an assumption rather than asked.

   The checkout says on screen that the rates are indicative. Orders already in
   `localStorage` keep the numbers they were placed with, and now also the
   region they were placed in, so an order placed in one region keeps its own
   currency after the prototype is switched to the other. An order placed
   before regions existed has no region and falls back to the current one —
   and one placed before the USD change still shows its old sterling amounts
   under a dollar sign. *Reset prototype* clears them.
2. **The modal scrim is invented.** Atlas publishes no scrim token, so
   `.atlas .modal` in `css/atlas-components.css` uses `--color-text-primary`
   (`#14141c`) at 50% — the ink the shadow tokens are mixed from. Same standing
   as the four values below: reasoned, not read.
3. **Included accessories no longer match the datasheets.** On the user's
   instruction both devices now list only the device itself and *Charger*,
   replacing the *Feature base / Mounting pole / Stylus* list that came from
   Verifone's datasheets. A `_Victa_Portable_Xplor.pdf` was supplied alongside
   the instruction but could not be opened here — no PDF tooling on this
   machine — so the list is the user's words, not the PDF's. Worth checking the
   PDF against it.
4. **Four Atlas token values are unverified**, marked `UNVERIFIED` in
   `css/atlas.css`: `--color-icon-primary`, `--color-icon-secondary`,
   `--color-icon-disabled` and the `--type-page-title-*` ramp. No frame in the
   Atlas file binds them, so `get_variable_defs` returns nothing; they are
   reasoned from neighbouring tokens. Needs a designer's eye.
5. **The Lane/3600's specification table was never read.** The supplied
   datasheet sets it in a subset-embedded font, and there is no PDF tooling on
   this machine, so only the feature copy decoded. Its display size,
   dimensions, weight, connectivity, operating system and in-box contents are
   missing from `js/devices-catalogue.js` rather than guessed — which is why
   its *Included accessories* card lists the device alone. The Link/2500's
   table decoded in full, but its four columns do not say which is the LE, so
   size, weight and battery are given as ranges. Both are worth a pass by
   someone who can open the PDFs.
6. **Phases 1 and 2 have not been reviewed** by the user.
7. **Phase 3** (payment plans) is untouched. See flow.md.
8. **Failed payment is not modelled** — the simulated payment always succeeds,
   and flow.md still lists the behaviour as an open question.
9. **How Odin identifies a government entity is an open question.** The
   prototype bar stands in for whatever that turns out to be — a flag on the
   merchant account, or a self-declared choice on the form.
10. **Payout deduction is no longer offered, and was never modelled.** The
    user had the option removed from the checkout, so the only way to pay in
    Phase 2 is by card. The code behind it is still there — `nextPayoutMonth()`,
    the confirmation branch, the CSS — because orders placed before the change
    must still render. If it ever comes back, the questions it left are
    unchanged: what happens to a merchant with no payout due, and whether it
    survives into Phase 3. flow.md still lists it.
11. **Replacing a device changes nothing about that device.** The order
    records what it replaces, and `orders.html` now says so in its **Order
    type** column — *Replacement devices* when `order.replacing` has anything
    in it, *New devices* when it does not, read off the order rather than off
    current state so an order keeps its own answer. Orders placed before that
    list existed, and every Phase 1 order, read as *New devices*, which is
    what they are. But the replaced device itself stays *Activated* in the
    Devices table: that follows from the same gap as *Ordering does not fill
    it back in* in *Decisions* — nothing connects a placed order back to the
    table — and it has not been asked for.
13. **Stock only ever goes down.** Orders take stock; nothing puts it back,
    because the prototype has no cancellation, return or failed-delivery path
    and an order's status never changes after it is placed. Ops can always
    type the number back in on the Device Admin page, which is the only
    correction there is. Related: an order placed *before* this round took no
    stock, and a government order sits at *Awaiting purchase order* with its
    stock already taken, which may or may not be what the real process
    wants — worth asking whoever owns fulfilment.
14. flow.md lists **six open questions** that are still open — notably where
    the flow is entered in real Odin, which users may order, and how the
    *In transit* update reaches Odin.

## Gotchas worth knowing

**Figma MCP, Atlas file `withheld from this repo`**
- `get_metadata` on the ➡️ Icons page fails reproducibly with an SSE parse
  error. Use `get_screenshot`, or a scoped component search, instead.
- `search_design_system` fails on multi-query batches against this file. Send
  one query per call.
- `get_variable_defs` needs a concrete node, not a page id, and only returns
  tokens a node actually *uses* — which is why the four values above are
  missing. There is no "list all variables" call.
- Component descriptions in Atlas are long and genuinely useful: they document
  every token binding, the MUI mapping, the deliberate semantic fallbacks and
  the open gaps. Read them before building a component.

**Safari / WebKit**
- WebKit resolves percentage sizing on flex and grid children differently from
  Chromium: a percentage `max-height` on an image inside a fixed-height flex
  box can be dropped entirely, leaving the image at its intrinsic size. The
  flow's image boxes no longer rely on it — see *Decisions* — but any new one
  will hit the same thing.
- You can render a page in WebKit without opening Safari:
  `qlmanage -t -s 1200 -o <out-dir> <file>.html` writes a PNG through
  QuickLook's WebKit renderer. It does **not** run page JavaScript, so point it
  at a small static file that links the real stylesheets and holds a copy of
  the markup rather than at the prototype's own pages, which build themselves
  in JS. That is how the Victa bug above was reproduced and the fix checked.

**Atlas content**
- Atlas publishes controls but **no page containers** — no Tabs, Table, Drawer,
  Modal or Stepper, and Chip is WIP. Page shells, filter chips, the quantity
  stepper, the Cart dialog and the orders table are all composed from tokens
  here. The composed pieces live in `css/atlas-components.css` (chip, stepper,
  modal) and `css/order.css` (page shell, grids, orders table, cart rows).
- Atlas icons are **Material Symbols** (each icon names its Material Symbols
  glyph), so the flow loads Material Symbols and binds size and colour to Atlas
  tokens.
- Several Atlas component descriptions say *"NO CHEVRON-DOWN ICON EXISTS"* and
  use `Icon/Placeholder`. That is **stale** — `Icon/Action/chevron-down` exists.
  The descriptions predate the icon set landing. Worth telling whoever owns
  Atlas; it affects every Select in the system.
- Atlas has a documented dark-mode bug: `color/background/hover` equals
  `color/background/surface/raised-2`, making hovered menu rows invisible in
  dark. Not our problem while we are light-only.

**Data and content**
- No real merchant, cardholder or payment data belongs in this repo. The
  businesses, merchants and addresses in `js/devices-catalogue.js` are invented
  and stand in for an authorised, tenant-scoped API response. Each business now
  carries one address per region — a US one and a Canadian one — and both are
  invented, postcodes included.
- The supplied checkout mockup contains a personal email address. It was
  deliberately **not** carried into the prototype; the email field uses a
  neutral placeholder. Keep it that way. The phone field's placeholder is
  `+44 20 7946 0000`, from Ofcom's range reserved for fiction, for the same
  reason — do not replace it with a real number.
- **The checkout now collects a name, an email and a phone number**, and all
  three sit in `localStorage` under `odin.deviceOrdering.v1` and on every order
  placed. That is personal data as soon as anyone types something real into it,
  and the prototype is on a public URL, so reviewers should use invented
  details. It never leaves the browser — there is no backend — but *Reset
  prototype* is the only thing that clears it, and it survives reloads until
  then. Unlike the card fields (see *Card data*), these values are deliberately
  retained, because the order record is meant to carry them.
- The Victa renders, headlines and specs come from the Verifone Victa
  datasheets bundled with the `victa-devices-datasheets` skill; the Link/2500
  and Lane/3600 ones come from the Ingenico datasheets the user supplied, and
  their renders are the images the user attached with them. The hardware facts
  are Verifone's and Ingenico's — do not edit them, and see *Open items* 5 for
  what could not be read out of the Ingenico PDFs.
- The mockups are screenshots of **Stripe's** product UI, used for interaction
  pattern and page anatomy only, not Stripe's visual design or copy.

## Verifying a change

Serve, then in a browser at 1553×1079. The prototype bar drives the phase, the
region, who is ordering and the merchant type; *Reset prototype* clears
`localStorage`.

Regions — check both, because almost everything below now has two answers:

- the catalogue shows **Victa Portable and Victa Mobile** in the United States
  and **Link 2500 LE and Lane 3600** in Canada, and neither pair appears in the
  other region
- every amount on every screen carries its ISO code — `$522.17 USD`,
  `$400.00 CAD` — and none carries a `£`
- switching region empties the cart, resets the address to the business's
  address for the new region, and **discards every placed order**: place a
  Canadian order, switch to the United States, and Orders must be back to
  *No device orders yet* with that order's summary URL showing *Order not
  found*
- within one page's lifetime an order still shows its own currency — submit a
  Canadian order and the confirmation reads CAD, whatever the bar is set to
  afterwards
- `device.html?id=victa-portable` while the region is Canada falls back to the
  first Canadian device rather than showing a Victa that cannot be ordered
- the address form reads **State / ZIP code** in the United States and
  **Province / Postal code** in Canada, each picker holding that region's own
  list, and **Country is read-only** in both
- the Phase 2 tax row reads *Varies by state* with no amount in the United
  States and **GST (5%)** with a calculated amount in Canada
- the two Ingenico renders sit on the sunken image box with no visible white
  rectangle around them, on both the card and the detail page
- *Order devices* behaves the same on **both** the Devices page and Orders: in
  Phase 2 it opens a menu, and in Phase 1 it is a plain button that goes
  straight to the catalogue. *Order new devices* goes there too, with
  nothing carried. *Replace existing device* opens a dialog whose header row
  ticks and clears every row at once, and shows a half-tick while only some are
  ticked, and whose *Continue* is
  dead until a row is ticked — tick one, continue, and the checkout shows
  **Devices being replaced** under the device lines, the confirmation shows a
  **Replacing** row, and the order's summary shows a *Devices being replaced*
  card. An ordinary order shows none of the three, and neither does a Phase 1
  order placed after a Phase 2 session
- every order on `orders.html` shows an **Order type**: *Replacement devices*
  for one placed through the replace path, *New devices* for every other
- the Devices table is empty in Phase 1 — *No devices yet.*, *Viewing 0 - 0*,
  both pager buttons disabled — and in Phase 2 holds the single Ingenico Lane
  3000 row, Clubessential / Front Desk 1, **Created at March 10, 2025**,
  Activated. Switch phase in the bar and the row comes and goes on reload.
  Searching for a name that is not there must say *No devices match these
  filters* in Phase 2 and *No devices yet.* in Phase 1
- every device image sits inside its box, in **Safari as well as Chrome** —
  the catalogue cards, both Victa detail pages (their renders are tall
  portraits, which is what broke) and the thumbnails in the *Edit order*
  dialog. The WebKit-only way to check this without Safari is in *Gotchas*.

Nav icons, every phase and both modes:

- **Orders** carries a ruled page with a shopping cart over its bottom-right
  corner, no longer the card-reader *Device list* shares. Check it at the
  sidebar's own 20px, not just zoomed: the cart must still read as a cart
- **Device Admin** carries a cog, not the bar chart `user-settings.svg` drew
- both sit at the same weight as the rest of the nav; *Device list* is
  deliberately darker, which is the pre-existing `payment-device.svg`
- collapsed to the 72px rail, both still show and keep their tooltips

Device Admin, in **both** phases:

- with *Ordering as* on **Internal ops**, **Device Admin** is the third item
  in the sidebar's **Devices** group — under *Device list* and *Orders* — on
  every page, and it is **gone** on **Merchant**, leaving that group its
  original two items. Switch the bar on any page and it comes and goes on the
  reload
- the page lists all four devices whatever the Region is set to, each with its
  own region, its own currency (`$522.17 USD`, `$400.00 CAD`) and the opening
  stock from `DEVICE_SUPPLY_DEFAULTS` — 48, 32, 25, 6
- *Edit* on a row tints it, puts a Status select and a Stock box in it and
  focus in the select; Save writes the row and raises a toast, Cancel and
  Escape discard, Enter saves, and focus lands back on that row's *Edit*
  either way. Opening a second row closes the first
- an empty or fractional stock value is refused with *Enter a whole number
  between 0 and 9999.* under the box, the row stays open with what was typed
  still in it, and `odin.deviceOrdering.v1` is untouched
- a saved row survives navigating away and back, and a **region switch**: set
  Victa Mobile to *Not available*, switch to Canada and back, and it is still
  *Not available* — unlike the cart and the orders, which the switch discards
- *Reset prototype* puts every row back to its opening status and stock
- reached in merchant mode (type the URL in), the page shows the *Admin
  Settings is internal ops only* callout and no table

What ops sets there must reach the flow, in **both** phases and **both** modes:

- set a device to **Not available**: its catalogue card dims and badges *Not
  available*, the card still opens, and its detail page shows *Not available
  to order* with *Add to cart* disabled. Set its stock to **0** instead and
  the same happens with *Out of stock* wording
- a device with stock left caps the stepper: with 3 in stock, typing 5 gives
  3, *+* stops at 3, and the line under the stepper reads *3 in stock*. Add
  all 3 and the stepper is replaced by *All stock is already in your cart*
- cut the stock of something already in a cart — from the Device Admin page
  in another tab, or by hand in `localStorage` — and the checkout shows a red
  *A device in your cart is unavailable* callout with an *Edit order* button,
  a red note on that line, and **submit disabled**. The cart dialog caps that
  row's *+*, says *Only N … in stock* under the name, and stepping down fixes
  the line; submit then works
- **placing an order takes its devices out of stock**: order the last one and
  the catalogue reads *Out of stock*, the detail page refuses, and the Admin
  Settings row reads 0. Phase 1 takes stock the same way, with the 100% beta
  discount and a $0.00 total untouched
- nothing puts stock back, in either phase — there is no cancellation path
- `devices.html` still works after its scripts were reordered: Phase 1 empty
  with *Viewing 0 - 0*, Phase 2 with the Lane 3000 row, filters, sorting and
  export unchanged, and no console errors

Phase 2:

- Standard merchant: subtotal, shipping and tax add to a non-zero total, in
  both regions
- submit is refused with empty card fields, and the first field takes focus
- filling them and submitting shows *Processing payment…*, then a confirmation
  reading *Paid today … by card*
- there is no payment choice to make: the Payment card is the heading and the
  four card fields, with no radio pair above them — in **both** Merchant and
  Internal ops. Seed `paymentMethod: 'payout'` into
  `odin.deviceOrdering.v1` by hand and the card fields must still appear and
  the order must still land as `card`
- neither the device detail page nor the checkout shows a callout in Phase 2
  for a standard merchant; in Phase 1 the detail page's beta callout is back
- **nothing from the card fields reaches `localStorage`** — check
  `odin.deviceOrdering.v1` in devtools straight after a card submit; the order
  should carry `paymentMethod` and nothing else about payment
- government entity: no payment section, the sales-rep callout in its place,
  *Submit to sales rep*, a neutral confirmation icon rather than the green tick,
  and the order lands as *Awaiting purchase order*
- internal ops still blocks submit until a merchant is chosen
- the contact card reads *Delivery Contact Information* with its description
  and three optional fields in **both** modes and both phases, and submit is
  not blocked when they are all empty
- what is typed into the phone field survives a reload and appears on the order
  record under `contact.phone` — and a `localStorage` entry written before the
  field existed still renders an empty box, not `undefined`

Phase 1 — it must still behave exactly as it did before Phase 2 existed:

- the 100% discount, *Free during beta* shipping, a $0.00 payment total, and no
  payment section anywhere
- the merchant type control in the bar is disabled and reads *Phase 2 only*

Both phases:

- the orders table and the order summaries render Phase 1 and Phase 2 orders
  side by side without either looking broken
- the Devices table shows *No devices yet.* with *Viewing 0 - 0*, both
  pagination buttons disabled, and the filter panel still fully populated —
  and it reads the same in Phase 2. The wording switches back to *No devices
  match these filters.* only if `DEVICE_ROWS` is given rows again
- the bar appears on all seven pages, `devices.html` and
  `device-admin.html` included, but not on
  `index.html` — and the Devices table, its filters, sorting and
  export still work, which is what the `js/app.js` IIFE protects

And as before:

- adding to cart from a detail page keeps you on that page: the count in the
  cart button goes up, the toast slides in at the bottom right and is gone
  about three seconds later, and the URL does not change. Adding again while
  it is still showing restarts the three seconds instead of stacking a second
  toast. The cart button is then the way to the checkout
- adding to cart from a detail page survives navigation to checkout
- *Edit order* on checkout opens the Cart dialog; + / − and the remove button
  change the cart, the subtotal keeps up, Escape and the scrim close it, and
  the checkout behind shows the new lineup, line totals and totals
- removing the last line in the dialog leaves the checkout on its empty state
- quantity changes update line totals; the BETA discount always brings the
  payment total to 0.00
- every amount on every screen carries a `$` and none a `£` — the catalogue,
  the detail page, the checkout, the Cart dialog, the orders table and the
  summaries all format through `money()`
- submit is blocked with an empty cart, and in ops mode until a merchant is set
- the address edit → confirm round-trip works and the edited address reaches the
  order
- submitting produces a confirmation with an order number and an orders row with
  status *In transit*
- no Odin green in the Atlas flow, and no Atlas purple in the Odin shell —
  except the deliberate `.btn--brand` on the Devices page
- *Device list* is highlighted across the ordering flow and *Orders* on the
  orders and summary pages
- no page draws a flow bar, and the order summary's head is the title alone
- `index.html`'s one button reads *Start Prototype*, opens
  `devices.html?phase=1` whatever phase was last used, and no Odin green
  appears on the page itself. At phone width the meta line under the statement
  stacks and its separators disappear, rather than wrapping them to the start
  of a row
- the device detail page carries the catalogue's head: *Order Devices*, the
  cart button with a live count, and *Back* above it — and the page still has
  exactly one `h1`
- the back link reaches `order.html` from the device detail page and from all
  three of checkout's screens, and the one on checkout survives the re-render
  that closing the Cart dialog triggers
- a row in the orders table opens that order's summary; the order number also
  works as a link, and a number that matches nothing shows *Order not found*
- the flow keeps its full height and the content area scrolls — it must not
  shrink to fit (`.atlas { flex: 0 0 auto }` in `css/order.css`)
- disabling `css/styles.css` in devtools changes nothing inside `.atlas`.
  Comparing computed styles before and after will always show Odin's `:root`
  variables going undefined, `-webkit-font-smoothing` changing, and widths
  moving as the sidebar collapses — those are artefacts of the test. Compare a
  component you suspect against `.card`, which is known clean: anything
  differing *beyond* that shared set is real leakage.

After a push, verify on the **live site** as well as localhost. Case-sensitive
paths and files left out of the commit only fail there: load each page and
check the network panel for anything that is not 200.

The sidebar's collapse button should work on all seven shell pages and survive
navigation between them: collapse it on the Devices page, click through to the
catalogue and the checkout, and it should still be a 72px rail with the chevron
pointing right and each icon showing its label on hover. Clicking it again
restores the 240px menu. Neither state may give the document a horizontal
scrollbar, and the content area — not the document — must still be what scrolls.

Cart and orders live in `localStorage` under `odin.deviceOrdering.v1`. Clear it
to start from an empty state; the sidebar preference is separate, under
`odin.sidebarCollapsed`. It is per-origin, so an order placed on one port
is invisible on another — if a test order seems to have vanished, check the
port before chasing the bug. Everyone opening the live site gets their own
`localStorage`, so no reviewer can see another's test orders.

## Reference

Figma file keys and the Atlas library key are held outside this repo, which
is public. Ask the design team, or read them from the Figma files directly.

- Odin Devices Figma: file `withheld from this repo`, frame `1677:87270`
- Atlas Figma: file `withheld from this repo`, Foundations page `5:2`
- Atlas library key: `withheld from this repo`
- Flow diagram: Miro board linked at the top of `user-flows/flow.md`
- Repo: <https://github.com/spoxplors/odin-device-ordering-prototype>
- Live site: <https://spoxplors.github.io/odin-device-ordering-prototype/>
