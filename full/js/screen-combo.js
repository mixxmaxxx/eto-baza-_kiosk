window.Kiosk = window.Kiosk || {};

window.Kiosk.combo = {
  _basePrice: 499,
  _oldPrice: 660,
  _selected: {},
  _lastLandedSlot: null,
  _focusedSlotId: null,
  _modalItem: null,
  _sheetTop: 558,
  _qty: 1,

  getOptionIconSrc: function(opt) {
    if (!opt || !opt.img) return '';
    var im = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
    var baseName = opt.img.split('/').pop().replace(/\.png$/i, '');
    return im['combo-icon:' + baseName] || opt.img;
  },

  escapeAttr: function(str) {
    return String(str || '')
      .split('&').join('&amp;')
      .split('"').join('&quot;')
      .split('<').join('&lt;')
      .split('>').join('&gt;');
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

  getSlots: function() {
    if (window.KioskData && Array.isArray(window.KioskData.COMBO_SLOTS) && window.KioskData.COMBO_SLOTS.length) {
      return window.KioskData.COMBO_SLOTS;
    }
    return [
      {
        id: 'main',
        title: '1. Основное блюдо',
        options: [
          { id: 'c-noodle-cream', productId: 'bento-mushroom', name: 'Лапша сливочная с яйцом и лаймом', img: 'assets/img/combo-icons/noodle-cream-1.png', icon: '🍜', extra: 0 },
          { id: 'c-noodle-spicy', productId: 'bento-teriyaki', name: 'Лапша пряная с бульоном и лаймом', img: 'assets/img/combo-icons/noodle-spicy-2.png', icon: '🍲', extra: 39 },
          { id: 'c-burger-smash', productId: 'burger-smash-mush', name: 'Smash Бургер с сыром и огурцами', img: 'assets/img/combo-icons/burger-smash-classic.png', icon: '🍔', extra: 69 }
        ]
      },
      {
        id: 'snack',
        title: '2. Закуска',
        options: [
          { id: 'c-fries-sauce', productId: 'snacks-fries', name: 'Картофель фри с соусом', img: 'assets/img/combo-icons/fries-sauce.png', icon: '🍟', extra: 0 },
          { id: 'c-strips-chili', productId: 'snacks-nuggets', name: 'Стрипсы с соусом свит-чили', img: 'assets/img/combo-icons/strips-sweet-chili.png', icon: '🍗', extra: 39 },
          { id: 'c-pickles-sesame', productId: 'snacks-cheese', name: 'Огурчики с кунжутом и чили', img: 'assets/img/combo-icons/pickles-sesame.png', icon: '🥒', extra: 19 }
        ]
      },
      {
        id: 'sweet',
        title: '3. Выпечка и десерт',
        options: [
          { id: 'c-muffin-choco', productId: 'dessert-donut', name: 'Маффин шоколадный', img: 'assets/img/combo-icons/muffin-choco.png', icon: '🧁', extra: 0 },
          { id: 'c-rondel-choco', productId: 'dessert-cheesecake', name: 'Рондель ассорти (шоколад)', img: 'assets/img/combo-icons/rondel-choco.png', icon: '🥐', extra: 29 },
          { id: 'c-tartlet-nut', productId: 'dessert-donut', name: 'Тарталетка карамельно-ореховая', img: 'assets/img/combo-icons/tartlet-caramel-nut.png', icon: '🥧', extra: 39 }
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
    return null;
  },

  animateOptionToTray: function(srcEl, slotId, optObj) {
    try {
      var trayDish = document.querySelector('.combo-tray-dish[data-tray-slot="' + slotId + '"]') ||
                     document.getElementById('combo-tray-carousel');
      if (!srcEl || !trayDish || !srcEl.getBoundingClientRect || !trayDish.getBoundingClientRect) return;
      var sr = srcEl.getBoundingClientRect();
      var tr = trayDish.getBoundingClientRect();
      if (!sr.width || !tr.width) return;

      var card = document.createElement('div');
      card.className = 'combo-tray-fly-card';
      var imgSrc = this.getOptionIconSrc(optObj);
      var fb = (optObj && optObj.icon) || '🍽';
      if (imgSrc) {
        card.innerHTML = '<img src="' + imgSrc + '" alt="" onerror="this.style.display=\'none\';this.parentNode.textContent=\'' + fb + '\';" />';
      } else {
        card.textContent = fb;
      }

      card.style.left = (sr.left + sr.width / 2) + 'px';
      card.style.top = (sr.top + sr.height / 2) + 'px';
      document.body.appendChild(card);

      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          card.style.left = (tr.left + tr.width / 2) + 'px';
          card.style.top = (tr.top + tr.height / 2) + 'px';
          card.style.transform = 'translate(-50%, -50%) scale(0.86) rotate(-4deg)';
          card.style.opacity = '0.18';
        });
      });

      setTimeout(function() {
        if (card.parentNode) card.parentNode.removeChild(card);
      }, 500);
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
    this._lastLandedSlot = null;
    this._focusedSlotId = slots.length ? slots[0].id : null;
    this._modalItem = null;
    this._sheetTop = 558;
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

  openInfoModal: function(slotId, optId, anchorEl) {
    var slots = this.getSlots();
    for (var i = 0; i < slots.length; i++) {
      if (slots[i].id === slotId) {
        for (var j = 0; j < slots[i].options.length; j++) {
          if (slots[i].options[j].id === optId) {
            this._modalItem = { slot: slots[i], option: slots[i].options[j], anchorEl: anchorEl || null };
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
    var anchorEl = this._modalItem.anchorEl;
    var info = this.findCatalogInfo(opt);
    var prod = info && info.prod;
    var sz = info && info.size;
    var imgSrc = this.getOptionIconSrc(opt);

    var title = opt.name || (prod && prod.name) || 'Позиция набора';
    var desc = opt.desc || (prod && prod.desc) || 'Блюдо из каталога «Это база», входящее в состав комбо-набора.';
    var pills = [];
    if (sz && sz.weight && !(window.Kiosk.state && window.Kiosk.state.demoHideWeight)) {
      pills.push('Вес: ' + sz.weight);
    }
    if (sz && sz.kcal) pills.push(sz.kcal);
    pills.push(opt.extra > 0 ? ('Доплата: +' + opt.extra + ' ₽') : 'Входит в базу комбо');

    var iconHtml = imgSrc
      ? ('<img src="' + imgSrc + '" alt="" style="width:78px;height:78px;object-fit:contain;flex-shrink:0;filter:drop-shadow(0 10px 14px rgba(0,0,0,0.4));" />')
      : ('<span style="font-size:48px;flex-shrink:0;">' + (opt.icon || '🍽') + '</span>');

    bd.innerHTML =
      '<div class="combo-info-modal" id="combo-info-card">' +
        '<div class="combo-info-head">' +
          '<div style="display:flex;align-items:center;gap:14px;min-width:0;">' +
            iconHtml +
            '<h3 class="combo-info-title">' + title + '</h3>' +
          '</div>' +
          '<button type="button" class="combo-info-close" id="combo-info-close-btn" title="Закрыть">✕</button>' +
        '</div>' +
        '<div class="combo-info-pills">' +
          pills.map(function(p) { return '<span class="combo-info-pill">' + p + '</span>'; }).join('') +
        '</div>' +
        '<p class="combo-info-desc">' + desc + '</p>' +
        '<div class="combo-info-actions">' +
          '<span class="combo-info-hint">Нажмите мимо карточки, чтобы закрыть</span>' +
          '<button type="button" class="add-to-cart-btn" id="combo-info-select-btn" style="max-width:290px; height:58px; font-size:19px; padding:0 22px; border-radius:18px;">' +
            '<span>Выбрать в слот</span>' +
            '<span>' + (opt.extra > 0 ? ('+' + opt.extra + ' ₽') : '0 ₽') + '</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    bd.classList.remove('hidden');

    var self = this;
    var closeBtn = document.getElementById('combo-info-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', function() { self.closeInfoModal(); });
    bd.onclick = function(ev) {
      if (ev.target === bd) self.closeInfoModal();
    };
    var selectBtn = document.getElementById('combo-info-select-btn');
    if (selectBtn) {
      selectBtn.addEventListener('click', function() {
        var sourceCard = anchorEl || document.getElementById('combo-info-card');
        if (sourceCard) self.animateOptionToTray(sourceCard, slotId, opt);
        self._selected[slotId] = opt.id;
        self._lastLandedSlot = slotId;
        self._focusedSlotId = slotId;
        self._modalItem = null;
        self.render();
      });
    }
  },

  applySheetTop: function(topPx) {
    var clamped = Math.max(220, Math.min(620, Math.round(topPx)));
    this._sheetTop = clamped;
    var root = document.getElementById('screen-combo');
    var sheet = document.getElementById('combo-glass-sheet');
    if (sheet) sheet.style.top = clamped + 'px';
    if (root) root.classList.toggle('sheet-expanded', clamped < 430);
  },

  render: function() {
    var self = this;
    var root = this.ensureScreenElement();
    if (!root) return;

    var st = window.Kiosk.state || {};
    var isLight = st.glassTheme === 'light';
    root.classList.add('combo-screen');
    root.classList.toggle('theme-light', isLight);
    root.classList.toggle('sheet-expanded', this._sheetTop < 430);

    if (window.Kiosk.card && typeof window.Kiosk.card.applyGlassParams === 'function') {
      window.Kiosk.card.applyGlassParams();
    }

    var slots = this.getSlots();
    var chosen = this.getSelectedOptions();
    var isEditing = (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0 && st.cart && st.cart[st.editingCartIndex]);
    var unitPrice = this.calcUnitPrice();
    var totalPrice = unitPrice * this._qty;
    var extraSum = unitPrice - this._basePrice;
    var savedRub = Math.max(0, (this._oldPrice - unitPrice) * this._qty);

    // СЛОЙ 1: Крупные блюда с наслоением на подносе и каруселью
    var trayDishesHtml = chosen.map(function(entry, idx) {
      var imgSrc = self.getOptionIconSrc(entry.option);
      var fb = entry.option.icon || '🍽';
      var isFocused = self._focusedSlotId === entry.slot.id;
      var isLanded = self._lastLandedSlot === entry.slot.id;
      var cls = 'combo-tray-dish' + (isFocused ? ' focused' : '') + (isLanded ? ' dish-landed' : '');
      var artHtml = imgSrc
        ? ('<img src="' + imgSrc + '" alt="' + self.escapeAttr(entry.option.name) + '" onerror="this.style.display=\'none\';this.parentNode.textContent=\'' + fb + '\';" />')
        : fb;

      return (
        '<div class="' + cls + '" data-slot-idx="' + idx + '" data-tray-slot="' + entry.slot.id + '" title="Нажмите, чтобы перейти к слоту">' +
          '<div class="combo-tray-dish-shadow"></div>' +
          '<div class="combo-tray-dish-art">' + artHtml + '</div>' +
          '<div class="combo-tray-dish-tag">' + (idx + 1) + ' · ' + entry.option.name + '</div>' +
        '</div>'
      );
    }).join('');

    // Чипы выбранных позиций в шапке стеклянной шторки
    var slotPillsHtml = chosen.map(function(entry, idx) {
      var imgSrc = self.getOptionIconSrc(entry.option);
      var isFocused = self._focusedSlotId === entry.slot.id;
      var miniArt = imgSrc
        ? ('<img src="' + imgSrc + '" alt="" />')
        : ('<span>' + (entry.option.icon || '🍽') + '</span>');
      return (
        '<button type="button" class="combo-slot-pill' + (isFocused ? ' active' : '') + '" data-jump-slot="combo-slot-' + entry.slot.id + '" data-focus-slot="' + entry.slot.id + '">' +
          miniArt +
          '<span>' + (idx + 1) + '. ' + entry.option.name + '</span>' +
        '</button>'
      );
    }).join('');

    // СЛОЙ 2: Слоты внутри матовой стеклянной шторки — выглядят как модификаторы в карточке товара (.mod-card)
    var slotsHtml = slots.map(function(slot, idx) {
      var cleanTitle = slot.title.replace(/^\d+\.\s*/, '');
      var chosenId = self._selected[slot.id];

      var optsHtml = slot.options.map(function(opt) {
        var isSel = opt.id === chosenId;
        var extraText = opt.extra > 0 ? ('+' + opt.extra + ' ₽') : 'Входит в комбо';
        var imgSrc = self.getOptionIconSrc(opt);
        var fb = opt.icon || '🍽';
        var artHtml = imgSrc
          ? ('<img src="' + imgSrc + '" alt="' + self.escapeAttr(opt.name) + '" onerror="this.style.display=\'none\';this.parentNode.textContent=\'' + fb + '\';" />')
          : fb;
        var info = self.findCatalogInfo(opt);
        var descHint = opt.desc || (info && info.prod && info.prod.desc) || opt.name;

        return (
          '<div class="combo-mod-card' + (isSel ? ' selected' : '') + '" data-slot="' + slot.id + '" data-opt="' + opt.id + '" title="' + self.escapeAttr(opt.name + ' — ' + descHint) + '">' +
            '<button type="button" class="combo-opt-info-btn" data-info-slot="' + slot.id + '" data-info-opt="' + opt.id + '" aria-label="Подробнее о блюде">i</button>' +
            '<div class="combo-mod-alpha-art">' + artHtml + '</div>' +
            '<div class="combo-mod-name">' + opt.name + '</div>' +
            '<div class="combo-mod-extra' + (opt.extra > 0 ? ' paid' : '') + '">' + extraText + '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="combo-slot-section" id="combo-slot-' + slot.id + '">' +
          '<div class="combo-slot-heading">' +
            '<div class="combo-slot-heading-left">' +
              '<span class="combo-slot-step-num">' + (idx + 1) + '</span>' +
              '<span>' + cleanTitle + '</span>' +
            '</div>' +
            '<span class="combo-slot-count">Выберите 1 из ' + slot.options.length + '</span>' +
          '</div>' +
          '<div class="combo-mod-grid">' + optsHtml + '</div>' +
        '</div>'
      );
    }).join('');

    root.innerHTML =
      '<div class="combo-top-bar">' +
        '<button class="card-pill-btn" id="combo-back-btn">' + (isEditing ? '← В корзину' : '← В меню') + '</button>' +
        '<div class="combo-top-right">' +
          '<button class="card-pill-btn" id="combo-theme-btn">' + (isLight ? '☀️ Светлое стекло' : '🌙 Тёмное стекло') + '</button>' +
          '<div class="combo-save-badge">ВЫГОДА −25% · ВМЕСТО ' + (this._oldPrice * this._qty) + ' ₽</div>' +
        '</div>' +
      '</div>' +

      '<div class="combo-tray-stage" id="combo-tray-stage">' +
        '<div class="combo-tray-board" id="combo-tray-board">' +
          '<div class="combo-tray-top-meta">' +
            '<div class="combo-tray-caption">🍽 На подносе сейчас (' + chosen.length + ' поз.) — нажмите на блюдо или листайте</div>' +
            '<div class="combo-tray-nav">' +
              '<button type="button" class="combo-tray-arrow" id="combo-tray-prev" title="Листать влево">‹</button>' +
              '<button type="button" class="combo-tray-arrow" id="combo-tray-next" title="Листать вправо">›</button>' +
            '</div>' +
          '</div>' +
          '<div class="combo-tray-carousel' + (chosen.length > 3 ? ' many-items' : '') + '" id="combo-tray-carousel">' +
            trayDishesHtml +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="combo-glass-sheet" id="combo-glass-sheet" style="top:' + this._sheetTop + 'px;">' +
        '<div class="combo-sheet-head">' +
          '<div class="sheet-grabber-hit" id="combo-sheet-grabber" title="Потяните вверх или вниз"><div class="sheet-grabber"></div></div>' +
          '<div class="combo-sheet-title-row">' +
            '<div>' +
              '<h1 class="combo-sheet-title">Комбо «Это База»</h1>' +
              '<div class="combo-sheet-sub">Выберите позиции в слотах — они сразу встают на поднос сверху</div>' +
            '</div>' +
            '<div class="combo-sheet-price-col">' +
              '<div class="combo-sheet-price">' + totalPrice + ' ₽</div>' +
              '<div class="combo-sheet-oldprice">' + (this._oldPrice * this._qty) + ' ₽</div>' +
            '</div>' +
          '</div>' +
          '<div class="combo-slot-pills-row">' + slotPillsHtml + '</div>' +
        '</div>' +

        '<div class="combo-sheet-body scroll-y" id="combo-sheet-scroll">' +
          slotsHtml +
        '</div>' +
      '</div>' +

      '<div class="combo-bottom-dock">' +
        '<div class="dock-summary-row">' +
          '<span>База ' + this._basePrice + ' ₽' + (extraSum > 0 ? (' + выбор ' + extraSum + ' ₽') : '') + ' · <strong>Экономия ' + savedRub + ' ₽</strong></span>' +
          '<span>Итого: <strong>' + totalPrice + ' ₽</strong></span>' +
        '</div>' +
        '<div class="dock-actions-row">' +
          '<div class="qty-stepper">' +
            '<button id="combo-qty-minus">−</button>' +
            '<span id="combo-qty-val">' + this._qty + '</span>' +
            '<button id="combo-qty-plus">+</button>' +
          '</div>' +
          '<button class="add-to-cart-btn" id="combo-add-btn">' +
            '<span>' + (isEditing ? 'Сохранить комбо' : 'Добавить комбо в заказ') + '</span>' +
            '<span>' + totalPrice + ' ₽</span>' +
          '</button>' +
        '</div>' +
      '</div>' +

      '<div class="combo-info-modal-backdrop hidden" id="combo-info-backdrop"></div>';

    this._lastLandedSlot = null;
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

    var themeBtn = root.querySelector('#combo-theme-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', function() {
        var st = window.Kiosk.state || {};
        st.glassTheme = st.glassTheme === 'light' ? 'dark' : 'light';
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        if (window.Kiosk.card && typeof window.Kiosk.card.applyGlassParams === 'function') {
          window.Kiosk.card.applyGlassParams();
        }
        self.render();
      });
    }

    // Карусель подноса влево / вправо
    var carousel = root.querySelector('#combo-tray-carousel');
    var prevBtn = root.querySelector('#combo-tray-prev');
    var nextBtn = root.querySelector('#combo-tray-next');
    if (carousel && prevBtn) {
      prevBtn.addEventListener('click', function() {
        carousel.scrollBy({ left: -280, behavior: 'smooth' });
      });
    }
    if (carousel && nextBtn) {
      nextBtn.addEventListener('click', function() {
        carousel.scrollBy({ left: 280, behavior: 'smooth' });
      });
    }

    // Клик по блюду на подносе — фокус + скролл к его слоту в шторке
    var trayDishes = root.querySelectorAll('[data-tray-slot]');
    for (var td = 0; td < trayDishes.length; td++) {
      trayDishes[td].addEventListener('click', function() {
        var sid = this.getAttribute('data-tray-slot');
        self._focusedSlotId = sid;
        var allDishes = root.querySelectorAll('[data-tray-slot]');
        for (var k = 0; k < allDishes.length; k++) {
          allDishes[k].classList.toggle('focused', allDishes[k].getAttribute('data-tray-slot') === sid);
        }
        var targetSec = document.getElementById('combo-slot-' + sid);
        if (targetSec && targetSec.scrollIntoView) {
          targetSec.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
    }

    // Перетаскивание стеклянной шторки вверх / вниз
    var grabber = root.querySelector('#combo-sheet-grabber');
    var sheetEl = root.querySelector('#combo-glass-sheet');
    if (grabber && sheetEl) {
      var dragging = false;
      var startY = 0;
      var startTop = self._sheetTop;
      var getScaleRatio = function() {
        var rect = sheetEl.getBoundingClientRect();
        return rect.width ? (1080 / rect.width) : 1;
      };
      var onMove = function(ev) {
        if (!dragging) return;
        var clientY = ev.touches ? ev.touches[0].clientY : ev.clientY;
        var dy = (clientY - startY) * getScaleRatio();
        self.applySheetTop(startTop + dy);
      };
      var onUp = function() {
        if (!dragging) return;
        dragging = false;
        sheetEl.classList.remove('dragging');
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseup', onUp);
        window.removeEventListener('touchmove', onMove);
        window.removeEventListener('touchend', onUp);
      };
      var onDown = function(ev) {
        dragging = true;
        startY = ev.touches ? ev.touches[0].clientY : ev.clientY;
        startTop = self._sheetTop;
        sheetEl.classList.add('dragging');
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onUp);
        window.addEventListener('touchmove', onMove, { passive: true });
        window.addEventListener('touchend', onUp);
      };
      grabber.addEventListener('mousedown', onDown);
      grabber.addEventListener('touchstart', onDown, { passive: true });
    }

    var jumpEls = root.querySelectorAll('[data-jump-slot]');
    for (var j = 0; j < jumpEls.length; j++) {
      jumpEls[j].addEventListener('click', function() {
        var sid = this.getAttribute('data-focus-slot');
        if (sid) self._focusedSlotId = sid;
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
        self.openInfoModal(this.getAttribute('data-info-slot'), this.getAttribute('data-info-opt'), this.closest('.combo-mod-card'));
      });
    }

    var optEls = root.querySelectorAll('.combo-mod-card');
    for (var i = 0; i < optEls.length; i++) {
      optEls[i].addEventListener('click', function() {
        var slotId = this.getAttribute('data-slot');
        var optId = this.getAttribute('data-opt');
        var optObj = null;
        var allSlots = self.getSlots();
        for (var s = 0; s < allSlots.length; s++) {
          if (allSlots[s].id === slotId) {
            for (var k = 0; k < allSlots[s].options.length; k++) {
              if (allSlots[s].options[k].id === optId) {
                optObj = allSlots[s].options[k];
                break;
              }
            }
          }
        }
        self.animateOptionToTray(this, slotId, optObj);
        self._selected[slotId] = optId;
        self._lastLandedSlot = slotId;
        self._focusedSlotId = slotId;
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
          sizeLabel: 'Набор (' + chosen.length + ' позиции)',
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
          var firstImg = chosen.length ? self.getOptionIconSrc(chosen[0].option) : '';
          var trayStage = document.getElementById('combo-tray-board') || addBtn;
          window.Kiosk.animateFlyToCart(trayStage, { imgSrc: firstImg, icon: '🎁' });
        }

        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        if (window.Kiosk.showToast) window.Kiosk.showToast('Комбо «Это База» добавлено в заказ');
        self.resetSelection();
        window.Kiosk.router.go('catalog');
      });
    }
  }
};
