window.Kiosk = window.Kiosk || {};

window.Kiosk.combo = {
  _basePrice: 499,
  _oldPrice: 660,
  _selected: {},
  _slotTweaks: {},
  _slotExpanded: {},
  _lastPoppedSlot: null,
  _inspected: null,
  _photoFramed: false,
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

  getDefaultSlots: function() {
    return [
      {
        id: 'main',
        title: '1. Основное блюдо',
        catalogCategories: ['shaurma', 'burgers', 'hits'],
        options: [
          { id: 'c-sh-classic', productId: 'shaurma-classic', sizeKey: 'XL', name: 'Шаурма Классик XL', meta: '470 г', icon: '🌯', extra: 0 },
          { id: 'c-sh-mush', productId: 'shaurma-mushroom', sizeKey: 'XL', name: 'Грибная Шаурма XL', meta: '490 г', icon: '🍄', extra: 49 },
          { id: 'c-bg-smash', productId: 'burger-smash-mush', sizeKey: 'M', name: 'Smash Бургер Грибной', meta: '340 г', icon: '🍔', extra: 69 }
        ]
      },
      {
        id: 'snack',
        title: '2. Закуска',
        catalogCategories: ['snacks', 'rolls'],
        options: [
          { id: 'c-fries', productId: 'snacks-fries', sizeKey: 'M', name: 'Картофель Фри M', meta: '150 г', icon: '🍟', extra: 0 },
          { id: 'c-nuggets', productId: 'snacks-nuggets', sizeKey: '6', name: 'Наггетсы 6 шт', meta: '130 г', icon: '🍗', extra: 39 },
          { id: 'c-cheese-sticks', productId: 'snacks-cheese', sizeKey: '5', name: 'Сырные палочки 5 шт', meta: '145 г', icon: '🧀', extra: 59 }
        ]
      },
      {
        id: 'drink',
        title: '3. Напиток 0.4 л',
        catalogCategories: ['bubble', 'coffee'],
        options: [
          { id: 'c-cola', productId: 'coffee-cappuccino', sizeKey: '0.4', name: 'Капучино 0.4 л', meta: '400 мл', icon: '☕', extra: 0 },
          { id: 'c-latte', productId: 'coffee-latte', sizeKey: '0.4', name: 'Латте на зерне 0.4', meta: '400 мл', icon: '🥛', extra: 39 },
          { id: 'c-bubble', productId: 'bubble-mango', sizeKey: '0.4', name: 'Bubble Juice Манго', meta: '400 мл', icon: '🧋', extra: 69 }
        ]
      }
    ];
  },

  getCatalogMatch: function(opt) {
    if (!opt || !opt.productId || !window.KioskData || !Array.isArray(window.KioskData.PRODUCTS)) return null;
    var list = window.KioskData.PRODUCTS;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === opt.productId) {
        var prod = list[i];
        var sz = null;
        if (Array.isArray(prod.sizes) && prod.sizes.length) {
          for (var s = 0; s < prod.sizes.length; s++) {
            if (opt.sizeKey && prod.sizes[s] && prod.sizes[s].key === opt.sizeKey) {
              sz = prod.sizes[s];
              break;
            }
          }
          if (!sz) sz = prod.sizes[0];
        }
        return { prod: prod, size: sz };
      }
    }
    return null;
  },

  resolveOptArt: function(opt, match) {
    var im = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
    var sz = match && match.size;
    var prod = match && match.prod;
    var rawSrc = (sz && (sz.img || sz.sizeImg)) || '';
    if (rawSrc && rawSrc.indexOf('shaurma-mushroom-alpha.png') !== -1 && im['shaurma-mushroom-alpha']) {
      rawSrc = im['shaurma-mushroom-alpha'];
    } else if (rawSrc) {
      var mCup = rawSrc.match(/cup-cappuccino-(03|04|05)\.png/);
      if (mCup && im['cup-cappuccino-' + mCup[1]]) rawSrc = im['cup-cappuccino-' + mCup[1]];
    }
    return {
      imgSrc: rawSrc,
      icon: (opt && opt.icon) || (prod && prod.svgType === 'burger' ? '🍔' : '🍽')
    };
  },

  getSlots: function() {
    var rawSlots = (window.KioskData && Array.isArray(window.KioskData.COMBO_SLOTS) && window.KioskData.COMBO_SLOTS.length)
      ? window.KioskData.COMBO_SLOTS
      : this.getDefaultSlots();

    var self = this;
    return rawSlots.map(function(slot, idx) {
      var safeSlot = {
        id: slot.id || ('slot-' + idx),
        title: slot.title || ('Слот ' + (idx + 1)),
        catalogCategories: Array.isArray(slot.catalogCategories) ? slot.catalogCategories : null,
        options: Array.isArray(slot.options) ? slot.options.slice() : []
      };
      if (self._slotExpanded && self._slotExpanded[safeSlot.id] && safeSlot.catalogCategories && window.KioskData && Array.isArray(window.KioskData.PRODUCTS)) {
        var existingProdIds = {};
        safeSlot.options.forEach(function(o) { if (o && o.productId) existingProdIds[o.productId] = true; });
        window.KioskData.PRODUCTS.forEach(function(p) {
          if (!p || p.isCombo || existingProdIds[p.id]) return;
          if (safeSlot.catalogCategories.indexOf(p.category) === -1) return;
          var sz = Array.isArray(p.sizes) && p.sizes.length
            ? (p.sizes.find(function(s) { return s.key === p.defaultSize; }) || p.sizes[0])
            : null;
          var extraPrice = sz && sz.price > 300 ? Math.min(89, Math.round((sz.price - 299) * 0.7)) : (sz && sz.price > 170 ? 39 : 0);
          safeSlot.options.push({
            id: 'cat-' + safeSlot.id + '-' + p.id,
            productId: p.id,
            sizeKey: sz ? sz.key : null,
            name: p.name + (sz ? (' ' + sz.key) : ''),
            icon: p.svgType === 'burger' ? '🍔' : (p.svgType === 'drink' ? '🧋' : (p.svgType === 'snacks' ? '🍟' : '🌯')),
            extra: Math.max(0, extraPrice)
          });
        });
      }
      return safeSlot;
    });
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
    if (cartItem && cartItem.comboTweaks) {
      this._slotTweaks = JSON.parse(JSON.stringify(cartItem.comboTweaks));
    }
    this._qty = Math.max(1, (cartItem && cartItem.qty) || 1);
    this._inspected = null;
    this.render();
  },

  resetSelection: function() {
    var slots = this.getSlots();
    this._selected = {};
    this._slotTweaks = {};
    this._inspected = null;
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
      if (!opt && slot.options.length) {
        opt = slot.options[0];
        this._selected[slot.id] = opt.id;
      }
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

  getInspectedEntry: function(chosen) {
    var slots = this.getSlots();
    if (this._inspected) {
      for (var i = 0; i < slots.length; i++) {
        if (slots[i].id === this._inspected.slotId) {
          for (var j = 0; j < slots[i].options.length; j++) {
            if (slots[i].options[j].id === this._inspected.optId) {
              return { slot: slots[i], option: slots[i].options[j], isHover: true };
            }
          }
        }
      }
    }
    return chosen.length ? { slot: chosen[0].slot, option: chosen[0].option, isHover: false } : null;
  },

  renderInspectBox: function(chosen) {
    var box = document.getElementById('combo-inspect-card');
    if (!box) return;
    var entry = this.getInspectedEntry(chosen);
    if (!entry) return;

    var match = this.getCatalogMatch(entry.option);
    var art = this.resolveOptArt(entry.option, match);
    var sz = match && match.size;
    var prod = match && match.prod;

    var title = (prod && prod.name) ? prod.name : entry.option.name;
    var desc = (prod && prod.desc)
      ? prod.desc
      : 'Позиция из меню «Это база» — входит в комбо-набор с автоматическим пересчётом выгоды.';
    var specsParts = [];
    if (sz && sz.weight) specsParts.push(sz.weight);
    if (sz && sz.kcal) specsParts.push(sz.kcal);
    if (entry.option.extra > 0) specsParts.push('+' + entry.option.extra + ' ₽');
    else specsParts.push('в базе');

    var visClass = 'combo-inspect-visual' + (this._photoFramed ? ' photo-mode-bg' : '');
    var artHtml = art.imgSrc
      ? ('<img src="' + art.imgSrc + '" alt="' + title + '" onerror="this.remove();" />')
      : ('<span>' + art.icon + '</span>');

    box.innerHTML =
      '<div class="' + visClass + '">' + artHtml + '</div>' +
      '<div class="combo-inspect-body">' +
        '<div class="combo-inspect-top">' +
          '<div class="combo-inspect-title">' + (entry.isHover ? '🔍 ' : '✓ ') + title + '</div>' +
          '<span class="combo-inspect-specs">' + specsParts.join(' · ') + '</span>' +
        '</div>' +
        '<div class="combo-inspect-desc">' + desc + '</div>' +
      '</div>';
  },

  render: function() {
    var self = this;
    var root = this.ensureScreenElement();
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
        '<div class="combo-tray-item' + (self._lastPoppedSlot === entry.slot.id ? ' tray-pop' : '') + '" data-jump-slot="combo-slot-' + entry.slot.id + '">' +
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
        var match = self.getCatalogMatch(opt);
        var art = self.resolveOptArt(opt, match);
        var sz = match && match.size;
        var metaLine = opt.meta || (sz ? (sz.weight + (sz.kcal ? ' · ' + sz.kcal : '')) : '');
        var thumbCls = 'combo-opt-thumb' + (self._photoFramed ? ' photo-mode-bg' : '');
        var thumbInner = art.imgSrc
          ? ('<img src="' + art.imgSrc + '" alt="' + opt.name + '" onerror="this.parentElement.textContent='' + art.icon + '';" />')
          : art.icon;

        return (
          '<div class="combo-opt' + (isSel ? ' selected' : '') + '" data-slot="' + slot.id + '" data-opt="' + opt.id + '">' +
            '<button type="button" class="combo-opt-info-btn" data-inspect-slot="' + slot.id + '" data-inspect-opt="' + opt.id + '" title="Состав и КБЖУ">i</button>' +
            '<span class="combo-opt-check">✓</span>' +
            '<div class="' + thumbCls + '">' + thumbInner + '</div>' +
            '<div class="combo-opt-name">' + opt.name + '</div>' +
            (metaLine ? ('<div class="combo-opt-meta">' + metaLine + '</div>') : '') +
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
            '<div style="display:flex; align-items:center; gap:10px;">' +
              '<span style="font-size:17px; color:var(--muted); font-weight:700;">Выберите 1 из ' + slot.options.length + '</span>' +
              (slot.catalogCategories ? ('<button type="button" class="combo-more-catalog-btn" data-expand-slot="' + slot.id + '">' + (self._slotExpanded[slot.id] ? 'Свернуть ▲' : '+ Из каталога ⌄') + '</button>') : '') +
            '</div>' +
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
          '<p>Соберите набор из 3 позиций — наведите или нажмите «i» для состава и КБЖУ</p>' +
        '</div>' +
        '<div class="combo-header-actions">' +
          '<button type="button" class="combo-photo-toggle" id="combo-photo-mode-btn">' + (this._photoFramed ? '🖼 Фото-рамка' : '✨ Альфа') + '</button>' +
          '<button class="card-back-btn" id="combo-back-btn" style="background:rgba(255,255,255,0.14); color:#fff; border-color:rgba(255,255,255,0.2);">' + (isEditing ? '← В корзину' : '← В меню') + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="combo-showcase">' +
        '<div class="combo-showcase-top">' +
          '<span class="combo-showcase-label">Ваш набор сейчас</span>' +
          '<span class="combo-showcase-saving' + (self._lastPoppedSlot ? ' saving-pop' : '') + '">Экономия ' + savedRub + ' ₽</span>' +
        '</div>' +
        '<div class="combo-tray-row">' + trayHtml + '</div>' +
      '</div>' +

      '<div class="combo-inspect-card" id="combo-inspect-card"></div>' +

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

    this.renderInspectBox(chosen);
    this.bindEvents(root, chosen);
    this._lastPoppedSlot = null;
  },

  bindEvents: function(root, chosen) {
    var self = this;

    var expSlotBtns = root.querySelectorAll('[data-expand-slot]');
    for (var es = 0; es < expSlotBtns.length; es++) {
      expSlotBtns[es].addEventListener('click', function() {
        var sid = this.getAttribute('data-expand-slot');
        self._slotExpanded[sid] = !self._slotExpanded[sid];
        self.render();
      });
    }

    var photoBtn = root.querySelector('#combo-photo-mode-btn');
    if (photoBtn) {
      photoBtn.addEventListener('click', function() {
        self._photoFramed = !self._photoFramed;
        self.render();
      });
    }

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

    var infoBtns = root.querySelectorAll('[data-inspect-opt]');
    for (var ib = 0; ib < infoBtns.length; ib++) {
      infoBtns[ib].addEventListener('click', function(ev) {
        ev.stopPropagation();
        self._inspected = {
          slotId: this.getAttribute('data-inspect-slot'),
          optId: this.getAttribute('data-inspect-opt')
        };
        self.renderInspectBox(self.getSelectedOptions());
      });
    }

    var optEls = root.querySelectorAll('.combo-opt');
    for (var i = 0; i < optEls.length; i++) {
      optEls[i].addEventListener('mouseenter', function() {
        self._inspected = {
          slotId: this.getAttribute('data-slot'),
          optId: this.getAttribute('data-opt')
        };
        self.renderInspectBox(self.getSelectedOptions());
      });
      optEls[i].addEventListener('mouseleave', function() {
        self._inspected = null;
        self.renderInspectBox(self.getSelectedOptions());
      });
      optEls[i].addEventListener('click', function() {
        var slotId = this.getAttribute('data-slot');
        var optId = this.getAttribute('data-opt');
        self._selected[slotId] = optId;
        self._lastPoppedSlot = slotId;
        self._inspected = { slotId: slotId, optId: optId };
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
        var chosenList = self.getSelectedOptions();
        var slots = self.getSlots();
        var unitPrice = self.calcUnitPrice();
        var modsList = chosenList.map(function(c) { return c.option.name; });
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

        var st = window.Kiosk.state || {};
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

        if (window.Kiosk.animateFlyToCart) {
          var showcaseEl = document.querySelector('.combo-showcase') || addBtn;
          window.Kiosk.animateFlyToCart(showcaseEl, { icon: '🎁' });
        }

        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        if (window.Kiosk.showToast) window.Kiosk.showToast('Комбо «Это База» добавлено в заказ');
        self.resetSelection();
        window.Kiosk.router.go('catalog');
      });
    }
  }
};
