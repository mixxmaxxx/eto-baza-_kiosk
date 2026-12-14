window.Kiosk = window.Kiosk || {};
window.Kiosk.combo = {
  init: function () {
    const self = this;
    document.getElementById('combo-back-btn').addEventListener('click', function () { window.Kiosk.router.go('catalog'); });
    document.getElementById('combo-slots').addEventListener('click', function (e) { const c = e.target.closest('.cslot-card'); if (c) { window.Kiosk.state.comboSlot = c.dataset.sid; self.render(); } });
    document.getElementById('combo-grid').addEventListener('click', function (e) { const c = e.target.closest('.mod-card'); if (c) { window.Kiosk.state.comboSel[window.Kiosk.state.comboSlot] = c.dataset.oid; self.render(); } });
    document.getElementById('btn-add-combo').addEventListener('click', function () {
      let extra = 0; const names = [];
      window.KioskData.COMBO_SLOTS.forEach(function (s) { const o = s.opts.find(function (x) { return x.id === window.Kiosk.state.comboSel[s.id]; }) || s.opts[0]; extra += o.extra; names.push(o.name); });
      window.Kiosk.state.cart.push({ id: 'cb-' + Date.now(), name: 'Комбо «Это База»', qty: 1, unitPrice: 499 + extra, mods: names.join(' + '), excl: '' });
      window.Kiosk.catalog.updateCartBar(); window.Kiosk.showToast('✓ Комбо добавлено'); window.Kiosk.router.go('cart');
    });
  },
  render: function () {
    const st = window.Kiosk.state; let extra = 0;
    document.getElementById('combo-slots').innerHTML = window.KioskData.COMBO_SLOTS.map(function (s) {
      const o = s.opts.find(function (x) { return x.id === st.comboSel[s.id]; }) || s.opts[0]; extra += o.extra;
      return '<div class="cslot-card' + (s.id === st.comboSlot ? ' active' : '') + '" data-sid="' + s.id + '"><div class="cslot-ico">' + o.ico + '</div><div><div class="cslot-lbl">' + s.label + '</div><div class="cslot-val">' + o.name + '</div></div></div>';
    }).join('');
    const cur = window.KioskData.COMBO_SLOTS.find(function (s) { return s.id === st.comboSlot; }) || window.KioskData.COMBO_SLOTS[0];
    document.getElementById('combo-step-title').textContent = cur.title;
    document.getElementById('combo-grid').innerHTML = cur.opts.map(function (o) {
      return '<div class="mod-card' + (st.comboSel[cur.id] === o.id ? ' selected' : '') + '" data-oid="' + o.id + '"><div class="mod-ico">' + o.ico + '</div><div class="mod-name">' + o.name + '</div><div class="mod-price">' + (o.extra > 0 ? '+' + o.extra + ' ₽' : 'Входит') + '</div></div>';
    }).join('');
    document.getElementById('combo-price').textContent = (499 + extra) + ' ₽';
    document.getElementById('btn-add-combo').textContent = 'Добавить комбо · ' + (499 + extra) + ' ₽';
  }
};
