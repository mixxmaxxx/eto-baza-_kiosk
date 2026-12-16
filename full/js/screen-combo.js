window.Kiosk = window.Kiosk || {};

window.Kiosk.combo = {
  _basePrice: 499,
  _oldPrice: 660,
  _selected: {},
  _qty: 1,

  ensureScreenElement: function() {
    var root = document.getElementById('screen-combo');
    if (root) return root;
    var scaler = document.getElementById('kiosk-scaler') || document.querySelector('.kiosk-scaler');
    if (!scaler) return null;
    root = document.createElement('section');
    root.id = 'screen-combo';
    root.className = 'screen combo-screen';
    scaler.appendChild(root);
    return root;
  },

  getSlots: function() {
    if (window.KioskData && Array.isArray(window.KioskData.COMBO_SLOTS) && window.KioskData.COMBO_SLOTS.length) {
      return window.KioskData.COMBO_SLOTS;
    }
    return [
      {
        id: 'main',
        title: '1. Основное блюдо',
        options: [
          { id: 'c-sh-classic', name: 'Шаурма Классик XL', icon: '🌯', extra: 0 },
          { id: 'c-sh-mush', name: 'Грибная Шаурма XL', icon: '🍄', extra: 49 },
          { id: 'c-bg-smash', name: 'Smash Бургер Грибной', icon: '🍔', extra: 69 }
        ]
      },
      {
        id: 'snack',
        title: '2. Закуска',
        options: [
          { id: 'c-fries', name: 'Картофель Фри M', icon: '🍟', extra: 0 },
          { id: 'c-nuggets', name: 'Наггетсы 6 шт', icon: '🍗', extra: 39 },
          { id: 'c-cheese-sticks', name: 'Сырные палочки 5 шт', icon: '🧀', extra: 59 }
        ]
      },
      {
        id: 'drink',
        title: '3. Напиток 0.4 л',
        options: [
          { id: 'c-cola', name: 'Капучино 0.4 л', icon: '☕', extra: 0 },
          { id: 'c-latte', name: 'Латте на зерне 0.4', icon: '🥛', extra: 39 },
          { id: 'c-bubble', name: 'Bubble Juice Манго', icon: '🧋', extra: 69 }
        ]
      }
    ];
  },

  init: function() {
    var root = this.ensureScreenElement();
    if (!root) return;
    this.resetSelection();
    this.render();
  },

  openForEdit: function(cartIndex, cartItem) {
    var st = window.Kiosk.state || {};
    st.editingCartIndex = cartIndex;
    this.resetSelection();
    if (cartItem && cartItem.comboSelected) {
      this._selected = Object.assign({}, cartItem.comboSelected);
    }
    this._qty = Math.max(1, (cartItem && cartItem.qty) || 1);
    this.render();
  },

  resetSelection: function() {
    var slots = this.getSlots();
    this._selected = {};
    this._qty = 1;
    for (var i = 0; i < slots.length; i++) {
      if (slots[i].options && slots[i].options.length) {
        this._selected[slots[i].id] = slots[i].options[0].id;
      }
    }
  },

  getSelectedOptions: function() {
    var slots = this.getSlots();
    var chosen = [];
    for (var i = 0; i < slots.length; i++) {
      var slot = slots[i];
      var chosenId = this._selected[slot.id];
      var opt = null;
      for (var j = 0; j < slot.options.length; j++) {
        if (slot.options[j].id === chosenId) {
          opt = slot.options[j];
          break;
        }
      }
      if (!opt && slot.options.length) {
        opt = slot.options[0];
        this._selected[slot.id] = opt.id;
      }
      if (opt) chosen.push({ slot: slot, option: opt });
    }
    return chosen;
  },

  calcUnitPrice: function() {
    var chosen = this.getSelectedOptions();
    var extra = 0;
    for (var i = 0; i < chosen.length; i++) {
      extra += (chosen[i].option.extra || 0);
    }
    return this._basePrice + extra;
  },

  render: function() {
    var self = this;
    var root = this.ensureScreenElement();
    if (!root) return;

    root.classList.add('combo-screen');
    var slots = this.getSlots();
    var st = window.Kiosk.state || {};
    var isEditing = (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0 && st.cart && st.cart[st.editingCartIndex]);
    var unitPrice = this.calcUnitPrice();
    var totalPrice = unitPrice * this._qty;
    var extraSum = unitPrice - this._basePrice;

    var slotsHtml = slots.map(function(slot, idx) {
      var cleanTitle = slot.title.replace(/^\d+\.\s*/, '');
      var chosenId = self._selected[slot.id];
      var optsHtml = slot.options.map(function(opt) {
        var isSel = opt.id === chosenId;
        var extraText = opt.extra > 0 ? ('+' + opt.extra + ' ₽') : 'Входит в комбо';
        return (
          '<div class="combo-opt' + (isSel ? ' selected' : '') + '" data-slot="' + slot.id + '" data-opt="' + opt.id + '">' +
            '<div class="combo-opt-ico">' + (opt.icon || '🍽') + '</div>' +
            '<div class="combo-opt-name">' + opt.name + '</div>' +
            '<div class="combo-opt-extra' + (opt.extra > 0 ? ' paid' : '') + '">' + extraText + '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="combo-slot">' +
          '<div class="combo-slot-head">' +
            '<div class="combo-slot-title">' +
              '<span class="combo-slot-num">' + (idx + 1) + '</span>' +
              '<span>' + cleanTitle + '</span>' +
            '</div>' +
            '<span style="font-size:18px; color:var(--muted); font-weight:700;">Выберите 1 из ' + slot.options.length + '</span>' +
          '</div>' +
          '<div class="combo-options">' + optsHtml + '</div>' +
        '</div>'
      );
    }).join('');

    root.innerHTML =
      '<div class="combo-header">' +
        '<div>' +
          '<span class="combo-save-pill">ВЫГОДА −25% · ВМЕСТО ' + this._oldPrice + ' ₽</span>' +
          '<h1>Комбо «Это База»</h1>' +
          '<p>Выберите позиции в каждом слоте как модификаторы — цена пересчитается сразу</p>' +
        '</div>' +
        '<button class="card-back-btn" id="combo-back-btn" style="background:rgba(255,255,255,0.14); color:#fff; border-color:rgba(255,255,255,0.2);">' + (isEditing ? '← В корзину' : '← В меню') + '</button>' +
      '</div>' +

      '<div class="combo-body scroll-y">' +
        slotsHtml +
      '</div>' +

      '<div class="combo-footer">' +
        '<div style="display:flex; flex-direction:column; gap:6px;">' +
          '<div style="font-size:19px; color:var(--muted); font-weight:700;">' +
            'База ' + this._basePrice + ' ₽' + (extraSum > 0 ? (' + выбор ' + extraSum + ' ₽') : '') +
          '</div>' +
          '<div style="display:flex; align-items:baseline; gap:14px;">' +
            '<span style="font-size:40px; font-weight:900; color:var(--ink);">' + totalPrice + ' ₽</span>' +
            '<s style="font-size:24px; font-weight:700; color:#9CA3AF;">' + (this._oldPrice * this._qty) + ' ₽</s>' +
          '</div>' +
        '</div>' +

        '<div style="display:flex; align-items:center; gap:18px; flex:1; max-width:600px; justify-content:flex-end;">' +
          '<div class="qty-stepper" style="background:var(--bg); border-color:var(--line);">' +
            '<button id="combo-qty-minus" style="background:#fff; color:var(--ink);">−</button>' +
            '<span id="combo-qty-val" style="color:var(--ink);">' + this._qty + '</span>' +
            '<button id="combo-qty-plus" style="background:#fff; color:var(--ink);">+</button>' +
          '</div>' +
          '<button class="add-to-cart-btn" id="combo-add-btn" style="max-width:380px;">' +
            '<span>' + (isEditing ? 'Сохранить комбо' : 'В заказ') + '</span>' +
            '<span>' + totalPrice + ' ₽</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    this.bindEvents(root);
  },

  bindEvents: function(root) {
    var self = this;

    var backBtn = root.querySelector('#combo-back-btn');
    if (backBtn) {
      backBtn.addEventListener('click', function() {
        var st = window.Kiosk.state || {};
        if (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0) {
          st.editingCartIndex = null;
          self.resetSelection();
          window.Kiosk.router.go('cart');
        } else {
          window.Kiosk.router.go('catalog');
        }
      });
    }

    var optEls = root.querySelectorAll('.combo-opt');
    for (var i = 0; i < optEls.length; i++) {
      optEls[i].addEventListener('click', function() {
        var slotId = this.getAttribute('data-slot');
        var optId = this.getAttribute('data-opt');
        self._selected[slotId] = optId;
        self.render();
      });
    }

    var minusBtn = root.querySelector('#combo-qty-minus');
    var plusBtn = root.querySelector('#combo-qty-plus');
    if (minusBtn) {
      minusBtn.addEventListener('click', function() {
        if (self._qty > 1) {
          self._qty--;
          self.render();
        }
      });
    }
    if (plusBtn) {
      plusBtn.addEventListener('click', function() {
        if (self._qty < 10) {
          self._qty++;
          self.render();
        }
      });
    }

    var addBtn = root.querySelector('#combo-add-btn');
    if (addBtn) {
      addBtn.addEventListener('click', function() {
        var chosen = self.getSelectedOptions();
        var unitPrice = self.calcUnitPrice();
        var modsList = chosen.map(function(c) { return c.option.name; });

        var st = window.Kiosk.state || {};
        st.cart = st.cart || [];
        var isEditing = (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0 && st.cart[st.editingCartIndex]);
        var comboItem = {
          id: isEditing ? st.cart[st.editingCartIndex].id : Date.now(),
          isCombo: true,
          comboSelected: Object.assign({}, self._selected),
          name: 'Комбо «Это База»',
          sizeLabel: 'Набор (3 позиции)',
          qty: self._qty,
          unitPrice: unitPrice,
          mods: modsList,
          removed: []
        };

        if (isEditing) {
          st.cart[st.editingCartIndex] = comboItem;
          st.editingCartIndex = null;
          if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
          if (window.Kiosk.showToast) window.Kiosk.showToast('✓ Комбо обновлено в корзине');
          self.resetSelection();
          window.Kiosk.router.go('cart');
          return;
        }

        st.cart.push(comboItem);

        if (window.Kiosk.animateFlyToCart) {
          window.Kiosk.animateFlyToCart(addBtn, { icon: '🎁' });
        }

        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        if (window.Kiosk.showToast) window.Kiosk.showToast('Комбо «Это База» добавлено в заказ');
        self.resetSelection();
        window.Kiosk.router.go('catalog');
      });
    }
  }
};
