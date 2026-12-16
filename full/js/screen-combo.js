window.Kiosk = window.Kiosk || {};

window.Kiosk.combo = {
  _basePrice: 499,
  _oldPrice: 660,
  _selected: {},
  _slotTweaks: {},
  _qty: 1,

  getSlots: function() {
    if (window.KioskData && window.KioskData.COMBO_SLOTS && window.KioskData.COMBO_SLOTS.length) {
      return window.KioskData.COMBO_SLOTS;
    }
    return [
      {
        id: 'main',
        title: 'Основное блюдо',
        options: [
          { id: 'c-sh-classic', name: 'Шаурма Классик XL', meta: '470 г', icon: '🌯', extra: 0 },
          { id: 'c-sh-mush', name: 'Грибная Шаурма XL', meta: '490 г', icon: '🍄', extra: 49 },
          { id: 'c-bg-smash', name: 'Smash Бургер Грибной', meta: '340 г', icon: '🍔', extra: 69 }
        ]
      },
      {
        id: 'snack',
        title: 'Закуска',
        options: [
          { id: 'c-fries', name: 'Картофель Фри M', meta: '150 г', icon: '🍟', extra: 0 },
          { id: 'c-nuggets', name: 'Наггетсы 6 шт', meta: '130 г', icon: '🍗', extra: 39 },
          { id: 'c-cheese-sticks', name: 'Сырные палочки 5 шт', meta: '145 г', icon: '🧀', extra: 59 }
        ]
      },
      {
        id: 'drink',
        title: 'Напиток 0.4 л',
        options: [
          { id: 'c-cola', name: 'Кола / Лимонад 0.4', meta: '400 мл', icon: '🥤', extra: 0 },
          { id: 'c-latte', name: 'Латте на зерне 0.4', meta: '400 мл', icon: '☕', extra: 49 },
          { id: 'c-bubble', name: 'Bubble Juice Манго', meta: '400 мл', icon: '🧋', extra: 79 }
        ]
      }
    ];
  },

  getSlotQuickTweaks: function(slotId) {
    if (slotId === 'main') {
      return [
        { id: 'no-onion', label: 'Без лука', type: 'excl', price: 0 },
        { id: 'no-pickles', label: 'Без огурцов', type: 'excl', price: 0 },
        { id: 'add-cheese', label: '+ Чеддер', type: 'add', price: 49 }
      ];
    }
    if (slotId === 'snack') {
      return [
        { id: 'dip-garlic', label: '+ Чесночный дип', type: 'add', price: 39 },
        { id: 'dip-cheese', label: '+ Сырный дип', type: 'add', price: 45 }
      ];
    }
    return [
      { id: 'less-ice', label: 'Меньше льда', type: 'excl', price: 0 },
      { id: 'syrup-van', label: '+ Ваниль', type: 'add', price: 35 }
    ];
  },

  init: function() {
    var root = document.getElementById('screen-combo');
    if (!root) return;
    this.resetSelection();
    this.render();
  },

  openForEdit: function(cartIndex, cartItem) {
    var st = window.Kiosk.state;
    st.editingCartIndex = cartIndex;
    this.resetSelection();
    if (cartItem && cartItem.comboSelected) {
      this._selected = Object.assign({}, cartItem.comboSelected);
    }
    if (cartItem && cartItem.comboTweaks) {
      this._slotTweaks = JSON.parse(JSON.stringify(cartItem.comboTweaks));
    }
    this._qty = Math.max(1, (cartItem && cartItem.qty) || 1);
    this.render();
  },

  resetSelection: function() {
    var slots = this.getSlots();
    this._selected = {};
    this._slotTweaks = {};
    this._qty = 1;
    for (var i = 0; i < slots.length; i++) {
      if (slots[i].options && slots[i].options.length) {
        this._selected[slots[i].id] = slots[i].options[0].id;
      }
      this._slotTweaks[slots[i].id] = [];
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
      if (!opt && slot.options.length) opt = slot.options[0];
      if (opt) chosen.push({ slot: slot, option: opt });
    }
    return chosen;
  },

  getTweaksSum: function() {
    var slots = this.getSlots();
    var sum = 0;
    for (var i = 0; i < slots.length; i++) {
      var sid = slots[i].id;
      var activeIds = this._slotTweaks[sid] || [];
      var defs = this.getSlotQuickTweaks(sid);
      for (var d = 0; d < defs.length; d++) {
        if (activeIds.indexOf(defs[d].id) !== -1 && defs[d].price > 0) {
          sum += defs[d].price;
        }
      }
    }
    return sum;
  },

  calcUnitPrice: function() {
    var chosen = this.getSelectedOptions();
    var extra = 0;
    for (var i = 0; i < chosen.length; i++) {
      extra += (chosen[i].option.extra || 0);
    }
    return this._basePrice + extra + this.getTweaksSum();
  },

  render: function() {
    var self = this;
    var root = document.getElementById('screen-combo');
    if (!root) return;

    root.classList.add('combo-screen');
    var slots = this.getSlots();
    var chosen = this.getSelectedOptions();
    var st = window.Kiosk.state || {};
    var isEditing = (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0 && st.cart && st.cart[st.editingCartIndex]);
    var unitPrice = this.calcUnitPrice();
    var totalPrice = unitPrice * this._qty;
    var extraSum = unitPrice - this._basePrice;
    var savedRub = Math.max(0, (this._oldPrice - unitPrice) * this._qty);

    var trayHtml = chosen.map(function(entry, idx) {
      var cleanSlot = entry.slot.title.replace(/^\d+\.\s*/, '');
      var activeIds = self._slotTweaks[entry.slot.id] || [];
      var defs = self.getSlotQuickTweaks(entry.slot.id);
      var tweakLabels = [];
      for (var d = 0; d < defs.length; d++) {
        if (activeIds.indexOf(defs[d].id) !== -1) {
          tweakLabels.push(defs[d].label);
        }
      }
      var subLine = tweakLabels.length
        ? tweakLabels.join(', ')
        : (entry.option.extra > 0 ? ('+' + entry.option.extra + ' ₽') : 'В наборе');

      return (
        '<div class="combo-tray-item" data-jump-slot="combo-slot-' + entry.slot.id + '">' +
          '<div class="combo-tray-ico">' + (entry.option.icon || '🍽') + '</div>' +
          '<div class="combo-tray-info">' +
            '<div class="combo-tray-slot">Шаг ' + (idx + 1) + ' · ' + cleanSlot + '</div>' +
            '<div class="combo-tray-name">' + entry.option.name + '</div>' +
            '<div class="combo-tray-sub">' + subLine + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var slotsHtml = slots.map(function(slot, idx) {
      var cleanTitle = slot.title.replace(/^\d+\.\s*/, '');
      var chosenId = self._selected[slot.id];
      var activeIds = self._slotTweaks[slot.id] || [];
      var defs = self.getSlotQuickTweaks(slot.id);

      var optsHtml = slot.options.map(function(opt) {
        var isSel = opt.id === chosenId;
        var extraText = opt.extra > 0 ? ('+' + opt.extra + ' ₽') : 'Входит в комбо';
        var metaText = opt.meta ? ('<div class="combo-opt-meta">' + opt.meta + '</div>') : '';
        return (
          '<div class="combo-opt' + (isSel ? ' selected' : '') + '" data-slot="' + slot.id + '" data-opt="' + opt.id + '">' +
            '<span class="combo-opt-check">✓</span>' +
            '<div class="combo-opt-ico">' + (opt.icon || '🍽') + '</div>' +
            '<div class="combo-opt-name">' + opt.name + '</div>' +
            metaText +
            '<div class="combo-opt-extra' + (opt.extra > 0 ? ' paid' : '') + '">' + extraText + '</div>' +
          '</div>'
        );
      }).join('');

      var chipsHtml = defs.map(function(tw) {
        var isAct = activeIds.indexOf(tw.id) !== -1;
        var cls = 'combo-mini-chip' + (isAct ? (tw.type === 'excl' ? ' excluded' : ' active') : '');
        var priceTag = tw.price > 0 ? (' +' + tw.price + '₽') : '';
        return (
          '<button type="button" class="' + cls + '" data-tweak-slot="' + slot.id + '" data-tweak-id="' + tw.id + '">' +
            tw.label + priceTag +
          '</button>'
        );
      }).join('');

      return (
        '<div class="combo-slot" id="combo-slot-' + slot.id + '">' +
          '<div class="combo-slot-head">' +
            '<div class="combo-slot-title">' +
              '<span class="combo-slot-num">' + (idx + 1) + '</span>' +
              '<span>' + cleanTitle + '</span>' +
            '</div>' +
            '<span style="font-size:17px; color:var(--muted); font-weight:700;">Выберите 1 из ' + slot.options.length + '</span>' +
          '</div>' +
          '<div class="combo-options">' + optsHtml + '</div>' +
          '<div class="combo-slot-extras">' +
            '<span class="combo-slot-extras-label">Уточнения к позиции:</span>' +
            '<div class="combo-mini-chips">' + chipsHtml + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    root.innerHTML =
      '<div class="combo-header">' +
        '<div>' +
          '<span class="combo-save-pill">ВЫГОДА −25% · ВМЕСТО ' + this._oldPrice + ' ₽</span>' +
          '<h1>Комбо «Это База»</h1>' +
          '<p>Соберите набор из 3 позиций — состав и доплаты обновляются сразу</p>' +
        '</div>' +
        '<button class="card-back-btn" id="combo-back-btn" style="background:rgba(255,255,255,0.14); color:#fff; border-color:rgba(255,255,255,0.2);">' + (isEditing ? '← В корзину' : '← В меню') + '</button>' +
      '</div>' +

      '<div class="combo-showcase">' +
        '<div class="combo-showcase-top">' +
          '<span class="combo-showcase-label">Ваш набор сейчас</span>' +
          '<span class="combo-showcase-saving">Экономия ' + savedRub + ' ₽</span>' +
        '</div>' +
        '<div class="combo-tray-row">' + trayHtml + '</div>' +
      '</div>' +

      '<div class="combo-body scroll-y" id="combo-scroll-body">' +
        slotsHtml +
      '</div>' +

      '<div class="combo-footer">' +
        '<div style="display:flex; flex-direction:column; gap:5px;">' +
          '<div style="font-size:18px; color:var(--muted); font-weight:700;">' +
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

    var jumpEls = root.querySelectorAll('[data-jump-slot]');
    for (var j = 0; j < jumpEls.length; j++) {
      jumpEls[j].addEventListener('click', function() {
        var targetId = this.getAttribute('data-jump-slot');
        var el = document.getElementById(targetId);
        if (el && el.scrollIntoView) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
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

    var tweakEls = root.querySelectorAll('[data-tweak-id]');
    for (var t = 0; t < tweakEls.length; t++) {
      tweakEls[t].addEventListener('click', function() {
        var sid = this.getAttribute('data-tweak-slot');
        var tid = this.getAttribute('data-tweak-id');
        var arr = self._slotTweaks[sid] || [];
        var idx = arr.indexOf(tid);
        if (idx === -1) arr.push(tid);
        else arr.splice(idx, 1);
        self._slotTweaks[sid] = arr;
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
        var slots = self.getSlots();
        var unitPrice = self.calcUnitPrice();
        var modsList = chosen.map(function(c) { return c.option.name; });
        var removedList = [];

        for (var i = 0; i < slots.length; i++) {
          var sid = slots[i].id;
          var activeIds = self._slotTweaks[sid] || [];
          var defs = self.getSlotQuickTweaks(sid);
          for (var d = 0; d < defs.length; d++) {
            if (activeIds.indexOf(defs[d].id) !== -1) {
              if (defs[d].type === 'excl') removedList.push(defs[d].label);
              else modsList.push(defs[d].label);
            }
          }
        }

        var st = window.Kiosk.state;
        st.cart = st.cart || [];
        var isEditing = (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0 && st.cart[st.editingCartIndex]);
        var comboItem = {
          id: isEditing ? st.cart[st.editingCartIndex].id : Date.now(),
          isCombo: true,
          comboSelected: Object.assign({}, self._selected),
          comboTweaks: JSON.parse(JSON.stringify(self._slotTweaks)),
          name: 'Комбо «Это База»',
          sizeLabel: 'Набор (3 позиции)',
          qty: self._qty,
          unitPrice: unitPrice,
          mods: modsList,
          removed: removedList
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

        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        if (window.Kiosk.showToast) window.Kiosk.showToast('Комбо «Это База» добавлено в заказ');
        self.resetSelection();
        window.Kiosk.router.go('catalog');
      });
    }
  }
};
