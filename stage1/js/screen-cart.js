window.Kiosk = window.Kiosk || {};

window.Kiosk.cart = {
  init: function () {
    const self = this;
    document.getElementById('cart-back-btn').addEventListener('click', function () {
      window.Kiosk.router.go('catalog');
    });
    document.getElementById('cart-clear-btn').addEventListener('click', function () {
      window.Kiosk.state.cart = [];
      self.render();
      window.Kiosk.catalog.updateCartBar();
    });
    document.getElementById('cart-list').addEventListener('click', function (e) {
      const btn = e.target.closest('.cart-del-btn');
      if (!btn) return;
      window.Kiosk.state.cart = window.Kiosk.state.cart.filter(function (x) { return x.id !== btn.dataset.id; });
      self.render();
      window.Kiosk.catalog.updateCartBar();
    });
    document.getElementById('btn-cart-pay').addEventListener('click', function () {
      const s = window.Kiosk.getCartStats();
      if (s.count === 0) { window.Kiosk.showToast('Корзина пуста'); return; }
      window.Kiosk.showToast('✓ Заказ на ' + s.total + ' ₽ отправлен на кухню!');
    });
  },

  render: function () {
    const list = window.Kiosk.state.cart;
    const container = document.getElementById('cart-list');
    if (!list.length) {
      container.innerHTML = '<div class="cart-empty">Корзина пока пуста</div>';
    } else {
      container.innerHTML = list.map(function (it) {
        return '<div class="cart-item">' +
          '<div>' +
          '<div class="cart-item-title">' + it.name + ' ×' + it.qty + '</div>' +
          (it.mods ? '<div class="cart-item-sub">+ ' + it.mods + '</div>' : '') +
          (it.excl ? '<div class="cart-item-excl">Без: ' + it.excl + '</div>' : '') +
          '</div>' +
          '<div class="cart-item-right">' +
          '<div class="cart-item-price">' + (it.unitPrice * it.qty) + ' ₽</div>' +
          '<button class="cart-del-btn" data-id="' + it.id + '" type="button">×</button>' +
          '</div></div>';
      }).join('');
    }
    const stats = window.Kiosk.getCartStats();
    document.getElementById('cart-final-total').textContent = stats.total + ' ₽';
  }
};
