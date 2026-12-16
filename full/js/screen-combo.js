window.Kiosk = window.Kiosk || {};

window.Kiosk.combo = {
  _basePrice: 499,
  _oldPrice: 660,
  _selected: {},
  _lastSnappedSlot: null,
  _modalItem: null,
  _qty: 1,

  getOptionIconSrc: function(opt) {
    if (!opt || !opt.img) return '';
    var im = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
    var baseName = opt.img.split('/').pop().replace(/\.png$/i, '');
    return im['combo-icon:' + baseName] || opt.img;
  },

  renderIconVisual: function(opt, clsName) {
    var src = this.getOptionIconSrc(opt);
    var fb = (opt && opt.icon) || '🍽';
    if (!src) {
      return '<div class="' + clsName + '">' + fb + '</div>';
    }
    return '<div class="' + clsName + '"><img src="' + src + '" alt="' + (opt.name || '') + '" style="width:100%;height:100%;object-fit:contain;pointer-events:none;" onerror="this.style.display=\'none\';this.parentNode.textContent=\'' + fb + '\';" /></div>';
  },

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

  escapeAttr: function(str) {
    return String(str || '').split('&').join('&amp;').split('"').join('&quot;').split('<').join('&lt;').split('>').join('&gt;');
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
          { id: 'c-sh-classic', productId: 'shaurma-classic', sizeKey: 'XL', name: 'Шаурма Классик XL', icon: '🌯', extra: 0 },
          { id: 'c-sh-mush', productId: 'shaurma-mushroom', sizeKey: 'XL', name: 'Грибная Шаурма XL', icon: '🍄', extra: 49 },
          { id: 'c-bg-smash', productId: 'burger-smash-mush', sizeKey: 'M', name: 'Smash Бургер Грибной', icon: '🍔', extra: 69 }
        ]
      },
      {
        id: 'snack',
        title: '2. Закуска',
        options: [
          { id: 'c-fries', productId: 'snacks-fries', sizeKey: 'M', name: 'Картофель Фри M', icon: '🍟', extra: 0 },
          { id: 'c-nuggets', productId: 'snacks-nuggets', sizeKey: '6', name: 'Наггетсы 6 шт', icon: '🍗', extra: 39 },
          { id: 'c-cheese-sticks', productId: 'snacks-cheese', sizeKey: '5', name: 'Сырные палочки 5 шт', icon: '🧀', extra: 59 }
        ]
      },
      {
        id: 'drink',
        title: '3. Напиток 0.4 л',
        options: [
          { id: 'c-cola', productId: 'coffee-cappuccino', sizeKey: '0.4', name: 'Капучино 0.4 л', icon: '☕', extra: 0 },
          { id: 'c-latte', productId: 'coffee-latte', sizeKey: '0.4', name: 'Латте на зерне 0.4', icon: '🥛', extra: 39 },
          { id: 'c-bubble', productId: 'bubble-mango', sizeKey: '0.4', name: 'Bubble Juice Манго', icon: '🧋', extra: 69 }
        ]
      }
    ];
  },

  findCatalogInfo: function(opt) {
    if (!opt || !window.KioskData || !Array.isArray(window.KioskData.PRODUCTS)) return null;
    var products = window.KioskData.PRODUCTS;
    if (opt.productId) {
      for (var i = 0; i < products.length; i++) {
        var prod = products[i];
        if (prod && prod.id === opt.productId) {
          var sz = null;
          if (Array.isArray(prod.sizes) && prod.sizes.length) {
            for (var s = 0; s < prod.sizes.length; s++) {
              if (opt.sizeKey && prod.sizes[s].key === opt.sizeKey) {
                sz = prod.sizes[s];
                break;
              }
            }
            if (!sz) sz = prod.sizes[0];
          }
          return { prod: prod, size: sz };
        }
      }
    }
    var low = (opt.name || '').toLowerCase();
    for (var k = 0; k < products.length; k++) {
      var p2 = products[k];
      if (!p2 || !p2.name) continue;
      var pLow = p2.name.toLowerCase();
      if (low.indexOf(pLow) !== -1 || pLow.indexOf(low.split(' ')[0]) !== -1) {
        var sz2 = (Array.isArray(p2.sizes) && p2.sizes.length) ? p2.sizes[0] : null;
        return { prod: p2, size: sz2 };
      }
    }
    return null;
  },

  animateOptionToTray: function(srcEl, slotId, iconText) {
    try {
      var traySlot = document.querySelector('.combo-tray-slot[data-jump-slot="combo-slot-' + slotId + '"]');
      if (!srcEl || !traySlot || !srcEl.getBoundingClientRect || !traySlot.getBoundingClientRect) return;
      var sr = srcEl.getBoundingClientRect();
      var tr = traySlot.getBoundingClientRect();
      if (!sr.width || !tr.width) return;

      var chip = document.createElement('div');
      chip.className = 'combo-tray-fly-chip';
      if (iconText && iconText.indexOf('data:image/') === 0 || (iconText && iconText.indexOf('/') !== -1)) {
        chip.innerHTML = '<img src="' + iconText + '" alt="" style="width:100%;height:100%;object-fit:contain;" />';
      } else {
        chip.textContent = iconText || '🍽';
      }
      chip.style.left = (sr.left + sr.width / 2) + 'px';
      chip.style.top = (sr.top + sr.height / 2) + 'px';
      document.body.appendChild(chip);

      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          chip.style.left = (tr.left + tr.width / 2) + 'px';
          chip.style.top = (tr.top + tr.height / 2) + 'px';
          chip.style.transform = 'translate(-50%, -50%) scale(0.45)';
          chip.style.opacity = '0.15';
        });
      });

      setTimeout(function() {
        if (chip.parentNode) chip.parentNode.removeChild(chip);
      }, 450);
    } catch (e) {}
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
    this._lastSnappedSlot = null;
    this._modalItem = null;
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

  openInfoModal: function(slotId, optId) {
    var slots = this.getSlots();
    for (var i = 0; i < slots.length; i++) {
      if (slots[i].id === slotId) {
        for (var j = 0; j < slots[i].options.length; j++) {
          if (slots[i].options[j].id === optId) {
            this._modalItem = { slot: slots[i], option: slots[i].options[j] };
            this.renderModal();
            return;
          }
        }
      }
    }
  },

  closeInfoModal: function() {
    this._modalItem = null;
    var bd = document.getElementById('combo-info-backdrop');
    if (bd) bd.classList.add('hidden');
  },

  renderModal: function() {
    var bd = document.getElementById('combo-info-backdrop');
    if (!bd) return;
    if (!this._modalItem) {
      bd.classList.add('hidden');
      return;
    }
    var opt = this._modalItem.option;
    var slotId = this._modalItem.slot.id;
    var info = this.findCatalogInfo(opt);
    var prod = info && info.prod;
    var sz = info && info.size;

    var title = (prod && prod.name) ? prod.name : opt.name;
    var desc = (prod && prod.desc)
      ? prod.desc
      : 'Блюдо из каталога «Это база», доступное в составе комбо-набора.';
    var pills = [];
    if (sz && sz.weight) pills.push('Вес: ' + sz.weight);
    if (sz && sz.kcal) pills.push(sz.kcal);
    pills.push(opt.extra > 0 ? ('Доплата в комбо: +' + opt.extra + ' ₽') : 'Входит в базовую цену комбо');

    bd.innerHTML =
      '<div class="combo-info-modal">' +
        '<div class="combo-info-head">' +
          (function(){ var s = self.getOptionIconSrc(opt); return '<h3 class="combo-info-title" style="display:flex;align-items:center;gap:12px;">' + (s ? ('<img src="' + s + '" alt="" style="width:48px;height:48px;object-fit:contain;" />') : ('<span>' + (opt.icon || '🍽') + '</span>')) + '<span>' + title + '</span></h3>'; })() +
          '<button type="button" class="combo-info-close" id="combo-info-close-btn">✕</button>' +
        '</div>' +
        '<div class="combo-info-pills">' +
          pills.map(function(p) { return '<span class="combo-info-pill">' + p + '</span>'; }).join('') +
        '</div>' +
        '<p class="combo-info-desc">' + desc + '</p>' +
        '<div class="combo-info-actions">' +
          '<button type="button" class="add-to-cart-btn" id="combo-info-select-btn" style="max-width:300px; padding:14px 20px; font-size:19px;">' +
            '<span>Выбрать в слот</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    bd.classList.remove('hidden');

    var self = this;
    var closeBtn = document.getElementById('combo-info-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', function() { self.closeInfoModal(); });
    }
    bd.addEventListener('click', function(ev) {
      if (ev.target === bd) self.closeInfoModal();
    });
    var selectBtn = document.getElementById('combo-info-select-btn');
    if (selectBtn) {
      selectBtn.addEventListener('click', function() {
        self._selected[slotId] = opt.id;
        self._lastSnappedSlot = slotId;
        self._modalItem = null;
        self.render();
      });
    }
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

    var trayHtml = chosen.map(function(entry, idx) {
      var cleanSlot = entry.slot.title.replace(/^\d+\.\s*/, '');
      var popCls = self._lastSnappedSlot === entry.slot.id ? ' popped' : '';
      return (
        '<div class="combo-tray-slot' + popCls + '" data-jump-slot="combo-slot-' + entry.slot.id + '">' +
          self.renderIconVisual(entry.option, 'combo-tray-ico') +
          '<div class="combo-tray-meta">' +
            '<div class="combo-tray-step">Слот ' + (idx + 1) + ' · ' + cleanSlot + '</div>' +
            '<div class="combo-tray-val">' + entry.option.name + '</div>' +
          '</div>' +
        '</div>'
      );
    }).join('');

    var slotsHtml = slots.map(function(slot, idx) {
      var cleanTitle = slot.title.replace(/^\d+\.\s*/, '');
      var chosenId = self._selected[slot.id];
      var optsHtml = slot.options.map(function(opt) {
        var isSel = opt.id === chosenId;
        var extraText = opt.extra > 0 ? ('+' + opt.extra + ' ₽') : 'Входит в комбо';
        var info = self.findCatalogInfo(opt);
        var hoverTitle = (info && info.prod && info.prod.desc)
          ? (opt.name + ' — ' + info.prod.desc + (info.size && info.size.weight ? (' (' + info.size.weight + ')') : ''))
          : opt.name;

        return (
          '<div class="combo-opt' + (isSel ? ' selected' : '') + '" data-slot="' + slot.id + '" data-opt="' + opt.id + '" title="' + self.escapeAttr(hoverTitle) + '">' +
            '<button type="button" class="combo-opt-info-btn" data-info-slot="' + slot.id + '" data-info-opt="' + opt.id + '" aria-label="Подробнее о блюде">i</button>' +
            self.renderIconVisual(opt, 'combo-opt-ico') +
            '<div class="combo-opt-name">' + opt.name + '</div>' +
            '<div class="combo-opt-extra' + (opt.extra > 0 ? ' paid' : '') + '">' + extraText + '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="combo-slot" id="combo-slot-' + slot.id + '">' +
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
          '<p>Набор из iiko: выберите позиции в слотах, наведите или нажмите «i» для описания</p>' +
        '</div>' +
        '<button class="card-back-btn" id="combo-back-btn" style="background:rgba(255,255,255,0.14); color:#fff; border-color:rgba(255,255,255,0.2);">' + (isEditing ? '← В корзину' : '← В меню') + '</button>' +
      '</div>' +

      '<div class="combo-top-tray">' + trayHtml + '</div>' +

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
      '</div>' +

      '<div class="combo-info-modal-backdrop hidden" id="combo-info-backdrop"></div>';

    this._lastSnappedSlot = null;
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
        var el = document.getElementById(this.getAttribute('data-jump-slot'));
        if (el && el.scrollIntoView) {
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    var infoBtns = root.querySelectorAll('[data-info-opt]');
    for (var ib = 0; ib < infoBtns.length; ib++) {
      infoBtns[ib].addEventListener('click', function(ev) {
        ev.stopPropagation();
        self.openInfoModal(this.getAttribute('data-info-slot'), this.getAttribute('data-info-opt'));
      });
    }

    var optEls = root.querySelectorAll('.combo-opt');
    for (var i = 0; i < optEls.length; i++) {
      optEls[i].addEventListener('click', function() {
        var slotId = this.getAttribute('data-slot');
        var optId = this.getAttribute('data-opt');
        var optObj = null;
        var allSlots = self.getSlots();
        for (var s = 0; s < allSlots.length; s++) {
          if (allSlots[s].id === slotId) {
            for (var k = 0; k < allSlots[s].options.length; k++) {
              if (allSlots[s].options[k].id === optId) { optObj = allSlots[s].options[k]; break; }
            }
          }
        }
        var icoText = (optObj && self.getOptionIconSrc(optObj)) || (optObj && optObj.icon) || '🍽';
        self.animateOptionToTray(this, slotId, icoText);
        self._selected[slotId] = optId;
        self._lastSnappedSlot = slotId;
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