/* ==========================================================================
   Device Admin — the device catalogue as internal ops sees it.

   Was `admin-settings.html` / `js/admin-settings.js` until the user had the
   nav item renamed and this renamed with it. The old path is gone rather than
   redirected, so a link to it 404s on the published site — see HANDOVER.md.

   Every device the prototype offers, in both regions at once, with the two
   things ops can change: whether it is available to order and how many are in
   stock. Price and region are shown but not editable — the price is the
   user's own figure and the region is a property of the device, not a setting
   (see js/devices-catalogue.js).

   Editing is in place rather than in a drawer: there are two editable fields
   on a row, and a drawer would put a round trip and a layer of chrome around
   a two-field change. Clicking *Edit* turns that row's Status and Stock cells
   into controls and the button into Save / Cancel; Enter saves, Escape
   cancels. One row is open at a time, so there is never a screen of half-made
   edits with one Submit at the bottom to reason about.

   What it writes is `state.deviceSupply`, through setDeviceSupply() in
   js/order.js — the same localStorage the rest of the prototype uses, so the
   values survive navigation and are cleared by *Reset prototype*.

   NOT wired into the ordering flow: a device marked Not available here still
   appears in the catalogue, and nothing checks stock before an order is
   placed. That was not part of what was asked for and it would change what a
   merchant sees in both phases; see HANDOVER.md, Open items.

   This page is internal ops only. The nav item is hidden in merchant mode
   (js/shell.js), and the page itself says so if it is reached directly —
   the mode is a prototype setting, so a reviewer can be on the URL when they
   switch the bar.
   ========================================================================== */

