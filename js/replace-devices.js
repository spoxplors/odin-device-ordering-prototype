/* ==========================================================================
   The Order devices action, and the Replace existing device dialog behind its
   second option.

   Phase 1 is untouched: one button, straight to the ordering flow, exactly as
   it was. Phase 2 turns the same button into a dropdown with two ways in:

     Order new devices       → order.html, the flow as it already exists
     Replace existing device → pick the devices being replaced, then the same
                               flow, carrying that list with it

   TWO pages mount this — devices.html and orders.html — because both offer
   Order devices and the two must behave identically; each supplies an empty
   `#order-action` for the control and an `#atlas-layer` for the dialog.

   The control and the dialog are Atlas, not Odin, because they belong to the
   ordering flow rather than to the portal page they sit on — which is why
   devices.html loads the Atlas stylesheets. `.atlas` scopes them; see the
   note at the top of css/order.css about keeping the two systems apart.

   Depends on js/data.js (fleetRows) and js/order.js (state, setReplacing,
   isPhase2, esc), and so is loaded after both.
   ========================================================================== */

(function () {

  const host = document.getElementById('order-action');
  if (!host) return;

  /* Whether the page has already put this control inside the flow's `.atlas`
     wrapper. devices.html has not — its head is an Odin page, so the control
     carries its own scope and the Phase 1 button is Odin's purple. orders.html
     has: that whole page is built in Atlas, where the Odin class would find no
     rules and the Atlas primary is the same control. */
  const inAtlas = !!host.closest('.atlas');

  /* Where the dialog is mounted. It has to be inside an `.atlas` element to be
     in the token scope, and outside the section header so the page's own
     layout cannot clip it. */
  const layer = document.getElementById('atlas-layer');

  const PLUS_ICON =
    '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
      '<path d="M10 4.167v11.666M4.167 10h11.666" stroke="currentColor" ' +
            'stroke-width="1.6" stroke-linecap="round"/></svg>';

  let returnFocus = null;

  /* ---------- The action in the page head ---------- */

  function renderAction() {
    if (!isPhase2()) {
      /* The Phase 1 button: an ordinary link, purple either way — Odin's own
         on the Odin page, the Atlas primary where the page is already Atlas. */
      host.className = '';
      host.innerHTML =
        '<a class="btn ' + (inAtlas ? 'btn--primary' : 'btn--brand') + '" href="order.html?new=1">' +
          PLUS_ICON + 'Order Devices</a>';
      return;
    }

    /* Scoping the control itself only where the page has not already done it;
       a nested `.atlas` would work, but it reads as a second system starting
       here rather than as part of the one around it. */
    host.className = inAtlas ? '' : 'atlas';
    host.innerHTML =
      '<span class="menu-wrap">' +
        '<button class="btn btn--primary" type="button" id="order-menu-btn" ' +
                'aria-haspopup="menu" aria-expanded="false" aria-controls="order-menu">' +
          PLUS_ICON + 'Order Devices' +
          '<span class="ms" aria-hidden="true" id="order-menu-chevron">expand_more</span>' +
        '</button>' +
        '<div class="menu" id="order-menu" role="menu" aria-labelledby="order-menu-btn" hidden>' +
          '<button class="menu__item" type="button" role="menuitem" data-action="new">' +
            'Order new devices</button>' +
          '<button class="menu__item" type="button" role="menuitem" data-action="replace">' +
            'Replace existing device</button>' +
        '</div>' +
      '</span>';

    wireMenu();
  }

  /* ---------- Dropdown ---------- */

  function menuEls() {
    return { btn: document.getElementById('order-menu-btn'), menu: document.getElementById('order-menu') };
  }

  function openMenu() {
    const el = menuEls();
    el.menu.hidden = false;
    el.btn.setAttribute('aria-expanded', 'true');
    document.getElementById('order-menu-chevron').textContent = 'expand_less';
    document.addEventListener('click', onDocumentClick, true);
    document.addEventListener('keydown', onMenuKey);
    el.menu.querySelector('.menu__item').focus();
  }

  function closeMenu(focusButton) {
    const el = menuEls();
    if (!el.menu || el.menu.hidden) return;
    el.menu.hidden = true;
    el.btn.setAttribute('aria-expanded', 'false');
    document.getElementById('order-menu-chevron').textContent = 'expand_more';
    document.removeEventListener('click', onDocumentClick, true);
    document.removeEventListener('keydown', onMenuKey);
    if (focusButton) el.btn.focus();
  }

  /* Capture phase, so a click anywhere else closes the menu before that click
     does whatever else it was going to do. */
  function onDocumentClick(e) {
    if (!e.target.closest('.menu-wrap')) closeMenu(false);
  }

  function onMenuKey(e) {
    if (e.key === 'Escape') { closeMenu(true); return; }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;

    const items = [].slice.call(document.querySelectorAll('#order-menu .menu__item'));
    const at = items.indexOf(document.activeElement);
    const next = e.key === 'ArrowDown' ? at + 1 : at - 1;
    if (items[next]) { e.preventDefault(); items[next].focus(); }
  }

  function wireMenu() {
    const el = menuEls();

    el.btn.addEventListener('click', function () {
      if (el.menu.hidden) openMenu(); else closeMenu(true);
    });

    el.menu.querySelectorAll('.menu__item').forEach(function (item) {
      item.addEventListener('click', function () {
        closeMenu(false);
        if (item.dataset.action === 'new') {
          /* Nothing to carry: an ordinary order starts with no replacements,
             and clearCart() in js/order.js has already dropped any from a
             previous trip through this dialog. */
          setReplacing([]);
          location.href = 'order.html?new=1';
        } else {
          openPicker();
        }
      });
    });
  }

  /* ---------- Replace existing device dialog ---------- */

  /* The same fleet the table shows, so the two can never disagree about what
     this business has. */
  function pickerRows() {
    return fleetRows();
  }

  function pickerBody() {
    const rows = pickerRows();

    if (!rows.length) {
      return '<p class="modal__empty">There are no devices to replace yet.</p>';
    }

    return '<table class="otable picker">' +
      '<thead><tr>' +
        /* Select all. It is only ever rendered with rows under it, because the
           empty fleet returns above this. syncSelection() keeps it honest as
           individual rows are ticked, including the half-ticked state. */
        '<th scope="col"><input type="checkbox" id="replace-all" ' +
          'aria-label="Select all devices"></th>' +
        '<th scope="col">Device</th>' +
        '<th scope="col">Model</th>' +
        '<th scope="col">Merchant</th>' +
        '<th scope="col">Status</th>' +
      '</tr></thead>' +
      '<tbody>' + rows.map(function (d) {
        return '<tr data-id="' + esc(d.id) + '">' +
          '<td><input type="checkbox" aria-label="Replace ' + esc(d.deviceName) + '"></td>' +
          '<td><span class="picker__name">' + esc(d.deviceName) + '</span><br>' +
            '<span class="device-id">' + esc(d.id) + '</span></td>' +
          '<td>' + esc(d.model) + '</td>' +
          '<td class="picker__sub">' + esc(d.merchant) + '</td>' +
          '<td>' + esc(d.status) + '</td>' +
        '</tr>';
      }).join('') + '</tbody>' +
    '</table>';
  }

  function selectedIds() {
    return [].slice.call(document.querySelectorAll('#replace-modal tbody tr'))
      .filter(function (tr) { return tr.querySelector('input').checked; })
      .map(function (tr) { return tr.dataset.id; });
  }

  /* Everything that depends on what is ticked, in one place so the three ways
     of ticking — a row, the box in it, and select all — cannot leave the
     dialog describing a selection it does not have.

     Continue is the only way out that carries anything, so it is disabled
     until at least one device is ticked — the user asked for 1 or more. */
  function syncSelection() {
    const btn = document.getElementById('replace-continue');
    if (!btn) return;

    const rows = document.querySelectorAll('#replace-modal tbody tr');
    const n = selectedIds().length;

    btn.disabled = n === 0;
    document.getElementById('replace-count').textContent =
      n === 0 ? 'No devices selected' : n + (n === 1 ? ' device selected' : ' devices selected');

    /* Select all follows the rows rather than leading them: part-way through
       it is indeterminate, which is the native control's own half-tick and
       the reason this is not just `checked = n > 0`. */
    const all = document.getElementById('replace-all');
    if (all) {
      all.checked = rows.length > 0 && n === rows.length;
      all.indeterminate = n > 0 && n < rows.length;
    }
  }

  function openPicker() {
    returnFocus = document.activeElement;

    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'replace-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'replace-modal-title');

    modal.innerHTML =
      '<div class="modal__dialog">' +
        '<div class="modal__head">' +
          '<h2 class="t-card-title modal__title" id="replace-modal-title">Replace existing device</h2>' +
          '<button class="modal__close" type="button" id="replace-close" aria-label="Close">' +
            '<span class="ms" aria-hidden="true">close</span></button>' +
        '</div>' +
        '<div class="modal__body">' +
          '<p class="t-body-small t-secondary" style="margin:0 0 var(--space-gap-group)">' +
            'Select the devices this order replaces. You can select more than one.</p>' +
          pickerBody() +
        '</div>' +
        '<div class="modal__foot modal__foot--split">' +
          '<span class="t-body-small t-secondary" id="replace-count">No devices selected</span>' +
          '<span style="display:flex;gap:var(--space-gap-related)">' +
            '<button class="btn btn--secondary" type="button" id="replace-cancel">Cancel</button>' +
            '<button class="btn btn--primary" type="button" id="replace-continue" disabled>Continue</button>' +
          '</span>' +
        '</div>' +
      '</div>';

    layer.appendChild(modal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closePicker(); });
    document.addEventListener('keydown', onPickerKey);

    wirePicker();
    document.getElementById('replace-close').focus();
  }

  function wirePicker() {
    const modal = document.getElementById('replace-modal');

    document.getElementById('replace-close').addEventListener('click', closePicker);
    document.getElementById('replace-cancel').addEventListener('click', closePicker);

    /* The whole row toggles, not just the box, but a click that landed on the
       box itself has already toggled it — flipping it again here would undo
       the user's click. */
    modal.querySelectorAll('tbody tr').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        const box = tr.querySelector('input');
        if (e.target !== box) box.checked = !box.checked;
        syncSelection();
      });
    });

    /* Select all. It drives every row box to its own state — ticking it takes
       the whole fleet, unticking it clears the lot — and syncSelection() then
       puts the count and Continue back in step. Absent when the fleet is
       empty, which is why this is guarded. */
    const all = document.getElementById('replace-all');
    if (all) {
      all.addEventListener('change', function () {
        modal.querySelectorAll('tbody input[type="checkbox"]').forEach(function (box) {
          box.checked = all.checked;
        });
        syncSelection();
      });
    }

    document.getElementById('replace-continue').addEventListener('click', function () {
      const chosen = selectedIds();
      const rows = pickerRows().filter(function (d) { return chosen.indexOf(d.id) !== -1; });

      setReplacing(rows);
      location.href = 'order.html?new=1';
    });
  }

  function onPickerKey(e) {
    if (e.key === 'Escape') closePicker();
  }

  function closePicker() {
    const modal = document.getElementById('replace-modal');
    if (modal) modal.remove();
    document.removeEventListener('keydown', onPickerKey);
    if (returnFocus) returnFocus.focus();
  }

  renderAction();
})();
