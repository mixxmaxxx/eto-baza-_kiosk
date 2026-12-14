window.Kiosk = window.Kiosk || {};
window.Kiosk.cart = {
  init: function () {
    const self = this;
    document.getElementById('cart-back-btn').addEventListener('click', function () { window.Kiosk.router.go('catalog'); });
    document.getElementById('cart-clear-btn').addEventListener('click', function () { window.Kiosk.state.cart = []; self.render(); window.Kiosk.catalog.updateCartBar(); });
    document.getElementById('cart-list').addEventListener('click', function (e) {
      const b = e.target.closest('.ci-step'); if (!b) return;
      const it = window.Kiosk.state.cart.find(function (x) { return x.id === b.dataset.id; }); if (!it) return;
      it.qty += parseInt(b.dataset.d, 10);
      if (it.qty <= 0) window.Kiosk.state.cart = window.Kiosk.state.cart.filter(function (x) { return x.id !== it.id; });
      self.render(); window.Kiosk.catalog.updateCartBar();
    });
    document.getElementById('loyalty-box').addEventListener('click', function (e) {
      if (e.target.closest('#btn-loy-login')) document.getElementById('phone-modal').classList.add('open');
      if (e.target.closest('#btn-loy-spend')) { window.Kiosk.state.spendBonuses = !window.Kiosk.state.spendBonuses; self.render(); }
    });
    document.getElementById('btn-apply-promo').addEventListener('click', function () {
      const c = document.getElementById('promo-input').value.trim().toUpperCase(), msg = document.getElementById('promo-msg');
      if (c === 'ST30' || c === 'ЯК-26') { window.Kiosk.state.promoCode = c; msg.style.color = '#1D9A52'; msg.textContent = '✓ Промокод ' + c + ' применён'; }
      else { window.Kiosk.state.promoCode = ''; msg.style.color = '#E53935'; msg.textContent = 'Попробуйте ST30 или ЯК-26'; }
      self.render();
    });
    document.getElementById('phone-numpad').addEventListener('click', function (e) {
      const k = e.target.closest('button'); if (!k) return;
      const st = window.Kiosk.state;
      if (k.dataset.k === 'back') st.phoneDraft = st.phoneDraft.slice(0, -1);
      else if (k.dataset.k === 'demo') st.phoneDraft = '9122458810';
      else if (st.phoneDraft.length < 10) st.phoneDraft += k.dataset.k;
      const d = st.phoneDraft.padEnd(10, '_');
      document.getElementById('phone-display').textContent = '+7 (' + d.slice(0, 3) + ') ' + d.slice(3, 6) + '-' + d.slice(6, 8) + '-' + d.slice(8, 10);
    });
    document.getElementById('btn-phone-close').addEventListener('click', function () { document.getElementById('phone-modal').classList.remove('open'); });
    document.getElementById('btn-phone-submit').addEventListener('click', function () {
      window.Kiosk.state.loyaltyLogged = true;
      document.getElementById('btn-cat-loy').classList.add('logged');
      document.getElementById('btn-cat-loy').textContent = '★ 180 Б';
      document.getElementById('phone-modal').classList.remove('open');
      self.render();
    });
    document.getElementById('btn-cart-pay').addEventListener('click', function () {
      if (!window.Kiosk.state.cart.length) { window.Kiosk.showToast('Корзина пуста'); return; }
      document.getElementById('upsell-grid').innerHTML = window.KioskData.UPSELLS.map(function (u) {
        return '<div class="upsell-card"><div class="upsell-ico">' + u.ico + '</div><div class="upsell-name">' + u.name + '</div><button class="upsell-add" data-uid="' + u.id + '" type="button">+ ' + u.price + ' ₽</button></div>';
      }).join('');
      document.getElementById('upsell-modal').classList.add('open');
    });
    document.getElementById('upsell-grid').addEventListener('click', function (e) {
      const b = e.target.closest('.upsell-add'); if (!b) return;
      const u = window.KioskData.UPSELLS.find(function (x) { return x.id === b.dataset.uid; });
      if (u) { window.Kiosk.state.cart.push({ id: 'u-' + Date.now(), name: u.name, qty: 1, unitPrice: u.price, mods: 'Допродажа', excl: '' }); self.render(); window.Kiosk.showToast('+ ' + u.name); }
    });
    document.getElementById('btn-upsell-continue').addEventListener('click', function () {
      document.getElementById('upsell-modal').classList.remove('open');
      window.Kiosk.router.go('queue', { step: 'pay' });
    });
  },
  render: function () {
    const st = window.Kiosk.state, stats = window.Kiosk.getCartStats();
    document.getElementById('cart-count-title').textContent = 'Позиции в заказе (' + stats.count + ')';
    document.getElementById('cart-list').innerHTML = st.cart.length ? st.cart.map(function (it) {
      return '<div class="cart-item"><div><div class="cart-item-title">' + it.name + '</div>' + (it.mods ? '<div class="cart-item-sub">+ ' + it.mods + '</div>' : '') + (it.excl ? '<div class="cart-item-excl">Без: ' + it.excl + '</div>' : '') + '</div><div class="cart-item-ctrl"><button class="ci-step" data-id="' + it.id + '" data-d="-1" type="button">−</button><span class="ci-qty">' + it.qty + '</span><button class="ci-step" data-id="' + it.id + '" data-d="1" type="button">+</button><div class="ci-price">' + (it.unitPrice * it.qty) + ' ₽</div></div></div>';
    }).join('') : '<div style="padding:28px;text-align:center;font-size:21px;color:#6E717D;">Корзина пуста</div>';

    document.getElementById('loyalty-box').innerHTML = !st.loyaltyLogged
      ? '<div class="loy-title">★ Бонусы Айко (iikoCard)</div><div class="loy-sub">Войдите по телефону, чтобы списать до 50% заказа баллами.</div><button class="loy-btn" id="btn-loy-login" type="button">Войти по телефону</button>'
      : '<div class="loy-title">★ iikoCard · Баланс 180 Б</div><button class="loy-btn' + (st.spendBonuses ? ' spent' : '') + '" id="btn-loy-spend" type="button">' + (st.spendBonuses ? '✓ Баллы списаны' : 'Списать баллы') + '</button>';

    document.getElementById('cart-final-total').textContent = stats.total + ' ₽';
    document.getElementById('cart-save-lbl').textContent = stats.saved > 0 ? ('Вы экономите ' + stats.saved + ' ₽') : '';
  }
};