(function () {
  const panel = document.getElementById('panel');
  const intro = document.getElementById('page-intro');

  /* The id of the one row open for editing, or null. */
  let editingId = null;
  /* Validation message for that row, cleared on every successful save. */
  let rowError = '';
  /* What was in the controls when a save was refused, so the row comes back
     with the typed value to correct rather than with the stored one. */
  let rowDraft = null;
  /* Set when a save or cancel closes a row, so focus can go back to the Edit
     button that opened it rather than to the top of the document. */
  let focusEditFor = null;

  function supplyOf(device) { return deviceSupply(device.id); }

  /* "United States (US)" — the label the prototype bar uses, with the code
     the user asked to see beside it. */
  function regionCell(device) {
    const r = regionOf(device.region);
    return esc(r.label) + ' <span class="t-subtle">(' + esc(r.code) + ')</span>';
  }

  function statusBadge(available) {
    return available
      ? '<span class="badge badge--success">Available</span>'
      : '<span class="badge badge--neutral">Not available</span>';
  }

  /* ---------- Rows ---------- */

  function readonlyRow(device) {
    const supply = supplyOf(device);
    return '<tr data-id="' + esc(device.id) + '">' +
      '<td class="admin__name">' + esc(device.name) + '</td>' +
      '<td>' + regionCell(device) + '</td>' +
      '<td>' + statusBadge(supply.available) + '</td>' +
      '<td class="num">' + esc(String(supply.stock)) + '</td>' +
      '<td class="num">' + esc(money(device.price, device.region)) + '</td>' +
      '<td class="admin__actions">' +
        '<button class="btn btn--secondary btn--small" type="button" data-action="edit" ' +
          'aria-label="Edit ' + esc(device.name) + '">' +
          '<span class="ms" aria-hidden="true">edit</span><span>Edit</span>' +
        '</button>' +
      '</td>' +
    '</tr>';
  }

  function editingRow(device) {
    /* The draft wins when there is one: it is what the person typed. */
    const supply = rowDraft || supplyOf(device);
    const stockId = 'stock-' + device.id;
    const statusId = 'status-' + device.id;

    return '<tr class="is-editing" data-id="' + esc(device.id) + '">' +
      '<td class="admin__name">' + esc(device.name) + '</td>' +
      '<td>' + regionCell(device) + '</td>' +
      '<td>' +
        '<label class="sr-only" for="' + statusId + '">Status for ' + esc(device.name) + '</label>' +
        '<span class="input input--inline">' +
          '<select id="' + statusId + '" data-field="status">' +
            '<option value="1"' + (supply.available ? ' selected' : '') + '>Available</option>' +
            '<option value="0"' + (supply.available ? '' : ' selected') + '>Not available</option>' +
          '</select>' +
          '<span class="ms ms--secondary" aria-hidden="true">keyboard_arrow_down</span>' +
        '</span>' +
      '</td>' +
      '<td>' +
        '<label class="sr-only" for="' + stockId + '">Stock quantity for ' + esc(device.name) + '</label>' +
        '<span class="input input--inline input--stock' + (rowError ? ' input--error' : '') + '">' +
          '<input id="' + stockId + '" data-field="stock" type="number" inputmode="numeric" ' +
            'min="0" max="9999" step="1" value="' + esc(String(supply.stock)) + '"' +
            (rowError ? ' aria-invalid="true" aria-describedby="stock-error"' : '') + '>' +
        '</span>' +
        (rowError
          ? '<span class="field__helper field__helper--error" id="stock-error">' +
              '<span class="ms" aria-hidden="true">error</span>' + esc(rowError) + '</span>'
          : '') +
      '</td>' +
      '<td class="num">' + esc(money(device.price, device.region)) + '</td>' +
      '<td class="admin__actions">' +
        '<button class="btn btn--primary btn--small" type="button" data-action="save">Save</button>' +
        '<button class="btn btn--tertiary btn--small" type="button" data-action="cancel">Cancel</button>' +
      '</td>' +
    '</tr>';
  }

  /* ---------- Render ---------- */

  function render() {
    /* Every device, not devicesForRegion(): ops sets up both regions' stock
       from one page, and the Region column is what tells them apart. */
    panel.innerHTML =
      /* The controls make the editing row wider than the readonly ones, so
         the table gets its own scroller rather than pushing a scrollbar onto
         the document at narrow widths. */
      '<div class="otable-scroll">' +
      '<table class="otable otable--admin">' +
        '<caption class="sr-only">Devices offered to merchants, with status, stock and price</caption>' +
        '<thead><tr>' +
          '<th scope="col">Device</th>' +
          '<th scope="col">Region</th>' +
          '<th scope="col">Status</th>' +
          '<th scope="col" class="num">Stock</th>' +
          '<th scope="col" class="num">Price</th>' +
          '<th scope="col"><span class="sr-only">Actions</span></th>' +
        '</tr></thead><tbody>' +
        DEVICES.map(function (d) {
          return d.id === editingId ? editingRow(d) : readonlyRow(d);
        }).join('') +
        '</tbody>' +
      '</table>' +
      '</div>';

    /* Focus follows the edit: into the row when it opens, back onto the
       button that opened it when it closes. */
    if (editingId) {
      const row = panel.querySelector('tr.is-editing');
      const target = rowError ? row.querySelector('[data-field="stock"]')
                              : row.querySelector('[data-field="status"]');
      target.focus();
      if (rowError) target.select();
    } else if (focusEditFor) {
      const btn = panel.querySelector('tr[data-id="' + cssId(focusEditFor) + '"] [data-action="edit"]');
      if (btn) btn.focus();
      focusEditFor = null;
    }
  }

  /* Device ids are lower-case words and hyphens, but the selector above would
     break on anything else, so they are quoted rather than trusted. */
  function cssId(id) { return String(id).replace(/"/g, '\\"'); }

  /* ---------- Saving ---------- */

  function saveRow(row) {
    const device = deviceById(row.dataset.id);
    const raw = row.querySelector('[data-field="stock"]').value.trim();
    const available = row.querySelector('[data-field="status"]').value === '1';

    /* The number input keeps most bad values out, but not an empty box or a
       pasted "12.5", so the check is here as well. */
    if (!/^\d{1,4}$/.test(raw)) {
      rowError = 'Enter a whole number between 0 and 9999.';
      rowDraft = { available: available, stock: raw };
      render();
      return;
    }

    setDeviceSupply(device.id, { available: available, stock: Number(raw) });
    editingId = null;
    rowError = '';
    rowDraft = null;
    focusEditFor = device.id;
    render();
    showFlowToast(device.name + ' updated.');
  }

  function openRow(id) {
    editingId = id;
    rowError = '';
    rowDraft = null;
    render();
  }

  function closeRow() {
    focusEditFor = editingId;
    editingId = null;
    rowError = '';
    rowDraft = null;
    render();
  }

  /* ---------- Wiring ---------- */

  panel.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const row = btn.closest('tr');

    if (btn.dataset.action === 'edit') openRow(row.dataset.id);
    else if (btn.dataset.action === 'save') saveRow(row);
    else if (btn.dataset.action === 'cancel') closeRow();
  });

  /* Enter saves and Escape cancels, from either control. Enter is caught on
     keydown so the number input's own behaviour never submits anything. */
  panel.addEventListener('keydown', function (e) {
    const row = e.target.closest('tr.is-editing');
    if (!row) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      saveRow(row);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeRow();
    }
  });

  /* ---------- Merchant mode ---------- */

  /* Not an error: the prototype bar can be switched while this page is open,
     and the way back in is that same bar. */
  function renderMerchantNotice() {
    intro.textContent = 'This page is for internal operations.';
    panel.className = 'card';
    panel.innerHTML =
      '<div class="callout callout--info">' +
        '<span class="ms" aria-hidden="true">info</span>' +
        '<div class="callout__body">' +
          '<p class="callout__title">Device Admin is internal ops only</p>' +
          '<p class="callout__text">Set <strong>Ordering as</strong> to ' +
            '<strong>Internal ops</strong> in the prototype settings bar to manage ' +
            'device availability and stock.</p>' +
        '</div>' +
      '</div>';
  }

  if (!isOps()) {
    renderMerchantNotice();
  } else {
    intro.textContent = 'Devices offered to merchants across every region. ' +
      'Status and stock are editable; price and region are not.';
    render();
  }
})();
