/* ==========================================================================
   The Odin application shell — app bar and sidebar.

   The device ordering flow is not a full page: it renders inside the Odin
   content area, so every page in the flow needs this chrome. Rendering it from
   one place keeps the nav from drifting between the Devices list and the flow.

   renderShell(activeKey) writes the shell into the document and returns the
   <main class="content"> element for the page to fill. It also wires the
   sidebar's collapse button — see bindSidebarCollapse() at the foot of this
   file.
   ========================================================================== */

function renderShell(activeKey) {
  const mount = document.getElementById('shell-root');

  mount.innerHTML =
    '<header class="appbar">' +
      '<div class="appbar__left">' +
        '<div class="entity-switcher">' +
          '<div class="entity-switcher__logo">' +
            '<img src="assets/brand/logomark.png" alt="Odin" width="39" height="40">' +
          '</div>' +
          '<div class="entity-switcher__label">' +
            '<span class="entity-switcher__kicker">Entity</span>' +
            '<span class="entity-switcher__name">Holding Co</span>' +
          '</div>' +
          '<button class="icon-btn" type="button" aria-label="Switch entity">' +
            '<img src="assets/icons/chevron-selector-vertical.svg" alt="" width="20" height="20">' +
          '</button>' +
        '</div>' +
      '</div>' +

      '<div class="appbar__middle">' +
        '<form class="search" id="search-form" role="search">' +
          '<div class="search__field">' +
            '<img src="assets/icons/search.svg" alt="" width="16" height="16">' +
            '<input id="search-input" type="search" placeholder="Search an ID" aria-label="Search an ID" autocomplete="off">' +
          '</div>' +
          '<div class="search__action">' +
            '<button class="search__btn" type="submit" aria-label="Search">' +
              '<img src="assets/icons/search-white.svg" alt="" width="16" height="16">' +
            '</button>' +
          '</div>' +
        '</form>' +
      '</div>' +

      '<div class="appbar__right">' +
        '<button class="user-chip" type="button" aria-label="Account menu">' +
          '<span class="avatar">' +
            '<img src="assets/brand/avatar.png" alt="" width="36" height="36">' +
            '<span class="avatar__initials">MS</span>' +
          '</span>' +
          '<img src="assets/icons/chevron-down-20.svg" alt="" width="20" height="20">' +
        '</button>' +
      '</div>' +
    '</header>' +

    '<div class="shell">' +
      '<nav class="sidebar" id="sidebar" aria-label="Main">' +
        '<div class="sidebar__inner">' +
          '<div class="sidebar__collapse">' +
            '<button class="collapse-btn" type="button" id="collapse-btn" aria-controls="sidebar" aria-expanded="true" aria-label="Collapse menu">' +
              '<img src="assets/icons/chevrons-left.svg" alt="" width="12" height="12">' +
            '</button>' +
          '</div>' +
          navGroupsForMode().map(function (group) { return navGroup(group, activeKey); }).join(
            '<img class="nav-divider" src="assets/icons/nav-divider.svg" alt="">') +
        '</div>' +
      '</nav>' +
      '<main class="content" id="content"></main>' +
    '</div>';

  bindSidebarCollapse();

  return document.getElementById('content');
}

/* ==========================================================================
   Sidebar collapse.

   Every page is its own document, so a collapse that lived only in memory
   would undo itself on the first nav click. The preference is kept under its
   own key rather than in the ordering state: pages have a sidebar whether or
   not they load js/order.js, and *Reset prototype* should not expand it.
   ========================================================================== */

const SIDEBAR_KEY = 'odin.sidebarCollapsed';

function sidebarIsCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === '1';
  } catch (e) {
    return false;
  }
}

function applySidebarCollapsed(collapsed) {
  const sidebar = document.getElementById('sidebar');
  const btn = document.getElementById('collapse-btn');

  sidebar.classList.toggle('is-collapsed', collapsed);
  btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  btn.setAttribute('aria-label', collapsed ? 'Expand menu' : 'Collapse menu');

  /* Collapsed, the labels are hidden and the icons repeat across groups, so
     each one carries its label as a tooltip. The text stays in the DOM either
     way, so a screen reader reads the nav unchanged. */
  Array.prototype.forEach.call(sidebar.querySelectorAll('.nav-item'), function (link) {
    if (collapsed) link.setAttribute('title', link.textContent.trim());
    else link.removeAttribute('title');
  });
}

function bindSidebarCollapse() {
  document.getElementById('collapse-btn').addEventListener('click', function () {
    const next = !document.getElementById('sidebar').classList.contains('is-collapsed');
    try {
      localStorage.setItem(SIDEBAR_KEY, next ? '1' : '0');
    } catch (e) {
      /* The preference does not survive this session; the toggle still works. */
    }
    applySidebarCollapsed(next);
  });

  applySidebarCollapsed(sidebarIsCollapsed());
}

const NAV_GROUPS = [
  { items: [{ key: 'merchants', label: 'Merchants', icon: 'building-04.svg' }] },
  { title: 'Transactions', items: [
    { key: 'transactions', label: 'Transactions', icon: 'transactions.svg' },
    { key: 'payment-intents', label: 'Payment Intents', icon: 'coins-stacked-01.svg' },
    { key: 'charges', label: 'Charges', icon: 'coins-stacked-02.svg' },
    { key: 'disputes', label: 'Disputes', icon: 'shield.svg' }
  ] },
  { title: 'Payouts', items: [
    { key: 'payout-merchant', label: 'Merchant', icon: 'building-04.svg' },
    { key: 'fee', label: 'Fee', icon: 'percent.svg' },
    { key: 'division', label: 'Division', icon: 'building-01.svg' },
    { key: 'transfers', label: 'Transfers', icon: 'coins-swap-02.svg' },
    { key: 'reversals', label: 'Reversals', icon: null }
  ] },
  { title: 'Reports', items: [
    { key: 'exports', label: 'Exports', icon: 'file-download.svg' },
    { key: 'statements', label: 'Statements', icon: 'statement.svg' }
  ] },
  { title: 'Devices', items: [
    { key: 'device-list', label: 'Device list', icon: 'payment-device.svg', href: 'devices.html' },
    /* Orders is a document with a cart, not the device the list page uses —
       the two sat on the same icon until the user asked for this one. */
    { key: 'orders', label: 'Orders', icon: 'order-cart.svg', href: 'orders.html' },
    /* Internal ops only — see navGroupsForMode() below. It sits inside the
       Devices group rather than in one of its own, because it is device
       administration and belongs with the two device items. */
    { key: 'device-admin', label: 'Device Admin', icon: 'cog.svg',
      href: 'device-admin.html', opsOnly: true }
  ] }
];

/* The nav an ordinary merchant sees is the nav above minus anything marked
   `opsOnly`: Device Admin belongs to internal operations, in both phases. A
   group left with no items would still draw its title and a divider, so it is
   dropped too — nothing does that today, but the filter is where it belongs.

   `state` comes from js/order.js, which every page of the prototype loads
   BEFORE it calls renderShell() — devices.html was reordered for this. The
   guard covers the case where that is not true rather than throwing: a page
   that has not loaded the state module gets the merchant's nav. */
function navGroupsForMode() {
  const ops = typeof isOps === 'function' && isOps();

  return NAV_GROUPS.map(function (group) {
    return Object.assign({}, group, {
      items: group.items.filter(function (item) { return ops || !item.opsOnly; })
    });
  }).filter(function (group) { return group.items.length > 0; });
}

/* Reversals has no counterpart in the Figma frame; drawn to match the
   Untitled UI stroke set the rest of the sidebar uses. */
const REVERSALS_ICON =
  '<svg class="nav-item__icon" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
    '<path d="M2.5 3.33v5h5M17.5 16.67v-5h-5M15.41 7.5A5.83 5.83 0 0 0 4.1 8.33M4.59 12.5a5.83 5.83 0 0 0 11.31-.83" ' +
          'stroke="#667085" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' +
  '</svg>';

function navGroup(group, activeKey) {
  return '<ul class="nav-group">' +
    (group.title ? '<li class="nav-group__title">' + group.title + '</li>' : '') +
    group.items.map(function (item) {
      const active = item.key === activeKey;
      const icon = item.icon
        ? '<img src="assets/icons/' + item.icon + '" alt="" width="20" height="20">'
        : REVERSALS_ICON;
      return '<li><a class="nav-item' + (active ? ' is-active' : '') + '" href="' + (item.href || '#') + '"' +
        (active ? ' aria-current="page"' : '') + '>' + icon + '<span>' + item.label + '</span></a></li>';
    }).join('') +
  '</ul>';
}
