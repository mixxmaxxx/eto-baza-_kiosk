window.Kiosk = window.Kiosk || {};

window.Kiosk.card = {
  _scrollExpanded: false,
  _photoPinned: false,
  _steamRafId: null,
  _steamPuffs: null,
  _addUpsellOpen: false,
  _addUpsellExpanded: false,
  _addUpsellCat: 'Все',
  _addUpsellItemName: '',
  _addUpsellAdded: {},

  init: function() {
    var root = document.getElementById('screen-card');
    if (!root) return;

    window.Kiosk.state = window.Kiosk.state || {};
    var st = window.Kiosk.state;
    if (!st.glassTheme) st.glassTheme = 'dark';
    if (!st.mediaMode) st.mediaMode = 'video';
    if (!st.sheetBlur) st.sheetBlur = 26;
    if (!st.sheetAlpha) st.sheetAlpha = 0.58;
    if (!st.glassTintHex) st.glassTintHex = '#12161F';
    if (typeof st.glassTintStrength !== 'number') st.glassTintStrength = 12;
    if (typeof st.glassSat !== 'number') st.glassSat = 135;
    if (typeof st.photoScale !== 'number') st.photoScale = 100;
    if (typeof st.photoOffsetY !== 'number') st.photoOffsetY = 0;
    if (typeof st.baseSheetTop !== 'number') st.baseSheetTop = 600;
    if (typeof st.sheetTop !== 'number') st.sheetTop = st.baseSheetTop;
    if (typeof st.autoFitSheet !== 'boolean') st.autoFitSheet = true;
    if (typeof st.upsellOnAdd !== 'boolean') st.upsellOnAdd = true;
    if (!st.steamMode) st.steamMode = 'hot';
    if (!st.cardLayout) st.cardLayout = 'glass';
    if (!st.kbzhuMode) st.kbzhuMode = 'dish';

    this.buildDOM(root);
    this.bindEvents();
    this.bindStudioEvents();
    this.applyGlassParams();
    if (window.Kiosk.catalog && window.Kiosk.catalog.applyDealAnimMode) {
      window.Kiosk.catalog.applyDealAnimMode((window.Kiosk.state && window.Kiosk.state.dealAnimMode) || 'pulse');
    }
  },

  buildDOM: function(root) {
    root.innerHTML =
      '<div class="card-view-glass" id="card-view-glass">' +
      '<div class="card-top-bar">' +
        '<button class="card-pill-btn" id="card-back-btn">← Назад в меню</button>' +
        '<div class="card-top-right">' +
          '<button class="card-pill-btn media-video-on" id="card-media-btn" title="Переключить режим: Видео или Фото">🎬 Видео</button>' +
          '<button class="card-pill-btn" id="card-theme-btn">🌙 Тёмное стекло</button>' +
          '<div class="card-info-pill" id="card-kcal-pill">490 г · 680 ккал</div>' +
        '</div>' +
      '</div>' +
      '<div class="size-scale-badge" id="card-scale-badge">Размер XL · scale(1.00)</div>' +

      '<div class="card-photo-stage" id="card-photo-stage">' +
        '<span class="xray-tag" style="top:170px; left:28px;">СЛОЙ 1 · z-index: 1 · Полновысотная сцена + фото</span>' +
        '<div class="card-photo-hero">' +
          '<video id="card-photo-video" class="card-photo-video hidden" autoplay muted loop playsinline preload="auto"></video>' +
          '<div class="card-warm-glint hidden" id="card-warm-glint"></div>' +
          '<div class="card-photo-inner" id="card-photo-inner">' +
            '<img id="card-photo-img" class="hidden" alt="Фото блюда" />' +
            '<div class="card-photo-svg" id="card-photo-svg"></div>' +
          '</div>' +
          '<canvas id="card-steam-canvas" class="card-steam-canvas hidden" width="780" height="600"></canvas>' +
        '</div>' +
      '</div>' +

      '<div class="card-glass-sheet" id="card-glass-sheet">' +
        '<span class="xray-tag" style="top:14px; right:28px; background:#10B981;">СЛОЙ 2 · z-index: 2 · Матовое стекло (backdrop-filter)</span>' +

        '<div class="sheet-sticky-head">' +
          '<span class="xray-tag" style="bottom:8px; right:28px; background:#D97706;">STICKY-ШАПКА (не уезжает при скролле)</span>' +
          '<div class="sheet-grabber-hit" id="sheet-grabber-hit" title="Потяните вверх или вниз, чтобы изменить высоту шторки"><div class="sheet-grabber"></div></div>' +
          '<div style="display:flex; justify-content:center;">' +
            '<button class="sheet-collapse-photo-btn hidden" id="sheet-collapse-photo-btn">🖼 Опустить модификаторы и показать фото целиком ⌄</button>' +
          '</div>' +
          '<div id="card-edit-banner-wrap" class="hidden"><span class="card-edit-banner">✏️ Редактирование позиции из корзины</span></div>' +
          '<div class="sheet-title-row">' +
            '<div>' +
              '<h1 class="sheet-title" id="card-title">Грибная Шаурма</h1>' +
              '<div class="sheet-weight" id="card-submeta"></div>' +
            '</div>' +
            '<div class="sheet-base-price" id="card-base-price">349 ₽</div>' +
          '</div>' +

          '<div class="size-cards-row" id="card-size-switcher"></div>' +

          '<div class="selected-mods-bar">' +
            '<div class="selected-chips-line" id="selected-chips-line"></div>' +
            '<button class="sel-all-btn hidden" id="sel-all-btn">Все (0) ⌄</button>' +
          '</div>' +

          '<div class="selected-drawer hidden" id="selected-drawer">' +
            '<div class="drawer-head">' +
              '<div class="drawer-title" id="drawer-title">Выбранные добавки</div>' +
              '<button class="drawer-clear" id="drawer-clear-btn">Очистить все</button>' +
            '</div>' +
            '<div class="drawer-list" id="drawer-list"></div>' +
          '</div>' +
        '</div>' +

        '<div class="sheet-scroll-body scroll-y" id="sheet-scroll-body">' +
          '<div id="card-removable-block">' +
            '<div class="block-heading">В составе <span>Нажмите, чтобы убрать</span></div>' +
            '<div class="removable-wrap" id="card-removable-list"></div>' +
          '</div>' +

          '<div id="card-mods-block">' +
            '<div class="block-heading">' +
              '<div>Добавить по вкусу <span id="card-mods-counter" style="margin-left:8px;">Выбрано: 0</span></div>' +
              '<button class="mod-mode-pill" id="btn-toggle-mods-landing">Все 20 списком ⌃</button>' +
            '</div>' +
            '<div class="mod-tabs" id="card-mod-tabs"></div>' +
            '<div id="card-mod-content"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card-bottom-dock">' +
        '<span class="xray-tag" style="top:-18px; left:32px; background:#EC4899;">СЛОЙ 3 · z-index: 3 · 2-этажный док (184px)</span>' +
        '<div class="dock-summary-row">' +
          '<span id="dock-breakdown">База 349 ₽ + допы 0 ₽</span>' +
          '<span>Итого за позицию: <strong id="dock-unit-price">349 ₽</strong></span>' +
        '</div>' +
        '<div class="dock-actions-row">' +
          '<div class="qty-stepper">' +
            '<button id="card-qty-minus">−</button>' +
            '<span id="card-qty-val">1</span>' +
            '<button id="card-qty-plus">+</button>' +
          '</div>' +
          '<button class="add-to-cart-btn" id="card-add-btn">' +
            '<span id="card-add-label">Добавить в заказ</span>' +
            '<span id="card-add-total">349 ₽</span>' +
          '</button>' +
        '</div>' +
      '</div>' +

      '</div>' +
      '<div class="card-view-split" id="card-view-split"></div>' +
      '<div class="card-view-bento" id="card-view-bento"></div>' +
      '<div class="card-upsell-backdrop hidden" id="card-upsell-backdrop">' +
        '<div class="card-upsell-modal">' +
          '<div class="card-upsell-badge" id="card-upsell-badge">✓ Добавлено в заказ</div>' +
          '<h3>Отлично! Добавить к заказу?</h3>' +
          '<p>Популярные дополнения в одно касание — или раскройте весь список</p>' +
          '<div class="upsell-cat-pills hidden" id="card-upsell-cats"></div>' +
          '<div class="card-upsell-grid" id="card-upsell-grid"></div>' +
          '<button class="card-upsell-expand-btn" id="card-upsell-expand-btn">➕ Ещё · Показать весь список (12) ⌄</button>' +
          '<div class="card-upsell-actions">' +
            '<button class="card-upsell-skip" id="card-upsell-skip-btn">Продолжить выбор</button>' +
            '<button class="card-upsell-tocart" id="card-upsell-cart-btn">Перейти в корзину →</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  },

  computeInitialSheetTop: function(prod) {
    var st = window.Kiosk.state;
    var base = typeof st.baseSheetTop === 'number' ? st.baseSheetTop : 600;
    if (st.autoFitSheet === false) return base;

    var hasSizes = !st.demoHideSizes && prod.sizes && prod.sizes.length > 1;
    var hasRemovable = !st.demoHideRemovable && prod.removable && prod.removable.length > 0;
    var hasMods = !st.demoHideModifiers && !!prod.modGroupKey;

    if (!hasSizes && !hasMods && !hasRemovable) return Math.max(base, 820);
    if (!hasSizes && !hasMods) return Math.max(base, 755);
    if (!hasMods && hasSizes) return Math.max(base, 690);
    if (!hasSizes && hasMods) return Math.max(base, 670);
    return base;
  },

  recalcAutoSheetTop: function() {
    var st = window.Kiosk.state;
    var prod = window.Kiosk.getProduct(st.currentItemId);
    if (!prod) return;

    if (st.modsLandingOpen) {
      st.sheetTop = 124;
      this.applyGlassParams();
      if (window.Kiosk.catalog && window.Kiosk.catalog.applyDealAnimMode) {
        window.Kiosk.catalog.applyDealAnimMode((window.Kiosk.state && window.Kiosk.state.dealAnimMode) || 'pulse');
      }
      return;
    }

    var startTop = this.computeInitialSheetTop(prod);
    if (st.autoFitSheet === false) {
      st.sheetTop = startTop;
      this.applyGlassParams();
      if (window.Kiosk.catalog && window.Kiosk.catalog.applyDealAnimMode) {
        window.Kiosk.catalog.applyDealAnimMode((window.Kiosk.state && window.Kiosk.state.dealAnimMode) || 'pulse');
      }
      return;
    }

    if (this._photoPinned) {
      st.sheetTop = startTop;
      this.applyGlassParams();
      if (window.Kiosk.catalog && window.Kiosk.catalog.applyDealAnimMode) {
        window.Kiosk.catalog.applyDealAnimMode((window.Kiosk.state && window.Kiosk.state.dealAnimMode) || 'pulse');
      }
      return;
    }

    if (this._scrollExpanded) {
      st.sheetTop = 165;
      this.applyGlassParams();
      if (window.Kiosk.catalog && window.Kiosk.catalog.applyDealAnimMode) {
        window.Kiosk.catalog.applyDealAnimMode((window.Kiosk.state && window.Kiosk.state.dealAnimMode) || 'pulse');
      }
      return;
    }

    var totalSel = 0;
    if (!st.demoHideModifiers) {
      Object.keys(st.selectedMods || {}).forEach(function(id) {
        totalSel += st.selectedMods[id] || 0;
      });
    }
    var removedCount = 0;
    if (!st.demoHideRemovable) {
      Object.keys(st.removedIngs || {}).forEach(function(k) {
        if (st.removedIngs[k]) removedCount++;
      });
    }
    var totalActions = totalSel + removedCount;

    if (totalActions > 0) {
      // На первом же выборе модификатора или исключении ингредиента шторка плавно поднимается вверх на фото
      st.sheetTop = Math.max(195, startTop - 165 - (totalActions - 1) * 44);
    } else {
      st.sheetTop = startTop;
    }
    this.applyGlassParams();
    if (window.Kiosk.catalog && window.Kiosk.catalog.applyDealAnimMode) {
      window.Kiosk.catalog.applyDealAnimMode((window.Kiosk.state && window.Kiosk.state.dealAnimMode) || 'pulse');
    }
  },

  getSizeArtSVG: function(svgType, scale) {
    var s = Math.max(0.76, Math.min(1.14, scale || 1));
    var inner = '';
    if (svgType === 'drink') {
      inner = '<rect x="29" y="6" width="6" height="20" rx="3" fill="#EB7A67"/><path d="M16 24 L48 24 L43 58 L21 58 Z" fill="#FDBA74" stroke="#EA580C" stroke-width="2.5"/><ellipse cx="32" cy="24" rx="16" ry="4" fill="#FFF7ED" stroke="#EA580C" stroke-width="2"/>';
    } else if (svgType === 'burger') {
      inner = '<path d="M12 30 C12 14, 52 14, 52 30 Z" fill="#E6A147"/><rect x="10" y="30" width="44" height="5" rx="2.5" fill="#22C55E"/><rect x="12" y="35" width="40" height="7" rx="3" fill="#6B341D"/><rect x="12" y="42" width="40" height="9" rx="4" fill="#DDA04E"/>';
    } else if (svgType === 'pizza') {
      inner = '<circle cx="32" cy="32" r="24" fill="#E6A147"/><circle cx="32" cy="32" r="19" fill="#FDE047"/><circle cx="25" cy="26" r="4" fill="#DC2626"/><circle cx="39" cy="28" r="4" fill="#DC2626"/><circle cx="32" cy="40" r="4" fill="#DC2626"/>';
    } else if (svgType === 'snacks') {
      inner = '<rect x="20" y="14" width="6" height="24" rx="2" fill="#FACC15"/><rect x="29" y="10" width="6" height="28" rx="2" fill="#EAB308"/><rect x="38" y="15" width="6" height="23" rx="2" fill="#FACC15"/><path d="M16 28 L48 28 L43 56 L21 56 Z" fill="#EB7A67"/>';
    } else {
      inner = '<g transform="rotate(-18 32 32)"><rect x="8" y="21" width="48" height="22" rx="11" fill="#F3D299" stroke="#D9A75A" stroke-width="2"/><circle cx="17" cy="32" r="6" fill="#EB7A67"/><rect x="31" y="20" width="25" height="24" rx="5" fill="#18181B"/></g>';
    }
    return '<svg viewBox="0 0 64 64" width="64" height="64" style="transform:scale(' + s + ')">' + inner + '</svg>';
  },

  getModAlphaSVG: function(mod) {
    var id = (mod.id || '').toLowerCase();
    var body = '';
    if (id.indexOf('mush') !== -1) {
      body = '<path d="M18 40 C18 18, 62 18, 62 40 Z" fill="#D6C7B2" stroke="#A8957E" stroke-width="2.5"/><rect x="33" y="38" width="14" height="18" rx="6" fill="#EFE7DC"/><circle cx="30" cy="30" r="3" fill="#B09B82"/><circle cx="48" cy="32" r="2.5" fill="#B09B82"/>';
    } else if (id.indexOf('cheddar') !== -1 || id.indexOf('cheese') !== -1 || id.indexOf('mozz') !== -1 || id.indexOf('feta') !== -1 || id.indexOf('parm') !== -1) {
      body = '<polygon points="14,48 66,48 54,18 22,26" fill="#FACC15" stroke="#CA8A04" stroke-width="2.5"/><circle cx="32" cy="38" r="4.5" fill="#EAB308"/><circle cx="48" cy="40" r="3.5" fill="#EAB308"/><circle cx="42" cy="28" r="3" fill="#EAB308"/>';
    } else if (id.indexOf('bacon') !== -1) {
      body = '<path d="M14 42 Q28 24 42 36 T68 28 L66 42 Q52 50 38 38 T16 52 Z" fill="#B91C1C"/><path d="M15 46 Q29 29 43 40 T67 33" fill="none" stroke="#FCA5A5" stroke-width="4"/>';
    } else if (id.indexOf('jalapeno') !== -1 || id.indexOf('sriracha') !== -1 || id.indexOf('jal') !== -1) {
      body = '<circle cx="34" cy="36" r="15" fill="#16A34A" stroke="#15803D" stroke-width="3"/><circle cx="34" cy="36" r="9" fill="#86EFAC"/><circle cx="48" cy="28" r="12" fill="#22C55E" stroke="#15803D" stroke-width="2.5"/><circle cx="48" cy="28" r="6" fill="#BBF7D0"/>';
    } else if (id.indexOf('meat') !== -1 || id.indexOf('patty') !== -1 || id.indexOf('pepp') !== -1 || id.indexOf('chicken') !== -1) {
      body = '<ellipse cx="40" cy="38" rx="25" ry="15" fill="#7C2D12" stroke="#451A03" stroke-width="2.5"/><path d="M24 34 L34 42 M36 30 L48 42 M48 32 L56 40" stroke="#451A03" stroke-width="3" stroke-linecap="round"/>';
    } else if (id.indexOf('fries') !== -1) {
      body = '<rect x="22" y="16" width="8" height="38" rx="3" fill="#FACC15" transform="rotate(-12 26 35)"/><rect x="36" y="14" width="8" height="40" rx="3" fill="#EAB308"/><rect x="50" y="18" width="8" height="36" rx="3" fill="#FACC15" transform="rotate(14 54 35)"/>';
    } else if (id.indexOf('tomato') !== -1) {
      body = '<circle cx="40" cy="36" r="18" fill="#EF4444" stroke="#B91C1C" stroke-width="2.5"/><circle cx="40" cy="36" r="11" fill="#FCA5A5"/>';
    } else if (id.indexOf('onion') !== -1 || id.indexOf('pickles') !== -1) {
      body = '<circle cx="34" cy="38" r="14" fill="none" stroke="#D97706" stroke-width="5"/><circle cx="48" cy="32" r="12" fill="none" stroke="#F59E0B" stroke-width="5"/>';
    } else {
      body = '<path d="M18 30 L62 30 L56 52 L24 52 Z" fill="#F3F4F6" stroke="#9CA3AF" stroke-width="2"/><ellipse cx="40" cy="30" rx="22" ry="8" fill="#EB7A67" stroke="#D65E4A" stroke-width="2"/>';
    }
    return '<svg viewBox="0 0 80 64" width="80" height="64">' + body + '</svg>';
  },

  open: function(itemId) {
    var st = window.Kiosk.state;
    var prod = window.Kiosk.getProduct(itemId);
    st.editingCartIndex = null;
    st.currentItemId = prod.id;
    if (prod.id !== 'coffee-cappuccino') {
      st.lastDishItemId = prod.id;
    }
    st.currentSizeKey = prod.defaultSize || prod.sizes[0].key;
    st.selectedMods = {};
    st.selectedModsOrder = [];
    st.removedIngs = {};
    st.cardQty = 1;
    st.drawerOpen = false;
    st.modsLandingOpen = false;
    this._scrollExpanded = false;
    this._photoPinned = false;
    this._addUpsellOpen = false;
    this._addUpsellExpanded = false;
    this._addUpsellCat = 'Все';
    this._addUpsellAdded = {};
    if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.close) window.Kiosk.kbzhu.close();

    var scrollBody = document.getElementById('sheet-scroll-body');
    if (scrollBody) scrollBody.scrollTop = 0;

    var groups = prod.modGroupKey ? window.KioskData.MODIFIER_GROUPS[prod.modGroupKey] : null;
    st.currentModTab = groups && groups.length ? groups[0].id : null;
    st.sheetTop = this.computeInitialSheetTop(prod);
    this.render();
    this.applyGlassParams();
    if (window.Kiosk.catalog && window.Kiosk.catalog.applyDealAnimMode) {
      window.Kiosk.catalog.applyDealAnimMode((window.Kiosk.state && window.Kiosk.state.dealAnimMode) || 'pulse');
    }
  },

  openForEdit: function(cartIndex, cartItem) {
    var st = window.Kiosk.state;
    var targetProdId = cartItem.productId || 'shaurma-mushroom';
    var prod = window.Kiosk.getProduct(targetProdId);
    st.editingCartIndex = cartIndex;
    st.currentItemId = prod.id;
    st.currentSizeKey = cartItem.sizeKey || prod.defaultSize || prod.sizes[0].key;
    st.selectedMods = Object.assign({}, cartItem.selectedMods || {});
    st.selectedModsOrder = (cartItem.selectedModsOrder || Object.keys(st.selectedMods)).slice();
    st.removedIngs = Object.assign({}, cartItem.removedIngs || {});
    st.cardQty = Math.max(1, cartItem.qty || 1);
    st.drawerOpen = false;
    st.modsLandingOpen = false;
    this._scrollExpanded = false;
    this._photoPinned = false;
    this._addUpsellOpen = false;
    this._addUpsellExpanded = false;
    this._addUpsellCat = 'Все';
    this._addUpsellAdded = {};
    if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.close) window.Kiosk.kbzhu.close();

    var scrollBody = document.getElementById('sheet-scroll-body');
    if (scrollBody) scrollBody.scrollTop = 0;

    var groups = prod.modGroupKey ? window.KioskData.MODIFIER_GROUPS[prod.modGroupKey] : null;
    st.currentModTab = groups && groups.length ? groups[0].id : null;
    if (groups && groups.length) {
      for (var g = 0; g < groups.length; g++) {
        var foundInGroup = false;
        for (var j = 0; j < groups[g].items.length; j++) {
          if ((st.selectedMods[groups[g].items[j].id] || 0) > 0) {
            foundInGroup = true;
            break;
          }
        }
        if (foundInGroup) {
          st.currentModTab = groups[g].id;
          break;
        }
      }
    }

    this.recalcAutoSheetTop();
    this.render();
  },

  getCurrentSize: function(prod) {
    var st = window.Kiosk.state;
    for (var i = 0; i < prod.sizes.length; i++) {
      if (prod.sizes[i].key === st.currentSizeKey) return prod.sizes[i];
    }
    return prod.sizes[0];
  },

  findModifierById: function(prod, modId) {
    if (!prod.modGroupKey) return null;
    var groups = window.KioskData.MODIFIER_GROUPS[prod.modGroupKey] || [];
    for (var g = 0; g < groups.length; g++) {
      for (var i = 0; i < groups[g].items.length; i++) {
        if (groups[g].items[i].id === modId) return groups[g].items[i];
      }
    }
    return null;
  },

  getTotalModifiersCount: function(prod) {
    if (!prod.modGroupKey) return 0;
    var groups = window.KioskData.MODIFIER_GROUPS[prod.modGroupKey] || [];
    var total = 0;
    for (var g = 0; g < groups.length; g++) {
      total += (groups[g].items || []).length;
    }
    return total;
  },

  getTemplateRegistry: function() {
    return {
      glass: { id: 'glass', shortLabel: 'А', title: 'Вид А: Стекло' },
      split: { id: 'split', shortLabel: 'Б', title: 'Вид Б: Сплит', adapter: window.Kiosk.cardSplit },
      bento: { id: 'bento', shortLabel: 'В', title: 'Вид В: Bento', adapter: window.Kiosk.cardBento }
    };
  },

  resolveCardLayout: function(prod) {
    var st = window.Kiosk.state || {};
    var pref = st.cardLayout || 'glass';
    var chosen = 'glass';

    if (pref === 'auto') {
      var candidate = (prod && prod.cardTemplate) || '';
      if (!candidate && prod && window.KioskData && Array.isArray(window.KioskData.CATEGORIES)) {
        for (var i = 0; i < window.KioskData.CATEGORIES.length; i++) {
          if (window.KioskData.CATEGORIES[i].id === prod.category && window.KioskData.CATEGORIES[i].cardTemplate) {
            candidate = window.KioskData.CATEGORIES[i].cardTemplate;
            break;
          }
        }
      }
      chosen = candidate || 'glass';
    } else {
      chosen = pref;
    }

    // Безопасный fallback: если дополнительный модуль не подключён — всегда возвращаем базовый Вид А
    if (chosen === 'split' && window.Kiosk.cardSplit) return 'split';
    if (chosen === 'bento' && window.Kiosk.cardBento) return 'bento';
    return 'glass';
  },

  syncLayoutButtons: function(effectiveLayout) {
    var st = window.Kiosk.state || {};
    var pref = st.cardLayout || 'glass';
    var eff = effectiveLayout || this.resolveCardLayout(window.Kiosk.getProduct(st.currentItemId));

    var btns = document.querySelectorAll('[data-set-card-layout]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-set-card-layout') === pref);
    }

    var cycleBtn = document.getElementById('btn-cycle-card-layout');
    if (cycleBtn) {
      var labelMap = { glass: '🎨 Вид: А', split: '🎨 Вид: Б', bento: '🎨 Вид: В' };
      cycleBtn.textContent = labelMap[eff] || '🎨 Вид: А';
      cycleBtn.classList.toggle('active', eff !== 'glass');
    }
  },

  setCardLayout: function(layout) {
    var st = window.Kiosk.state;
    var allowed = ['glass', 'split', 'bento', 'auto'];
    var nextLayout = allowed.indexOf(layout) !== -1 ? layout : 'glass';
    st.cardLayout = nextLayout;

    // Ставим на паузу видео и пар неактивных шаблонов
    if (nextLayout !== 'glass') {
      var classicVid = document.getElementById('card-photo-video');
      if (classicVid) { try { classicVid.pause(); } catch (e) {} }
      if (this._steamRafId) { cancelAnimationFrame(this._steamRafId); this._steamRafId = null; }
    }
    if (nextLayout !== 'split' && window.Kiosk.cardSplit && typeof window.Kiosk.cardSplit.pauseVideo === 'function') {
      window.Kiosk.cardSplit.pauseVideo();
    }
    if (nextLayout !== 'bento' && window.Kiosk.cardBento && typeof window.Kiosk.cardBento.pauseVideo === 'function') {
      window.Kiosk.cardBento.pauseVideo();
    }

    if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
    this.render();
    var eff = this.resolveCardLayout(window.Kiosk.getProduct(st.currentItemId));
    this.syncLayoutButtons(eff);
    if (window.Kiosk.showToast) {
      var names = {
        glass: '🪟 Вид А: Тёмное стекло (базовый v55)',
        split: '📰 Вид Б: Светлый журнальный сплит',
        bento: '🧩 Вид В: Светлая Bento-сетка',
        auto: '🤖 Автовыбор шаблона (по блюду / категории)'
      };
      window.Kiosk.showToast(names[nextLayout] || names.glass);
    }
  },

  render: function() {
    var st = window.Kiosk.state;
    var prod = window.Kiosk.getProduct(st.currentItemId);
    var size = this.getCurrentSize(prod);
    var effLayout = this.resolveCardLayout(prod);
    var isGlass = effLayout === 'glass';
    var isSplit = effLayout === 'split';
    var isBento = effLayout === 'bento';

    var comboScreenEl = document.getElementById('screen-combo');
    if (comboScreenEl) {
      comboScreenEl.classList.toggle('theme-light', st.glassTheme === 'light');
    }
    var screenEl = document.getElementById('screen-card');
    if (screenEl) {
      screenEl.classList.toggle('layout-split', isSplit);
      screenEl.classList.toggle('layout-bento', isBento);
      screenEl.classList.toggle('theme-light', isGlass && st.glassTheme === 'light');
      screenEl.classList.toggle('sheet-expanded', isGlass && (st.sheetTop || 600) < 420);
    }
    this.syncLayoutButtons(effLayout);

    if (isSplit) {
      var cv1 = document.getElementById('card-photo-video');
      if (cv1) { try { cv1.pause(); } catch (e) {} }
      if (this._steamRafId) { cancelAnimationFrame(this._steamRafId); this._steamRafId = null; }
      if (window.Kiosk.cardBento && typeof window.Kiosk.cardBento.pauseVideo === 'function') window.Kiosk.cardBento.pauseVideo();
      this.syncMediaModeButtons();
      window.Kiosk.cardSplit.render(prod, size);
      if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.refreshIfOpen) window.Kiosk.kbzhu.refreshIfOpen();
      this.renderAddUpsellOverlay();
      this.renderStudioUploads(prod);
      return;
    }

    if (isBento) {
      var cv2 = document.getElementById('card-photo-video');
      if (cv2) { try { cv2.pause(); } catch (e) {} }
      if (this._steamRafId) { cancelAnimationFrame(this._steamRafId); this._steamRafId = null; }
      if (window.Kiosk.cardSplit && typeof window.Kiosk.cardSplit.pauseVideo === 'function') window.Kiosk.cardSplit.pauseVideo();
      this.syncMediaModeButtons();
      window.Kiosk.cardBento.render(prod, size);
      if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.refreshIfOpen) window.Kiosk.kbzhu.refreshIfOpen();
      this.renderAddUpsellOverlay();
      this.renderStudioUploads(prod);
      return;
    }

    // Базовый Вид А (glass) — ставим неактивные шаблоны на паузу и выполняем исходный код без изменений
    if (window.Kiosk.cardSplit && typeof window.Kiosk.cardSplit.pauseVideo === 'function') window.Kiosk.cardSplit.pauseVideo();
    if (window.Kiosk.cardBento && typeof window.Kiosk.cardBento.pauseVideo === 'function') window.Kiosk.cardBento.pauseVideo();
    var themeBtn = document.getElementById('card-theme-btn');
    if (themeBtn) themeBtn.textContent = st.glassTheme === 'light' ? '☀️ Светлое стекло' : '🌙 Тёмное стекло';

    var customVids = st.customCardVideos || {};
    var hasVidForProd = !!((customVids[prod.id] && customVids[prod.id].url) || (prod.featured && customVids['*'] && customVids['*'].url) || prod.video);
    this.syncMediaModeButtons();
    var isVideoActive = hasVidForProd && (st.mediaMode !== 'photo');
    var mediaBtn = document.getElementById('card-media-btn');
    if (mediaBtn) {
      mediaBtn.classList.toggle('hidden', !hasVidForProd);
      mediaBtn.classList.toggle('media-video-on', isVideoActive);
      mediaBtn.textContent = isVideoActive ? '🎬 Видео' : '🎬 Вернуть видео';
    }

    var isEditing = (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0 && st.cart && st.cart[st.editingCartIndex]);
    var backBtnEl = document.getElementById('card-back-btn');
    if (backBtnEl) backBtnEl.textContent = isEditing ? '← Вернуться в корзину' : '← Назад в меню';
    var editBannerWrap = document.getElementById('card-edit-banner-wrap');
    if (editBannerWrap) editBannerWrap.classList.toggle('hidden', !isEditing);
    var addLabelEl = document.getElementById('card-add-label');
    if (addLabelEl) addLabelEl.textContent = isEditing ? 'Сохранить изменения' : 'Добавить в заказ';

    document.getElementById('card-title').textContent = prod.name;
    document.getElementById('card-submeta').textContent = prod.desc;
    var cDisc = (size.oldPrice && size.oldPrice > size.price) ? Math.round((1 - size.price / size.oldPrice) * 100) : 0;
    document.getElementById('card-base-price').innerHTML = size.oldPrice
      ? ('<span class="deal-price-box"><span>' + size.price + ' ₽</span> <s style="font-size:22px;color:#9CA3AF;font-weight:700;">' + size.oldPrice + ' ₽</s>' + (cDisc > 0 ? ('<span class="deal-flash-tag">−' + cDisc + '%</span>') : '') + '</span>')
      : (size.price + ' ₽');
    var kcalPillEl = document.getElementById('card-kcal-pill');
    if (kcalPillEl) {
      if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.formatTopPillText) {
        kcalPillEl.textContent = window.Kiosk.kbzhu.formatTopPillText(prod, size, 'glass');
      } else {
        kcalPillEl.textContent = st.demoHideWeight ? size.kcal : (size.weight + ' · ' + size.kcal);
      }
      kcalPillEl.title = 'Нажмите, чтобы открыть КБЖУ (100 г / на всё блюдо)';
    }

    this.renderPhoto(prod, size);
    this.renderSizes(prod);
    this.renderSelectedModsBar(prod);
    this.renderRemovable(prod);
    this.renderModifiers(prod);
    this.renderDock(prod, size);
    if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.refreshIfOpen) window.Kiosk.kbzhu.refreshIfOpen();
    this.renderAddUpsellOverlay();
    this.renderStudioUploads(prod);
  },

  shouldShowSteam: function(prod) {
    var st = window.Kiosk.state;
    var mode = st.steamMode || 'hot';
    if (mode === 'off') return false;
    // На светлом фоне в режиме Фото белый пар выглядит как туман — оставляем фото чистым
    if (st.glassTheme === 'light' && st.mediaMode === 'photo') return false;
    if (mode === 'all') return true;
    return window.Kiosk.isHotDish ? window.Kiosk.isHotDish(prod) : true;
  },

  startSteamLoop: function() {
    var self = this;
    var canvas = document.getElementById('card-steam-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!self._steamPuffs) {
      self._steamPuffs = [];
      for (var i = 0; i < 26; i++) {
        self._steamPuffs.push({
          x: 240 + Math.random() * 300,
          y: 260 + Math.random() * 190,
          r: 22 + Math.random() * 38,
          vy: -0.45 - Math.random() * 0.75,
          vx: (Math.random() - 0.5) * 0.35,
          phase: Math.random() * Math.PI * 2,
          life: Math.random()
        });
      }
    }
    if (self._steamRafId) cancelAnimationFrame(self._steamRafId);

    function tick() {
      var st = window.Kiosk.state || {};
      if (canvas.classList.contains('hidden')) {
        self._steamRafId = null;
        return;
      }
      if (st.screen && st.screen !== 'card') {
        self._steamRafId = requestAnimationFrame(tick);
        return;
      }
      ctx.clearRect(0, 0, 780, 600);
      for (var i = 0; i < self._steamPuffs.length; i++) {
        var p = self._steamPuffs[i];
        p.life += 0.0055;
        p.phase += 0.024;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.42;
        if (p.life >= 1 || p.y < 55) {
          p.x = 245 + Math.random() * 290;
          p.y = 360 + Math.random() * 110;
          p.r = 22 + Math.random() * 36;
          p.life = 0;
        }
        var alpha = Math.sin(p.life * Math.PI) * 0.16;
        var curR = p.r * (0.85 + p.life * 0.75);
        var grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, curR);
        grad.addColorStop(0, 'rgba(255, 248, 240, ' + alpha.toFixed(3) + ')');
        grad.addColorStop(0.55, 'rgba(255, 232, 214, ' + (alpha * 0.45).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(255, 232, 214, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, curR, 0, Math.PI * 2);
        ctx.fill();
      }
      self._steamRafId = requestAnimationFrame(tick);
    }
    self._steamRafId = requestAnimationFrame(tick);
  },

  renderPhoto: function(prod, size) {
    var self = this;
    var st = window.Kiosk.state;
    var effL = this.resolveCardLayout(prod);
    if (effL === 'split' && window.Kiosk.cardSplit) {
      window.Kiosk.cardSplit.renderPodiumMedia(prod, size);
      return;
    }
    if (effL === 'bento' && window.Kiosk.cardBento) {
      window.Kiosk.cardBento.renderHeroMedia(prod, size);
      return;
    }
    var imgEl = document.getElementById('card-photo-img');
    var svgEl = document.getElementById('card-photo-svg');
    var inner = document.getElementById('card-photo-inner');
    var stage = document.getElementById('card-photo-stage');
    var badge = document.getElementById('card-scale-badge');
    var vidEl = document.getElementById('card-photo-video');
    var steamCanvas = document.getElementById('card-steam-canvas');
    var glintEl = document.getElementById('card-warm-glint');

    var customVids = st.customCardVideos || {};
    var customVidObj = customVids[prod.id] || (prod.featured ? customVids['*'] : null);
    var rawVideoSrc = (customVidObj && customVidObj.url) || prod.video || '';
    var videoSrc = (st.mediaMode === 'photo') ? '' : rawVideoSrc;

    function showStaticOrSteam() {
      stage.classList.remove('mode-video');
      var scEl = document.getElementById('screen-card');
      if (scEl) scEl.classList.remove('mode-video-active');
      if (vidEl) {
        try { vidEl.pause(); } catch (e) {}
        vidEl.classList.add('hidden');
      }
      inner.classList.remove('hidden');

      var wantSteam = self.shouldShowSteam(prod);
      if (steamCanvas) steamCanvas.classList.toggle('hidden', !wantSteam);
      if (glintEl) glintEl.classList.toggle('hidden', !wantSteam);
      if (wantSteam) self.startSteamLoop();

      stage.classList.toggle('mode-jpg', st.photoMode === 'jpg');

      var customForItem = (st.customPhotos && st.customPhotos[prod.id]) || {};
      var exactCustom = customForItem[size.key];
      var fallbackCustom = null;
      if (!exactCustom) {
        var keys = Object.keys(customForItem);
        if (keys.length > 0) fallbackCustom = customForItem[keys[0]];
      }

      var scaleVal = size.scale || 1.0;
      var userScale = (typeof st.photoScale === 'number' ? st.photoScale : 100) / 100;
      var userY = typeof st.photoOffsetY === 'number' ? st.photoOffsetY : 0;

      if (exactCustom) {
        var fScaleEx = 1.0 * userScale;
        imgEl.onload = null;
        imgEl.onerror = null;
        imgEl.src = exactCustom.dataUrl;
        imgEl.classList.remove('hidden');
        svgEl.classList.add('hidden');
        inner.style.transform = 'translateY(' + userY + 'px) scale(' + fScaleEx.toFixed(3) + ')';
        badge.textContent = 'Размер ' + size.key + ' · Фото (' + exactCustom.fileName + ')' + (wantSteam ? ' · Пар' : '');
      } else if (fallbackCustom) {
        var fScaleFb = scaleVal * userScale;
        imgEl.onload = null;
        imgEl.onerror = null;
        imgEl.src = fallbackCustom.dataUrl;
        imgEl.classList.remove('hidden');
        svgEl.classList.add('hidden');
        inner.style.transform = 'translateY(' + userY + 'px) scale(' + fScaleFb.toFixed(3) + ')';
        badge.textContent = 'Размер ' + size.key + ' · scale(' + fScaleFb.toFixed(2) + ')' + (wantSteam ? ' · Пар' : '');
      } else {
        var useBg = (st.photoMode === 'jpg') && !!size.imgBg;
        var inlineMap = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
        var rawSrc = useBg ? size.imgBg : size.img;
        var activeSrc = (!useBg && rawSrc && rawSrc.indexOf('shaurma-mushroom-alpha.png') !== -1 && inlineMap['shaurma-mushroom-alpha']) ? inlineMap['shaurma-mushroom-alpha'] : (function(src){ var im = (window.KioskData && window.KioskData.INLINE_ASSETS) || {}; if (!src) return ''; var m = src.match(/cup-cappuccino-(03|04|05)\.png/); return (m && im['cup-cappuccino-' + m[1]]) ? im['cup-cappuccino-' + m[1]] : src; })(rawSrc);
        var fScaleDef = (useBg ? 1.0 : scaleVal) * userScale;
        inner.style.transform = 'translateY(' + userY + 'px) scale(' + fScaleDef.toFixed(3) + ')';
        badge.textContent = (useBg
          ? ('Размер ' + size.key + ' · Фото с фоном')
          : ('Размер ' + size.key + ' · scale(' + fScaleDef.toFixed(2) + ')')) + (wantSteam ? ' · Живой пар' : '');
        svgEl.innerHTML = window.KioskData.getFallbackSVG(prod.svgType, size.label);
        imgEl.classList.add('hidden');
        svgEl.classList.remove('hidden');

        if (activeSrc) {
          imgEl.onload = function() {
            imgEl.classList.remove('hidden');
            svgEl.classList.add('hidden');
          };
          imgEl.onerror = function() {
            imgEl.classList.add('hidden');
            svgEl.classList.remove('hidden');
          };
          imgEl.src = activeSrc;
        }
      }
    }

    if (videoSrc && vidEl) {
      // Сначала сразу показываем фото как мгновенный poster, чтобы не было чёрного кадра
      showStaticOrSteam();
      var onVidReady = function() {
        stage.classList.remove('mode-jpg');
        stage.classList.add('mode-video');
        var scEl2 = document.getElementById('screen-card');
        if (scEl2) scEl2.classList.add('mode-video-active');
        vidEl.classList.remove('hidden');
        inner.classList.add('hidden');
        if (steamCanvas) steamCanvas.classList.add('hidden');
        if (glintEl) glintEl.classList.add('hidden');
        var vName = customVidObj ? customVidObj.fileName : videoSrc.split('/').pop();
        badge.textContent = 'Размер ' + size.key + ' · 🎬 Видео (' + vName + ')';
        vidEl.play().catch(function() {});
      };
      vidEl.onloadeddata = onVidReady;
      vidEl.oncanplay = onVidReady;
      vidEl.onerror = function() {
        showStaticOrSteam();
      };
      vidEl.muted = true;
      vidEl.loop = true;
      vidEl.playsInline = true;
      vidEl.autoplay = true;
      vidEl.preload = 'auto';
      if (vidEl.getAttribute('data-loaded-src') !== videoSrc) {
        vidEl.setAttribute('data-loaded-src', videoSrc);
        vidEl.src = videoSrc;
        vidEl.load();
        vidEl.play().catch(function() {});
      } else if (vidEl.readyState >= 2) {
        onVidReady();
      }
    } else {
      if (vidEl) vidEl.removeAttribute('data-loaded-src');
      showStaticOrSteam();
    }
  },

  renderSizes: function(prod) {
    var self = this;
    var st = window.Kiosk.state;
    var wrap = document.getElementById('card-size-switcher');
    wrap.innerHTML = '';

    if (st.demoHideSizes || prod.sizes.length <= 1) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    wrap.classList.toggle('cols-2', prod.sizes.length === 2);

    var customForItem = (st.customPhotos && st.customPhotos[prod.id]) || {};

    prod.sizes.forEach(function(sz) {
      var btn = document.createElement('button');
      btn.className = 'size-visual-card' + (sz.key === st.currentSizeKey ? ' active' : '');
      var sScale = Math.max(0.78, Math.min(1.18, sz.scale || 1));
      var inlineMap = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
      var inlineSizeSrc = (sz.sizeImg && sz.sizeImg.indexOf('shaurma-mushroom-alpha.png') !== -1) ? (inlineMap['shaurma-mushroom-alpha'] || sz.sizeImg) : (function(src){ var im = (window.KioskData && window.KioskData.INLINE_ASSETS) || {}; if (!src) return ''; var m = src.match(/cup-cappuccino-(03|04|05)\.png/); return (m && im['cup-cappuccino-' + m[1]]) ? im['cup-cappuccino-' + m[1]] : src; })(sz.sizeImg || '');
      var alphaSrc = (customForItem[sz.key] && customForItem[sz.key].dataUrl) || inlineSizeSrc;
      var fallbackSvg = self.getSizeArtSVG(prod.svgType, sz.scale);
      var artHtml = alphaSrc
        ? ('<img src="' + alphaSrc + '" alt="' + sz.label + '" style="transform:scale(' + sScale.toFixed(2) + ')" onerror="this.classList.add(\'hidden\'); if(this.nextElementSibling) this.nextElementSibling.classList.remove(\'hidden\');" /><div class="hidden" style="display:flex;align-items:center;justify-content:center;">' + fallbackSvg + '</div>')
        : fallbackSvg;

      btn.innerHTML =
        '<div class="size-vis-art">' + artHtml + '</div>' +
        (st.demoHideWeight ? '' : ('<span class="size-vis-weight-pill">' + sz.weight + '</span>')) +
        '<div class="size-vis-info">' +
          '<span class="size-vis-label">' + sz.label + '</span>' +
          '<span class="size-vis-meta">' + sz.price + ' ₽</span>' +
        '</div>';
      btn.addEventListener('click', function() {
        st.currentSizeKey = sz.key;
        self.render();
      });
      wrap.appendChild(btn);
    });
  },

  renderSelectedModsBar: function(prod) {
    var self = this;
    var st = window.Kiosk.state;
    var line = document.getElementById('selected-chips-line');
    var barWrap = line ? line.parentElement : null;
    var allBtn = document.getElementById('sel-all-btn');
    var drawer = document.getElementById('selected-drawer');
    var drawerList = document.getElementById('drawer-list');

    if (st.demoHideModifiers || !prod.modGroupKey) {
      if (barWrap) barWrap.classList.add('hidden');
      st.drawerOpen = false;
      if (drawer) drawer.classList.add('hidden');
      return;
    }
    if (barWrap) barWrap.classList.remove('hidden');

    var activeIds = st.selectedModsOrder.filter(function(id) { return (st.selectedMods[id] || 0) > 0; });
    var totalCount = 0;
    var totalModsSum = 0;

    activeIds.forEach(function(id) {
      var qty = st.selectedMods[id];
      var m = self.findModifierById(prod, id);
      if (m) {
        totalCount += qty;
        totalModsSum += m.price * qty;
      }
    });

    document.getElementById('card-mods-counter').textContent = 'Выбрано: ' + totalCount;
    line.innerHTML = '';

    if (activeIds.length === 0) {
      line.innerHTML = '<span class="sel-empty-hint">Добавки не выбраны — коснитесь плиток ниже</span>';
      allBtn.classList.add('hidden');
      st.drawerOpen = false;
      drawer.classList.add('hidden');
      return;
    }

    activeIds.slice(0, 3).forEach(function(id) {
      var m = self.findModifierById(prod, id);
      if (!m) return;
      var qty = st.selectedMods[id];
      var chip = document.createElement('span');
      chip.className = 'sel-chip';
      chip.title = 'Нажмите, чтобы убрать добавку';
      chip.innerHTML = '<span>' + m.name + (qty > 1 ? ' ×' + qty : '') + '</span><button type="button" title="Убрать">×</button>';
      chip.addEventListener('click', function(e) {
        e.stopPropagation();
        self.setModQty(id, 0);
      });
      line.appendChild(chip);
    });

    allBtn.classList.remove('hidden');
    allBtn.classList.toggle('highlight', activeIds.length >= 4 || st.drawerOpen);
    allBtn.textContent = st.drawerOpen ? 'Свернуть ▲' : ('Все (' + totalCount + ') · +' + totalModsSum + ' ₽ ⌄');

    drawer.classList.toggle('hidden', !st.drawerOpen);
    if (st.drawerOpen) {
      document.getElementById('drawer-title').textContent = 'Выбранные добавки (' + totalCount + ') · +' + totalModsSum + ' ₽';
      drawerList.innerHTML = '';
      activeIds.forEach(function(id) {
        var m = self.findModifierById(prod, id);
        if (!m) return;
        var qty = st.selectedMods[id];
        var item = document.createElement('div');
        item.className = 'drawer-item';
        item.innerHTML =
          '<span>' + m.name + '</span>' +
          '<span class="di-price">+' + (m.price * qty) + ' ₽</span>' +
          '<div class="di-step"><button type="button" class="dm">−</button><span>' + qty + '</span><button type="button" class="dp">+</button></div>' +
          '<button type="button" class="di-remove" title="Убрать добавку">×</button>';
        item.querySelector('.dm').addEventListener('click', function(e) { e.stopPropagation(); self.setModQty(id, qty - 1); });
        item.querySelector('.dp').addEventListener('click', function(e) { e.stopPropagation(); self.setModQty(id, qty + 1); });
        item.querySelector('.di-remove').addEventListener('click', function(e) { e.stopPropagation(); self.setModQty(id, 0); });
        drawerList.appendChild(item);
      });
    }
  },

  getRemovableArtHTML: function(ing) {
    var low = (ing || '').toLowerCase();
    var inlineMap = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
    var pngSrc = '';
    if (low.indexOf('лук') !== -1 && inlineMap['m-red-onion']) pngSrc = inlineMap['m-red-onion'];
    else if (low.indexOf('огур') !== -1 && inlineMap['m-pickles']) pngSrc = inlineMap['m-pickles'];
    else if ((low.indexOf('зелен') !== -1 || low.indexOf('укроп') !== -1) && inlineMap['m-herbs']) pngSrc = inlineMap['m-herbs'];
    else if (low.indexOf('халапен') !== -1 && inlineMap['m-jalapeno']) pngSrc = inlineMap['m-jalapeno'];
    else if (low.indexOf('шампиньон') !== -1 && inlineMap['m-mushrooms']) pngSrc = inlineMap['m-mushrooms'];

    if (pngSrc) {
      return '<img src="' + pngSrc + '" alt="' + ing + '" /><span class="ing-slash"></span>';
    }

    var body = '';
    if (low.indexOf('помид') !== -1 || low.indexOf('томат') !== -1) {
      body = '<circle cx="40" cy="34" r="20" fill="#EF4444" stroke="#B91C1C" stroke-width="2.5"/><circle cx="40" cy="34" r="13" fill="#FCA5A5"/><circle cx="33" cy="29" r="2.2" fill="#FEF08A"/><circle cx="47" cy="31" r="2.2" fill="#FEF08A"/><circle cx="36" cy="40" r="2.2" fill="#FEF08A"/><circle cx="45" cy="39" r="2.2" fill="#FEF08A"/>';
    } else if (low.indexOf('капуст') !== -1 || low.indexOf('салат') !== -1 || low.indexOf('айсберг') !== -1) {
      body = '<path d="M18 42 C16 22, 64 22, 62 42 C56 52, 24 52, 18 42 Z" fill="#4ADE80" stroke="#16A34A" stroke-width="2.5"/><path d="M26 38 Q40 24 54 38" fill="none" stroke="#DCFCE7" stroke-width="3" stroke-linecap="round"/>';
    } else if (low.indexOf('кукуруз') !== -1) {
      body = '<ellipse cx="40" cy="34" rx="14" ry="20" fill="#FACC15" stroke="#CA8A04" stroke-width="2.5"/><circle cx="36" cy="28" r="2.5" fill="#FEF08A"/><circle cx="44" cy="32" r="2.5" fill="#FEF08A"/><circle cx="38" cy="40" r="2.5" fill="#FEF08A"/>';
    } else if (low.indexOf('лёд') !== -1 || low.indexOf('лед') !== -1) {
      body = '<rect x="24" y="18" width="32" height="32" rx="8" fill="#BAE6FD" stroke="#38BDF8" stroke-width="2.5"/><path d="M30 24 L42 24" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>';
    } else if (low.indexOf('соус') !== -1 || low.indexOf('горчиц') !== -1 || low.indexOf('кетчуп') !== -1) {
      body = '<path d="M20 28 L60 28 L55 48 L25 48 Z" fill="#F3F4F6" stroke="#9CA3AF" stroke-width="2"/><ellipse cx="40" cy="28" rx="20" ry="7" fill="#EB7A67"/>';
    } else {
      body = '<circle cx="40" cy="34" r="19" fill="#FDBA74" stroke="#EA580C" stroke-width="2.5"/><circle cx="40" cy="34" r="10" fill="#FFF7ED"/>';
    }
    return '<svg viewBox="0 0 80 64" width="76" height="60">' + body + '</svg><span class="ing-slash"></span>';
  },

  renderRemovable: function(prod) {
    var self = this;
    var st = window.Kiosk.state;
    var block = document.getElementById('card-removable-block');
    var list = document.getElementById('card-removable-list');

    if (st.demoHideRemovable || !prod.removable || !prod.removable.length) {
      block.classList.add('hidden');
      return;
    }
    block.classList.remove('hidden');
    list.innerHTML = '';

    prod.removable.forEach(function(ing) {
      var isRem = !!st.removedIngs[ing];
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'ing-card' + (isRem ? ' removed' : '');
      card.innerHTML =
        '<div class="ing-art">' + self.getRemovableArtHTML(ing) + '</div>' +
        '<span class="ing-toggle-badge">' + (isRem ? '↺' : '×') + '</span>' +
        '<div class="ing-name">' + ing + '</div>' +
        '<div class="ing-state-label">' + (isRem ? 'Без этого' : 'В составе') + '</div>';
      card.addEventListener('click', function() {
        st.removedIngs[ing] = !isRem;
        self._photoPinned = false;
        self.recalcAutoSheetTop();
        self.renderRemovable(prod);
      });
      list.appendChild(card);
    });
  },

  buildModCardEl: function(m) {
    var self = this;
    var st = window.Kiosk.state;
    var qty = st.selectedMods[m.id] || 0;
    var card = document.createElement('div');
    card.className = 'mod-card' + (qty > 0 ? ' selected' : '');

    var controls = qty > 0
      ? '<div class="mod-qty-controls"><button class="mod-qty-btn m-dec">−</button><span class="mod-qty-val">' + qty + '</span><button class="mod-qty-btn m-inc">+</button></div>'
      : '';

    var inlineMap = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
    var customMod = st.customModPhotos && st.customModPhotos[m.id];
    var modImgSrc = (customMod && customMod.dataUrl) || inlineMap[m.id] || m.img || '';
    var fallbackSvg = self.getModAlphaSVG(m);
    var artInner = modImgSrc
      ? ('<img src="' + modImgSrc + '" alt="' + m.name + '" onerror="this.classList.add(\'hidden\'); if(this.nextElementSibling) this.nextElementSibling.classList.remove(\'hidden\');" /><div class="hidden" style="display:flex;align-items:center;justify-content:center;">' + fallbackSvg + '</div>')
      : fallbackSvg;

    card.innerHTML =
      '<div class="mod-alpha-art">' + artInner + '</div>' +
      '<div class="mod-name">' + m.name + '</div>' +
      '<div class="mod-price">+' + m.price + ' ₽</div>' +
      controls;

    card.addEventListener('click', function(e) {
      if (e.target.classList.contains('m-dec')) { self.setModQty(m.id, qty - 1); return; }
      if (e.target.classList.contains('m-inc')) { self.setModQty(m.id, qty + 1); return; }
      self.setModQty(m.id, qty > 0 ? qty + 1 : 1);
    });

    return card;
  },

  highlightModTab: function(groupId) {
    var tabs = document.querySelectorAll('#card-mod-tabs .mod-tab');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].classList.toggle('active', tabs[i].getAttribute('data-mod-tab') === groupId);
    }
  },

  renderModifiers: function(prod) {
    var self = this;
    var st = window.Kiosk.state;
    var block = document.getElementById('card-mods-block');
    var tabsEl = document.getElementById('card-mod-tabs');
    var contentEl = document.getElementById('card-mod-content');
    var landingBtn = document.getElementById('btn-toggle-mods-landing');

    if (st.demoHideModifiers || !prod.modGroupKey) {
      block.classList.add('hidden');
      return;
    }
    block.classList.remove('hidden');

    var groups = window.KioskData.MODIFIER_GROUPS[prod.modGroupKey] || [];
    var totalMods = this.getTotalModifiersCount(prod);

    if (landingBtn) {
      landingBtn.classList.toggle('hidden', totalMods <= 6);
      landingBtn.classList.toggle('active', !!st.modsLandingOpen);
      landingBtn.textContent = st.modsLandingOpen
        ? 'По вкладкам ⌄'
        : ('Все ' + totalMods + ' списком ⌃');
    }

    // Верхние кнопки групп модификаторов ВСЕГДА видны сверху (и в компактном виде, и в развёрнутом списке!)
    tabsEl.classList.remove('hidden');
    tabsEl.innerHTML = '';
    var activeGroup = groups[0];

    groups.forEach(function(g) {
      if (g.id === st.currentModTab) activeGroup = g;
      var btn = document.createElement('button');
      btn.className = 'mod-tab' + (g.id === st.currentModTab ? ' active' : '');
      btn.setAttribute('data-mod-tab', g.id);
      btn.textContent = g.name + ' (' + g.items.length + ')';
      btn.addEventListener('click', function() {
        st.currentModTab = g.id;
        if (st.modsLandingOpen) {
          self.highlightModTab(g.id);
          var secEl = contentEl.querySelector('[data-mod-sec="' + g.id + '"]');
          var sb = document.getElementById('sheet-scroll-body');
          if (secEl && sb) {
            sb.scrollTo({ top: Math.max(0, secEl.offsetTop - 76), behavior: 'smooth' });
          }
        } else {
          self.renderModifiers(prod);
        }
      });
      tabsEl.appendChild(btn);
    });

    contentEl.innerHTML = '';

    // РЕЖИМ ДЛИННОГО ЛЕНДИНГА (как в Додо Пицце): верхние кнопки закреплены сверху, а ниже все 20+ плашек рядами по секциям
    if (st.modsLandingOpen) {
      groups.forEach(function(g) {
        var sec = document.createElement('div');
        sec.className = 'mod-landing-section';
        sec.setAttribute('data-mod-sec', g.id);
        sec.innerHTML = '<div class="mod-landing-sec-title"><strong>' + g.name + '</strong><span>' + g.items.length + ' шт.</span></div>';

        var grid = document.createElement('div');
        grid.className = 'mod-grid';
        g.items.forEach(function(m) {
          grid.appendChild(self.buildModCardEl(m));
        });
        sec.appendChild(grid);
        contentEl.appendChild(sec);
      });

      var collapseBottom = document.createElement('button');
      collapseBottom.className = 'mod-expand-landing-btn';
      collapseBottom.innerHTML = '<span>🖼 Свернуть список и вернуть фото</span><span>⌄</span>';
      collapseBottom.addEventListener('click', function() {
        self.collapseToPhoto();
      });
      contentEl.appendChild(collapseBottom);
      return;
    }

    // ОБЫЧНЫЙ РЕЖИМ: активная группа + кнопка раскрытия всех 20 добавок вверх на фото
    if (!activeGroup) return;

    var gridEl = document.createElement('div');
    gridEl.className = 'mod-grid';
    activeGroup.items.forEach(function(m) {
      gridEl.appendChild(self.buildModCardEl(m));
    });
    contentEl.appendChild(gridEl);

    if (totalMods > 6) {
      var expandBtn = document.createElement('button');
      expandBtn.className = 'mod-expand-landing-btn';
      expandBtn.innerHTML = '<span>📜 Раскрыть все ' + totalMods + ' добавок вверх на фото</span><span>⌃</span>';
      expandBtn.addEventListener('click', function() {
        self.setModsLanding(true);
      });
      contentEl.appendChild(expandBtn);
    }
  },

  collapseToPhoto: function() {
    var st = window.Kiosk.state;
    st.modsLandingOpen = false;
    st.drawerOpen = false;
    this._scrollExpanded = false;
    this._photoPinned = true;
    var sb = document.getElementById('sheet-scroll-body');
    if (sb) sb.scrollTop = 0;
    var prod = window.Kiosk.getProduct(st.currentItemId);
    st.sheetTop = this.computeInitialSheetTop(prod);
    this.applyGlassParams();
    if (window.Kiosk.catalog && window.Kiosk.catalog.applyDealAnimMode) {
      window.Kiosk.catalog.applyDealAnimMode((window.Kiosk.state && window.Kiosk.state.dealAnimMode) || 'pulse');
    }
    this.renderSelectedModsBar(prod);
    this.renderModifiers(prod);
  },

  setModsLanding: function(open) {
    var st = window.Kiosk.state;
    st.modsLandingOpen = !!open;
    if (open) {
      this._photoPinned = false;
    } else {
      this._scrollExpanded = false;
      var sb = document.getElementById('sheet-scroll-body');
      if (sb) sb.scrollTop = 0;
    }
    this.recalcAutoSheetTop();
    var prod = window.Kiosk.getProduct(st.currentItemId);
    this.renderModifiers(prod);
  },

  setModQty: function(modId, newQty) {
    var st = window.Kiosk.state;
    this._photoPinned = false;
    if (newQty <= 0) {
      delete st.selectedMods[modId];
      st.selectedModsOrder = st.selectedModsOrder.filter(function(id) { return id !== modId; });
    } else {
      if (newQty > 5) newQty = 5;
      st.selectedMods[modId] = newQty;
      st.selectedModsOrder = [modId].concat(st.selectedModsOrder.filter(function(id) { return id !== modId; }));
    }
    var prod = window.Kiosk.getProduct(st.currentItemId);
    var effL = this.resolveCardLayout(prod);
    if (effL === 'split' && window.Kiosk.cardSplit) {
      window.Kiosk.cardSplit.render(prod, this.getCurrentSize(prod));
      return;
    }
    if (effL === 'bento' && window.Kiosk.cardBento) {
      window.Kiosk.cardBento.render(prod, this.getCurrentSize(prod));
      return;
    }
    this.recalcAutoSheetTop();
    this.renderSelectedModsBar(prod);
    this.renderModifiers(prod);
    this.renderDock(prod, this.getCurrentSize(prod));
    if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.refreshIfOpen) window.Kiosk.kbzhu.refreshIfOpen();
  },

  renderDock: function(prod, size) {
    var self = this;
    var st = window.Kiosk.state;
    var modsSum = 0;
    if (!st.demoHideModifiers) {
      Object.keys(st.selectedMods).forEach(function(id) {
        var m = self.findModifierById(prod, id);
        if (m) modsSum += m.price * st.selectedMods[id];
      });
    }
    var qtyValEl = document.getElementById('card-qty-val');
    var stepperEl = qtyValEl ? qtyValEl.closest('.qty-stepper') : null;
    if (stepperEl) {
      stepperEl.classList.toggle('hidden', !!st.demoHideQty);
    }
    if (st.demoHideQty) {
      st.cardQty = 1;
    }
    var unitPrice = size.price + modsSum;
    var total = unitPrice * st.cardQty;

    document.getElementById('dock-breakdown').textContent = st.demoHideModifiers
      ? ('База ' + size.price + ' ₽')
      : ('База ' + size.price + ' ₽ + допы ' + modsSum + ' ₽');
    document.getElementById('dock-unit-price').textContent = unitPrice + ' ₽';
    if (qtyValEl) qtyValEl.textContent = st.cardQty;
    document.getElementById('card-add-total').textContent = total + ' ₽';
  },

  getUpsells: function() {
    if (window.KioskData && window.KioskData.UPSELLS && window.KioskData.UPSELLS.length) {
      return window.KioskData.UPSELLS;
    }
    return [
      { id: 'u-fries', name: 'Картофель Фри M', sub: 'Хрустящий с морской солью', icon: '🍟', price: 159 },
      { id: 'u-sauce', name: 'Соус Сливочно-грибной', sub: 'Фирменный дип, 40 г', icon: '🥫', price: 49 },
      { id: 'u-bubble', name: 'Bubble Juice Манго 0.4', sub: 'С джус-боллами, 400 мл', icon: '🧋', price: 249 },
      { id: 'u-latte', name: 'Латте на зерне 0.4', sub: '100% арабика, 400 мл', icon: '☕', price: 219 }
    ];
  },

  renderAddUpsellOverlay: function() {
    var self = this;
    var st = window.Kiosk.state;
    var backdrop = document.getElementById('card-upsell-backdrop');
    if (!backdrop) return;

    backdrop.classList.toggle('hidden', !this._addUpsellOpen);
    if (!this._addUpsellOpen) return;

    var badge = document.getElementById('card-upsell-badge');
    if (badge) {
      badge.textContent = '✓ Добавлено: ' + (this._addUpsellItemName || 'Блюдо');
    }

    var totalQty = 0;
    var totalSum = 0;
    (st.cart || []).forEach(function(it) {
      totalQty += it.qty;
      totalSum += it.unitPrice * it.qty;
    });

    var toCartBtn = document.getElementById('card-upsell-cart-btn');
    if (toCartBtn) {
      toCartBtn.textContent = 'В корзину (' + totalQty + ') · ' + totalSum + ' ₽ →';
    }

    var allUpsells = this.getUpsells();
    var catsWrap = document.getElementById('card-upsell-cats');
    var expandBtn = document.getElementById('card-upsell-expand-btn');
    var grid = document.getElementById('card-upsell-grid');
    if (!grid) return;

    if (expandBtn) {
      expandBtn.classList.toggle('hidden', allUpsells.length <= 4);
      expandBtn.textContent = self._addUpsellExpanded
        ? 'Свернуть до 4 популярных ▲'
        : ('➕ Ещё · Показать весь список (' + allUpsells.length + ') ⌄');
    }

    if (catsWrap) {
      catsWrap.classList.toggle('hidden', !self._addUpsellExpanded);
      catsWrap.innerHTML = '';
      if (self._addUpsellExpanded) {
        var cats = ['Все'];
        allUpsells.forEach(function(item) {
          if (item.cat && cats.indexOf(item.cat) === -1) cats.push(item.cat);
        });
        cats.forEach(function(catName) {
          var pill = document.createElement('button');
          pill.type = 'button';
          pill.className = 'upsell-cat-pill' + (self._addUpsellCat === catName ? ' active' : '');
          pill.textContent = catName === 'Все' ? ('Все (' + allUpsells.length + ')') : catName;
          pill.addEventListener('click', function() {
            self._addUpsellCat = catName;
            self.renderAddUpsellOverlay();
          });
          catsWrap.appendChild(pill);
        });
      }
    }

    grid.classList.toggle('expanded-scroll', !!self._addUpsellExpanded);
    grid.innerHTML = '';

    var visibleList = self._addUpsellExpanded
      ? allUpsells.filter(function(u) { return self._addUpsellCat === 'Все' || u.cat === self._addUpsellCat; })
      : allUpsells.slice(0, 4);

    visibleList.forEach(function(u) {
      var isAdded = !!self._addUpsellAdded[u.id];
      var tile = document.createElement('div');
      tile.className = 'card-upsell-tile' + (isAdded ? ' added' : '');
      tile.innerHTML =
        '<div class="c-u-left">' +
          '<div class="c-u-ico">' + u.icon + '</div>' +
          '<div>' +
            '<div class="c-u-name">' + u.name + '</div>' +
            '<div class="c-u-sub">' + (u.sub || 'К вашему заказу') + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="c-u-price">' + (isAdded ? '✓ В заказе' : ('+' + u.price + ' ₽')) + '</div>';

      tile.addEventListener('click', function() {
        if (self._addUpsellAdded[u.id]) {
          // Убрать при повторном нажатии
          var cid = self._addUpsellAdded[u.id];
          st.cart = (st.cart || []).filter(function(item) { return item.id !== cid; });
          delete self._addUpsellAdded[u.id];
        } else {
          var newId = Date.now() + Math.random();
          self._addUpsellAdded[u.id] = newId;
          st.cart.push({
            id: newId,
            upsellId: u.id,
            productId: u.productId || null,
            sizeKey: u.sizeKey || null,
            name: u.name,
            sizeLabel: 'Допродажа',
            qty: 1,
            unitPrice: u.price,
            selectedMods: {},
            selectedModsOrder: [],
            removedIngs: {},
            mods: [],
            removed: []
          });
          if (window.Kiosk.animateFlyToCart) {
            window.Kiosk.animateFlyToCart(tile, { icon: u.icon || '🍟' });
          }
        }
        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        self.renderAddUpsellOverlay();
      });

      grid.appendChild(tile);
    });
  },

  addCurrentItemToCart: function(sourceEl) {
    var self = this;
    var st = window.Kiosk.state;
    var prod = window.Kiosk.getProduct(st.currentItemId);
    var size = self.getCurrentSize(prod);
    var modsList = [];
    var modsSum = 0;

    if (!st.demoHideModifiers) {
      (st.selectedModsOrder || []).forEach(function(id) {
        var qty = st.selectedMods[id];
        var m = self.findModifierById(prod, id);
        if (m && qty > 0) {
          modsSum += m.price * qty;
          modsList.push(m.name + (qty > 1 ? ' ×' + qty : ''));
        }
      });
    }

    var removedList = !st.demoHideRemovable
      ? Object.keys(st.removedIngs || {}).filter(function(k) { return st.removedIngs[k]; })
      : [];

    var existingItem = (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0 && st.cart) ? st.cart[st.editingCartIndex] : null;
    var builtCartItem = {
      id: existingItem ? existingItem.id : Date.now(),
      productId: prod.id,
      sizeKey: size.key,
      name: prod.name,
      sizeLabel: size.label,
      qty: st.cardQty,
      unitPrice: size.price + modsSum,
      selectedMods: st.demoHideModifiers ? {} : Object.assign({}, st.selectedMods),
      selectedModsOrder: st.demoHideModifiers ? [] : (st.selectedModsOrder || []).slice(),
      removedIngs: st.demoHideRemovable ? {} : Object.assign({}, st.removedIngs),
      mods: modsList,
      removed: removedList
    };

    if (existingItem) {
      st.cart[st.editingCartIndex] = builtCartItem;
      st.editingCartIndex = null;
      if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
      if (window.Kiosk.showToast) window.Kiosk.showToast('✓ Изменения в корзине сохранены');
      window.Kiosk.router.go('cart');
      return;
    }

    st.cart = st.cart || [];
    st.cart.push(builtCartItem);

    if (window.Kiosk.animateFlyToCart) {
      var im = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
      var flyImg = '';
      if (size.img && size.img.indexOf('shaurma-mushroom-alpha.png') !== -1 && im['shaurma-mushroom-alpha']) {
        flyImg = im['shaurma-mushroom-alpha'];
      } else if (size.img) {
        var cupM = size.img.match(/cup-cappuccino-(03|04|05)\.png/);
        if (cupM && im['cup-cappuccino-' + cupM[1]]) flyImg = im['cup-cappuccino-' + cupM[1]];
      }
      window.Kiosk.animateFlyToCart(sourceEl || document.getElementById('card-add-btn'), { imgSrc: flyImg, icon: '🌯' });
    }

    if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();

    if (st.upsellOnAdd !== false && prod.category !== 'sauces') {
      self._addUpsellOpen = true;
      self._addUpsellExpanded = false;
      self._addUpsellCat = 'Все';
      self._addUpsellItemName = prod.name + ' (' + size.key + ')';
      self._addUpsellAdded = {};
      self.renderAddUpsellOverlay();
    } else {
      if (window.Kiosk.showToast) window.Kiosk.showToast('Добавлено: ' + prod.name + ' (' + size.key + ')');
      window.Kiosk.router.go('catalog');
    }
  },

  bindEvents: function() {
    var self = this;
    var st = window.Kiosk.state;

    var kcalPillBind = document.getElementById('card-kcal-pill');
    if (kcalPillBind) {
      kcalPillBind.addEventListener('click', function() {
        if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.togglePopover) {
          window.Kiosk.kbzhu.togglePopover();
        }
      });
    }

    document.getElementById('card-back-btn').addEventListener('click', function() {
      if (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0) {
        st.editingCartIndex = null;
        window.Kiosk.router.go('cart');
      } else {
        window.Kiosk.router.go('catalog');
      }
    });

    var cardMediaBtn = document.getElementById('card-media-btn');
    if (cardMediaBtn) {
      cardMediaBtn.addEventListener('click', function() {
        st.mediaMode = (st.mediaMode === 'photo') ? 'video' : 'photo';
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.syncMediaModeButtons();
        self.render();
        if (window.Kiosk.catalog) {
          window.Kiosk.catalog.syncMediaBtn();
          window.Kiosk.catalog.renderCatalogContent();
        }
        if (window.Kiosk.showToast) {
          window.Kiosk.showToast(st.mediaMode === 'photo' ? '🖼 Режим: Фото + живой пар' : '🎬 Режим: Видеолуп блюда');
        }
      });
    }

    document.getElementById('card-theme-btn').addEventListener('click', function() {
      st.glassTheme = st.glassTheme === 'dark' ? 'light' : 'dark';
      if (st.glassTheme === 'light' && st.glassTintHex === '#12161F') {
        st.glassTintHex = '#E2E8F0';
      } else if (st.glassTheme === 'dark' && st.glassTintHex === '#E2E8F0') {
        st.glassTintHex = '#12161F';
      }
      if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
      self.applyGlassParams();
      self.render();
      if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.refreshIfOpen) window.Kiosk.kbzhu.refreshIfOpen();
    });

    var collapsePhotoBtn = document.getElementById('sheet-collapse-photo-btn');
    if (collapsePhotoBtn) {
      collapsePhotoBtn.addEventListener('click', function() {
        self.collapseToPhoto();
      });
    }

    var toggleLandingBtn = document.getElementById('btn-toggle-mods-landing');
    if (toggleLandingBtn) {
      toggleLandingBtn.addEventListener('click', function() {
        self.setModsLanding(!st.modsLandingOpen);
      });
    }

    // Автоподъём шторки при прокрутке модификаторов вниз и возврат к фото наверху
    var scrollBody = document.getElementById('sheet-scroll-body');
    if (scrollBody) {
      scrollBody.addEventListener('scroll', function() {
        if (st.modsLandingOpen) {
          var secs = scrollBody.querySelectorAll('.mod-landing-section');
          var topMark = scrollBody.scrollTop + 110;
          var activeSecId = null;
          for (var i = 0; i < secs.length; i++) {
            if (secs[i].offsetTop <= topMark) {
              activeSecId = secs[i].getAttribute('data-mod-sec');
            }
          }
          if (activeSecId && activeSecId !== st.currentModTab) {
            st.currentModTab = activeSecId;
            self.highlightModTab(activeSecId);
          }
          return;
        }
        if (!st.autoFitSheet) return;
        if (scrollBody.scrollTop > 18) self._photoPinned = false;
        var shouldExpand = scrollBody.scrollTop > 18;
        if (shouldExpand !== self._scrollExpanded) {
          self._scrollExpanded = shouldExpand;
          self.recalcAutoSheetTop();
        }
      }, { passive: true });
    }

    document.getElementById('sel-all-btn').addEventListener('click', function() {
      st.drawerOpen = !st.drawerOpen;
      self.renderSelectedModsBar(window.Kiosk.getProduct(st.currentItemId));
    });

    document.getElementById('drawer-clear-btn').addEventListener('click', function() {
      st.selectedMods = {};
      st.selectedModsOrder = [];
      st.drawerOpen = false;
      self.recalcAutoSheetTop();
      self.render();
    });

    document.getElementById('card-qty-minus').addEventListener('click', function() {
      if (st.cardQty > 1) {
        st.cardQty--;
        var prod = window.Kiosk.getProduct(st.currentItemId);
        self.renderDock(prod, self.getCurrentSize(prod));
      }
    });

    document.getElementById('card-qty-plus').addEventListener('click', function() {
      if (st.cardQty < 20) {
        st.cardQty++;
        var prod = window.Kiosk.getProduct(st.currentItemId);
        self.renderDock(prod, self.getCurrentSize(prod));
      }
    });

    document.getElementById('card-add-btn').addEventListener('click', function() {
      var heroSrc = document.getElementById('card-photo-stage') || document.getElementById('card-add-btn');
      self.addCurrentItemToCart(heroSrc);
    });

    var cardUpsellExpand = document.getElementById('card-upsell-expand-btn');
    if (cardUpsellExpand) {
      cardUpsellExpand.addEventListener('click', function() {
        self._addUpsellExpanded = !self._addUpsellExpanded;
        if (!self._addUpsellExpanded) self._addUpsellCat = 'Все';
        self.renderAddUpsellOverlay();
      });
    }

    var cardUpsellSkip = document.getElementById('card-upsell-skip-btn');
    if (cardUpsellSkip) {
      cardUpsellSkip.addEventListener('click', function() {
        self._addUpsellOpen = false;
        self.renderAddUpsellOverlay();
        window.Kiosk.router.go('catalog');
      });
    }

    var cardUpsellCart = document.getElementById('card-upsell-cart-btn');
    if (cardUpsellCart) {
      cardUpsellCart.addEventListener('click', function() {
        self._addUpsellOpen = false;
        self.renderAddUpsellOverlay();
        window.Kiosk.router.go('cart');
      });
    }

    var grabber = document.getElementById('sheet-grabber-hit');
    var sheetEl = document.getElementById('card-glass-sheet');
    if (grabber && sheetEl) {
      var dragStartY = null;
      var dragStartTop = 600;
      grabber.addEventListener('pointerdown', function(e) {
        dragStartY = e.clientY;
        dragStartTop = typeof st.sheetTop === 'number' ? st.sheetTop : 600;
        sheetEl.classList.add('dragging');
        if (grabber.setPointerCapture) grabber.setPointerCapture(e.pointerId);
      });
      grabber.addEventListener('pointermove', function(e) {
        if (dragStartY === null) return;
        var scaler = document.getElementById('kiosk-scaler');
        var ratio = scaler ? (scaler.getBoundingClientRect().height / 1920) : 0.5;
        if (!ratio || ratio < 0.1) ratio = 0.5;
        var dy = (e.clientY - dragStartY) / ratio;
        var nextTop = Math.round(Math.max(124, Math.min(840, dragStartTop + dy)));
        st.sheetTop = nextTop;
        var prevLanding = !!st.modsLandingOpen;
        st.modsLandingOpen = nextTop <= 180;
        self.applyGlassParams();
        if (prevLanding !== st.modsLandingOpen) {
          self.renderModifiers(window.Kiosk.getProduct(st.currentItemId));
        }
      });
      var endDrag = function() {
        dragStartY = null;
        sheetEl.classList.remove('dragging');
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
      };
      grabber.addEventListener('pointerup', endDrag);
      grabber.addEventListener('pointercancel', endDrag);
    }

    var stage = document.getElementById('card-photo-stage');
    stage.addEventListener('click', function() {
      var prod = window.Kiosk.getProduct(st.currentItemId);
      var startTop = self.computeInitialSheetTop(prod);
      if ((st.sheetTop || 600) < startTop - 25) {
        self.collapseToPhoto();
      }
    });
    stage.addEventListener('dragover', function(e) { e.preventDefault(); stage.classList.add('drag-over'); });
    stage.addEventListener('dragleave', function() { stage.classList.remove('drag-over'); });
    stage.addEventListener('drop', function(e) {
      e.preventDefault();
      stage.classList.remove('drag-over');
      var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!file) return;
      if (file.type.indexOf('video/') === 0) {
        self.loadCardVideoFile(st.currentItemId, file);
      } else if (file.type.indexOf('image/') === 0) {
        self.loadPhotoFile(st.currentItemId, st.currentSizeKey, file);
      }
    });
  },

  loadCardVideoFile: function(itemId, file) {
    var st = window.Kiosk.state;
    st.mediaMode = 'video';
    this.syncMediaModeButtons();
    st.customCardVideos = st.customCardVideos || {};
    var objUrl = URL.createObjectURL(file);
    st.customCardVideos[itemId] = { url: objUrl, fileName: file.name };
    // Также ставим на флагманскую карточку каталога, если загружено на текущее блюдо
    if (itemId === 'shaurma-mushroom') {
      st.customCardVideos['*'] = { url: objUrl, fileName: file.name };
    }
    this.render();
    if (window.Kiosk.catalog) window.Kiosk.catalog.renderCatalogContent();
    if (window.Kiosk.showToast) window.Kiosk.showToast('🎬 Видео загружено в карточку: ' + file.name);
  },

  loadPhotoFile: function(itemId, sizeKey, file) {
    var self = this;
    var reader = new FileReader();
    reader.onload = function(ev) {
      var st = window.Kiosk.state;
      st.customPhotos = st.customPhotos || {};
      st.customPhotos[itemId] = st.customPhotos[itemId] || {};
      st.customPhotos[itemId][sizeKey] = { dataUrl: ev.target.result, fileName: file.name };
      st.currentItemId = itemId;
      st.currentSizeKey = sizeKey;
      st.modsLandingOpen = false;
      self._scrollExpanded = false;
      var prod = window.Kiosk.getProduct(itemId);
      st.sheetTop = self.computeInitialSheetTop(prod);
      self.applyGlassParams();
      window.Kiosk.router.go('card');
      if (window.Kiosk.catalog) window.Kiosk.catalog.renderCatalogContent();
      if (window.Kiosk.showToast) window.Kiosk.showToast('Фото для ' + sizeKey + ' загружено и подстроено');
    };
    reader.readAsDataURL(file);
  },

  renderStudioUploads: function(prod) {
    var self = this;
    var st = window.Kiosk.state;
    var wrap = document.getElementById('studio-uploads-container');
    if (!wrap) return;
    wrap.innerHTML = '';

    var customForItem = (st.customPhotos && st.customPhotos[prod.id]) || {};

    prod.sizes.forEach(function(sz) {
      var uploaded = customForItem[sz.key];
      var row = document.createElement('div');
      row.className = 'studio-upload-row' + (sz.key === st.currentSizeKey ? ' active-size' : '');

      var input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.className = 'hidden';
      input.addEventListener('change', function() {
        var file = this.files && this.files[0];
        if (file) self.loadPhotoFile(prod.id, sz.key, file);
      });

      var tag = document.createElement('span');
      tag.className = 'studio-size-tag';
      tag.textContent = sz.key;

      var hasBuiltIn = !!(sz.img || sz.imgBg);
      var status = document.createElement('span');
      status.className = 'studio-status' + ((uploaded || hasBuiltIn) ? ' ok' : '');
      status.textContent = uploaded ? ('✓ ' + uploaded.fileName) : (hasBuiltIn ? '✓ Фото (альфа + фон)' : 'SVG-заглушка');

      var btn = document.createElement('button');
      btn.className = 'studio-file-btn';
      btn.textContent = uploaded ? 'Заменить' : 'Фото';
      btn.addEventListener('click', function() { input.click(); });

      row.appendChild(tag);
      row.appendChild(status);
      row.appendChild(btn);

      if (uploaded) {
        var del = document.createElement('button');
        del.className = 'studio-reset-btn';
        del.textContent = '×';
        del.addEventListener('click', function() {
          delete st.customPhotos[prod.id][sz.key];
          self.render();
          if (window.Kiosk.catalog) window.Kiosk.catalog.renderCatalogContent();
        });
        row.appendChild(del);
      }

      row.appendChild(input);
      wrap.appendChild(row);
    });

    // Загрузка PNG (альфа) на любой модификатор прямо в Студии
    if (prod.modGroupKey) {
      var groups = window.KioskData.MODIFIER_GROUPS[prod.modGroupKey] || [];
      var allMods = [];
      groups.forEach(function(g) {
        (g.items || []).forEach(function(m) { allMods.push(m); });
      });
      if (allMods.length) {
        var modBox = document.createElement('div');
        modBox.style.cssText = 'margin-top:8px; padding-top:8px; border-top:1px solid #2D313C; display:flex; flex-direction:column; gap:6px;';
        modBox.innerHTML = '<div style="font-size:11px; color:#9CA3AF; font-weight:700;">Фото модификатора (PNG альфа):</div>';

        var rowM = document.createElement('div');
        rowM.style.cssText = 'display:flex; gap:6px; align-items:center;';

        var sel = document.createElement('select');
        sel.style.cssText = 'flex:1; background:#16181D; color:#fff; border:1px solid #2D313C; border-radius:8px; padding:6px 8px; font-size:11px; min-width:0;';
        allMods.forEach(function(m) {
          var opt = document.createElement('option');
          opt.value = m.id;
          var hasCustom = st.customModPhotos && st.customModPhotos[m.id];
          opt.textContent = (hasCustom ? '✓ ' : '') + m.name;
          sel.appendChild(opt);
        });

        var inpM = document.createElement('input');
        inpM.type = 'file';
        inpM.accept = 'image/*';
        inpM.className = 'hidden';
        inpM.addEventListener('change', function() {
          var file = this.files && this.files[0];
          if (!file) return;
          var modId = sel.value;
          var reader = new FileReader();
          reader.onload = function(ev) {
            st.customModPhotos = st.customModPhotos || {};
            st.customModPhotos[modId] = { dataUrl: ev.target.result, fileName: file.name };
            self.render();
            if (window.Kiosk.showToast) window.Kiosk.showToast('PNG загружен на модификатор');
          };
          reader.readAsDataURL(file);
        });

        var btnM = document.createElement('button');
        btnM.className = 'studio-file-btn';
        btnM.textContent = 'PNG';
        btnM.addEventListener('click', function() { inpM.click(); });

        rowM.appendChild(sel);
        rowM.appendChild(btnM);
        rowM.appendChild(inpM);
        modBox.appendChild(rowM);
        wrap.appendChild(modBox);
      }
    }
  },

  bindStudioEvents: function() {
    var self = this;
    var st = window.Kiosk.state;

    var layBtns = document.querySelectorAll('[data-set-card-layout]');
    for (var lb = 0; lb < layBtns.length; lb++) {
      if (layBtns[lb]._bound) continue;
      layBtns[lb]._bound = true;
      layBtns[lb].addEventListener('click', function() {
        self.setCardLayout(this.getAttribute('data-set-card-layout'));
      });
    }
    this.syncLayoutButtons();

    var vidTopBtn = document.getElementById('mode-video-top-btn');
    var pngBtn = document.getElementById('mode-png-btn');
    var jpgBtn = document.getElementById('mode-jpg-btn');

    var switchToVideoMode = function() {
      st.mediaMode = 'video';
      var curProd = window.Kiosk.getProduct(st.currentItemId);
      var customVids = st.customCardVideos || {};
      var hasVid = !!(curProd && ((customVids[curProd.id] && customVids[curProd.id].url) || (curProd.featured && customVids['*'] && customVids['*'].url) || curProd.video));
      if (!hasVid) {
        self.open('shaurma-mushroom');
        if (window.Kiosk.showToast) window.Kiosk.showToast('🎬 Включено видео — открыта Грибная Шаурма');
      }
      self.syncMediaModeButtons();
      if (window.Kiosk.catalog) {
        window.Kiosk.catalog.syncMediaBtn();
        window.Kiosk.catalog.renderCatalogContent();
      }
      if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
      self.render();
    };

    if (vidTopBtn) {
      vidTopBtn.addEventListener('click', switchToVideoMode);
    }

    if (pngBtn && jpgBtn) {
      pngBtn.addEventListener('click', function() {
        st.photoMode = 'png';
        st.mediaMode = 'photo';
        self.syncMediaModeButtons();
        if (window.Kiosk.catalog) window.Kiosk.catalog.syncMediaBtn();
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.render();
        if (window.Kiosk.catalog) window.Kiosk.catalog.renderCatalogContent();
      });
      jpgBtn.addEventListener('click', function() {
        st.photoMode = 'jpg';
        st.mediaMode = 'photo';
        self.syncMediaModeButtons();
        if (window.Kiosk.catalog) window.Kiosk.catalog.syncMediaBtn();
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.render();
        if (window.Kiosk.catalog) window.Kiosk.catalog.renderCatalogContent();
      });
    }

    var mediaModeBtns = document.querySelectorAll('[data-media-mode]');
    for (var mm = 0; mm < mediaModeBtns.length; mm++) {
      mediaModeBtns[mm].classList.toggle('active', mediaModeBtns[mm].getAttribute('data-media-mode') === (st.mediaMode || 'video'));
      mediaModeBtns[mm].addEventListener('click', function() {
        var val = this.getAttribute('data-media-mode');
        if (val === 'video') {
          switchToVideoMode();
          return;
        }
        st.mediaMode = val;
        self.syncMediaModeButtons();
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.render();
        if (window.Kiosk.catalog) {
          window.Kiosk.catalog.syncMediaBtn();
          window.Kiosk.catalog.renderCatalogContent();
        }
      });
    }

    var upsellAddBtn = document.getElementById('btn-toggle-upsell-add');
    if (upsellAddBtn) {
      upsellAddBtn.classList.toggle('active', st.upsellOnAdd !== false);
      upsellAddBtn.textContent = (st.upsellOnAdd !== false) ? '🎁 Допродажи при добавлении: ВКЛ' : '🎁 Допродажи при добавлении: ВЫКЛ';
      upsellAddBtn.addEventListener('click', function() {
        st.upsellOnAdd = !(st.upsellOnAdd !== false);
        upsellAddBtn.classList.toggle('active', st.upsellOnAdd);
        upsellAddBtn.textContent = st.upsellOnAdd ? '🎁 Допродажи при добавлении: ВКЛ' : '🎁 Допродажи при добавлении: ВЫКЛ';
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
      });
    }

    var bindDemoToggle = function(btnId, stateKey, labelOn, labelOff, refreshCatalog) {
      var btn = document.getElementById(btnId);
      if (!btn || btn._bound) return;
      btn._bound = true;
      var sync = function() {
        var isHidden = !!window.Kiosk.state[stateKey];
        btn.classList.toggle('active', !isHidden);
        btn.textContent = isHidden ? labelOff : labelOn;
      };
      sync();
      btn.addEventListener('click', function() {
        window.Kiosk.state[stateKey] = !window.Kiosk.state[stateKey];
        sync();
        self.recalcAutoSheetTop();
        self.render();
        if (refreshCatalog && window.Kiosk.catalog && window.Kiosk.catalog.renderCatalogContent) {
          window.Kiosk.catalog.renderCatalogContent();
        }
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
      });
    };

    bindDemoToggle('btn-toggle-demo-removable', 'demoHideRemovable', '🥗 В составе: ВКЛ', '🥗 В составе: ВЫКЛ', false);
    bindDemoToggle('btn-toggle-demo-modifiers', 'demoHideModifiers', '➕ Добавки: ВКЛ', '➕ Добавки: ВЫКЛ', false);
    bindDemoToggle('btn-toggle-demo-sizes', 'demoHideSizes', '📏 Размеры: ВКЛ', '📏 Размеры: ВЫКЛ', false);
    bindDemoToggle('btn-toggle-demo-weight', 'demoHideWeight', '⚖️ Вес: ВКЛ', '⚖️ Вес: ВЫКЛ', true);
    bindDemoToggle('btn-toggle-demo-qty', 'demoHideQty', '🔢 Количество (− 1 +) внизу: ВКЛ', '🔢 Количество (− 1 +) внизу: ВЫКЛ', false);
    var autoFitBtn = document.getElementById('btn-toggle-autofit');
    if (autoFitBtn) {
      autoFitBtn.classList.toggle('active', !!st.autoFitSheet);
      autoFitBtn.textContent = st.autoFitSheet ? '✨ Автоподстройка: ВКЛ' : '✨ Автоподстройка: ВЫКЛ';
      autoFitBtn.addEventListener('click', function() {
        st.autoFitSheet = !st.autoFitSheet;
        autoFitBtn.classList.toggle('active', st.autoFitSheet);
        autoFitBtn.textContent = st.autoFitSheet ? '✨ Автоподстройка: ВКЛ' : '✨ Автоподстройка: ВЫКЛ';
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.recalcAutoSheetTop();
      });
    }

    var rBlur = document.getElementById('range-blur');
    if (rBlur) {
      rBlur.value = st.sheetBlur;
      rBlur.addEventListener('input', function() {
        st.sheetBlur = parseInt(this.value, 10);
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.applyGlassParams();
      });
    }

    var rAlpha = document.getElementById('range-alpha');
    if (rAlpha) {
      rAlpha.value = Math.round(st.sheetAlpha * 100);
      rAlpha.addEventListener('input', function() {
        st.sheetAlpha = parseInt(this.value, 10) / 100;
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.applyGlassParams();
      });
    }

    var swatches = document.querySelectorAll('[data-glass-swatch]');
    for (var sw = 0; sw < swatches.length; sw++) {
      swatches[sw].addEventListener('click', function() {
        var hex = this.getAttribute('data-glass-swatch');
        st.glassTintHex = hex;
        if (hex === '#12161F' || hex === '#E2E8F0') {
          st.glassTintStrength = 12;
        } else if ((st.glassTintStrength || 0) < 18) {
          st.glassTintStrength = 24;
        }
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.applyGlassParams();
      });
    }

    var colorPicker = document.getElementById('input-glass-color');
    if (colorPicker) {
      colorPicker.value = st.glassTintHex || '#12161F';
      colorPicker.addEventListener('input', function() {
        st.glassTintHex = this.value.toUpperCase();
        if ((st.glassTintStrength || 0) < 15) st.glassTintStrength = 24;
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.applyGlassParams();
      });
    }

    var rHue = document.getElementById('range-glass-hue');
    if (rHue) {
      rHue.addEventListener('input', function() {
        var hue = parseInt(this.value, 10);
        st.glassTintHex = self.hslToHex(hue, 72, st.glassTheme === 'light' ? 68 : 42);
        if ((st.glassTintStrength || 0) < 15) st.glassTintStrength = 24;
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.applyGlassParams();
      });
    }

    var rTintStr = document.getElementById('range-tint-strength');
    if (rTintStr) {
      rTintStr.value = typeof st.glassTintStrength === 'number' ? st.glassTintStrength : 12;
      rTintStr.addEventListener('input', function() {
        st.glassTintStrength = parseInt(this.value, 10);
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.applyGlassParams();
      });
    }

    var rSat = document.getElementById('range-glass-sat');
    if (rSat) {
      rSat.value = typeof st.glassSat === 'number' ? st.glassSat : 135;
      rSat.addEventListener('input', function() {
        st.glassSat = parseInt(this.value, 10);
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.applyGlassParams();
      });
    }

    var rPhotoScale = document.getElementById('range-photo-scale');
    if (rPhotoScale) {
      rPhotoScale.value = st.photoScale;
      rPhotoScale.addEventListener('input', function() {
        st.photoScale = parseInt(this.value, 10);
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.applyGlassParams();
        var prod = window.Kiosk.getProduct(st.currentItemId);
        self.renderPhoto(prod, self.getCurrentSize(prod));
      });
    }

    var rPhotoY = document.getElementById('range-photo-y');
    if (rPhotoY) {
      rPhotoY.value = st.photoOffsetY;
      rPhotoY.addEventListener('input', function() {
        st.photoOffsetY = parseInt(this.value, 10);
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.applyGlassParams();
        var prod = window.Kiosk.getProduct(st.currentItemId);
        self.renderPhoto(prod, self.getCurrentSize(prod));
      });
    }

    var rSheetTop = document.getElementById('range-sheet-top');
    if (rSheetTop) {
      rSheetTop.value = st.baseSheetTop;
      rSheetTop.addEventListener('input', function() {
        var val = parseInt(this.value, 10);
        st.baseSheetTop = val;
        st.sheetTop = val;
        st.modsLandingOpen = val <= 180;
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.applyGlassParams();
      });
    }

    var exportMediaBtn = document.getElementById('btn-export-custom-media');
    if (exportMediaBtn && !exportMediaBtn._bound) {
      exportMediaBtn._bound = true;
      exportMediaBtn.addEventListener('click', function() {
        if (window.Kiosk.exportCustomMediaFile) window.Kiosk.exportCustomMediaFile();
      });
    }
    var btnResetLayout = document.getElementById('btn-reset-layout');
    if (btnResetLayout) {
      btnResetLayout.addEventListener('click', function() {
        if (window.Kiosk.resetPrefs) window.Kiosk.resetPrefs();
        st.modsLandingOpen = false;
        self._scrollExpanded = false;
        self.applyGlassParams();
        self.render();
        if (window.Kiosk.catalog) window.Kiosk.catalog.renderCatalogContent();
        if (window.Kiosk.showToast) window.Kiosk.showToast('Все настройки сброшены к стандартным');
      });
    }

    var xrayBtn = document.getElementById('btn-xray');
    if (xrayBtn) {
      xrayBtn.addEventListener('click', function() {
        self.setXray(!st.xray);
      });
    }

    var presetBtn = document.getElementById('btn-preset-6mods');
    if (presetBtn) {
      presetBtn.addEventListener('click', function() {
        self.open('shaurma-mushroom');
        var preset = ['m-mush-sauce', 'm-cheddar', 'm-mushrooms', 'm-bacon', 'm-jalapeno', 'm-fried-onion'];
        preset.forEach(function(id) { st.selectedMods[id] = 1; });
        st.selectedModsOrder = preset.slice().reverse();
        self.recalcAutoSheetTop();
        window.Kiosk.router.go('card');
        if (window.Kiosk.showToast) window.Kiosk.showToast('Выбрано 6 добавок — шторка поднялась на фото');
      });
    }

    var cardVidBtn = document.getElementById('btn-upload-card-video');
    var cardVidInp = document.getElementById('input-card-video-file');
    var cardVidClear = document.getElementById('btn-clear-card-video');
    if (cardVidBtn && cardVidInp) {
      cardVidBtn.addEventListener('click', function() { cardVidInp.click(); });
      cardVidInp.addEventListener('change', function() {
        var file = this.files && this.files[0];
        if (!file) return;
        self.loadCardVideoFile(st.currentItemId, file);
        if (cardVidClear) cardVidClear.classList.remove('hidden');
        window.Kiosk.router.go('card');
      });
    }
    if (cardVidClear) {
      cardVidClear.addEventListener('click', function() {
        st.customCardVideos = {};
        cardVidClear.classList.add('hidden');
        self.render();
        if (window.Kiosk.catalog) window.Kiosk.catalog.renderCatalogContent();
        if (window.Kiosk.showToast) window.Kiosk.showToast('Видео убрано — включён живой пар на фото');
      });
    }

    var steamBtns = document.querySelectorAll('[data-steam-mode]');
    for (var sm = 0; sm < steamBtns.length; sm++) {
      steamBtns[sm].classList.toggle('active', steamBtns[sm].getAttribute('data-steam-mode') === (st.steamMode || 'hot'));
      steamBtns[sm].addEventListener('click', function() {
        var val = this.getAttribute('data-steam-mode');
        st.steamMode = val;
        for (var k = 0; k < steamBtns.length; k++) {
          steamBtns[k].classList.toggle('active', steamBtns[k].getAttribute('data-steam-mode') === val);
        }
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.render();
        if (window.Kiosk.catalog) window.Kiosk.catalog.renderCatalogContent();
      });
    }

    var dealAnimBtns = document.querySelectorAll('[data-deal-anim]');
    for (var da = 0; da < dealAnimBtns.length; da++) {
      dealAnimBtns[da].addEventListener('click', function() {
        var mode = this.getAttribute('data-deal-anim');
        if (window.Kiosk.catalog && window.Kiosk.catalog.applyDealAnimMode) {
          window.Kiosk.catalog.applyDealAnimMode(mode);
        } else {
          st.dealAnimMode = mode;
        }
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
      });
    }

    var preset20Btn = document.getElementById('btn-preset-20mods');
    if (preset20Btn) {
      preset20Btn.addEventListener('click', function() {
        self.open('shaurma-mushroom');
        window.Kiosk.router.go('card');
        self.setModsLanding(true);
        if (window.Kiosk.showToast) window.Kiosk.showToast('Раскрыты все 20 добавок вверх на фото');
      });
    }
  },

  hexToRgb: function(hex) {
    var clean = (hex || '#12161F').replace('#', '');
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    var num = parseInt(clean, 16);
    if (isNaN(num)) return { r: 18, g: 22, b: 31 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  },

  hslToHex: function(h, s, l) {
    s /= 100;
    l /= 100;
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    var m = l - c / 2;
    var r = 0, g = 0, b = 0;
    if (h < 60) { r = c; g = x; b = 0; }
    else if (h < 120) { r = x; g = c; b = 0; }
    else if (h < 180) { r = 0; g = c; b = x; }
    else if (h < 240) { r = 0; g = x; b = c; }
    else if (h < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }
    function toHex(v) {
      var n = Math.round((v + m) * 255);
      return (n < 16 ? '0' : '') + n.toString(16).toUpperCase();
    }
    return '#' + toHex(r) + toHex(g) + toHex(b);
  },

  rgbToHue: function(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var d = max - min;
    if (d === 0) return 220;
    var h = 0;
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = Math.round(h * 60);
    return h < 0 ? h + 360 : h;
  },

  applyGlassParams: function() {
    var st = window.Kiosk.state;
    var topPx = typeof st.sheetTop === 'number' ? st.sheetTop : 600;
    var pScale = typeof st.photoScale === 'number' ? st.photoScale : 100;
    var pY = typeof st.photoOffsetY === 'number' ? st.photoOffsetY : 0;
    var tintHex = st.glassTintHex || '#12161F';
    var tintStr = typeof st.glassTintStrength === 'number' ? st.glassTintStrength : 12;
    var satVal = typeof st.glassSat === 'number' ? st.glassSat : 135;

    // Нейтральная база (холодный графит для тёмного стекла / прозрачный хрусталь для светлого — без коричневого и молочного налёта)
    var isLight = st.glassTheme === 'light';
    var baseRgb = isLight ? { r: 244, g: 246, b: 250 } : { r: 16, g: 19, b: 26 };
    var tintRgb = this.hexToRgb(tintHex);
    var mix = Math.max(0, Math.min(0.65, tintStr / 100));

    var r = Math.round(baseRgb.r * (1 - mix) + tintRgb.r * mix);
    var g = Math.round(baseRgb.g * (1 - mix) + tintRgb.g * mix);
    var b = Math.round(baseRgb.b * (1 - mix) + tintRgb.b * mix);
    var alphaVal = isLight ? Math.min(0.86, st.sheetAlpha) : st.sheetAlpha;

    var rgbaMain = 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alphaVal.toFixed(2) + ')';
    var rgbaTopGlint = isLight
      ? 'rgba(255, 255, 255, 0.36)'
      : 'rgba(' + Math.min(255, r + 26) + ', ' + Math.min(255, g + 28) + ', ' + Math.min(255, b + 34) + ', 0.22)';
    var sheetFill = 'linear-gradient(180deg, ' + rgbaTopGlint + ' 0%, rgba(255,255,255,0) 72px), ' + rgbaMain;

    document.documentElement.style.setProperty('--sheet-blur', st.sheetBlur + 'px');
    document.documentElement.style.setProperty('--sheet-alpha', alphaVal.toFixed(2));
    document.documentElement.style.setProperty('--sheet-sat', satVal + '%');
    document.documentElement.style.setProperty('--sheet-top', topPx + 'px');
    document.documentElement.style.setProperty('--glass-sheet-fill', sheetFill);

    var prodForTop = window.Kiosk.getProduct(st.currentItemId);
    var defaultTop = prodForTop ? this.computeInitialSheetTop(prodForTop) : 600;
    var isRaised = topPx < (defaultTop - 25);

    var screenEl = document.getElementById('screen-card');
    if (screenEl) {
      var isGlassNow = this.resolveCardLayout(prodForTop || window.Kiosk.getProduct(st.currentItemId)) === 'glass';
      screenEl.classList.toggle('sheet-expanded', isGlassNow && topPx < 420);
      screenEl.classList.toggle('sheet-raised', isGlassNow && isRaised);
    }

    var collapseBtn = document.getElementById('sheet-collapse-photo-btn');
    if (collapseBtn) {
      collapseBtn.classList.toggle('hidden', !isRaised);
    }

    var vb = document.getElementById('val-blur');
    var va = document.getElementById('val-alpha');
    var vts = document.getElementById('val-tint-strength');
    var vsat = document.getElementById('val-glass-sat');
    var vhex = document.getElementById('val-glass-hex');
    var vps = document.getElementById('val-photo-scale');
    var vpy = document.getElementById('val-photo-y');
    var vst = document.getElementById('val-sheet-top');

    if (vb) vb.textContent = st.sheetBlur + 'px';
    if (va) va.textContent = Math.round(alphaVal * 100) + '%';
    if (vts) vts.textContent = tintStr + '%';
    if (vsat) vsat.textContent = satVal + '%';
    if (vhex) vhex.textContent = tintHex.toUpperCase();
    if (vps) vps.textContent = pScale + '%';
    if (vpy) vpy.textContent = (pY > 0 ? '+' : '') + pY + 'px';
    if (vst) vst.textContent = topPx + 'px';

    var rbl = document.getElementById('range-blur');
    var ral = document.getElementById('range-alpha');
    var rts = document.getElementById('range-tint-strength');
    var rsat = document.getElementById('range-glass-sat');
    var rhue = document.getElementById('range-glass-hue');
    var cp = document.getElementById('input-glass-color');
    var rps = document.getElementById('range-photo-scale');
    var rpy = document.getElementById('range-photo-y');
    var rst = document.getElementById('range-sheet-top');

    if (rbl && parseInt(rbl.value, 10) !== st.sheetBlur) rbl.value = st.sheetBlur;
    if (ral && parseInt(ral.value, 10) !== Math.round(alphaVal * 100)) ral.value = Math.round(alphaVal * 100);
    if (rts && parseInt(rts.value, 10) !== tintStr) rts.value = tintStr;
    if (rsat && parseInt(rsat.value, 10) !== satVal) rsat.value = satVal;
    if (cp && cp.value.toUpperCase() !== tintHex.toUpperCase()) cp.value = tintHex;
    if (rhue) {
      var curHue = this.rgbToHue(tintRgb.r, tintRgb.g, tintRgb.b);
      if (Math.abs(parseInt(rhue.value, 10) - curHue) > 8) rhue.value = curHue;
    }
    if (rps && parseInt(rps.value, 10) !== pScale) rps.value = pScale;
    if (rpy && parseInt(rpy.value, 10) !== pY) rpy.value = pY;
    if (rst && parseInt(rst.value, 10) !== topPx) rst.value = topPx;

    var swatches = document.querySelectorAll('[data-glass-swatch]');
    for (var s = 0; s < swatches.length; s++) {
      swatches[s].classList.toggle('active', swatches[s].getAttribute('data-glass-swatch').toUpperCase() === tintHex.toUpperCase());
    }

    var pre = document.getElementById('studio-css-preview');
    if (pre) {
      pre.textContent =
        'backdrop-filter: blur(' + st.sheetBlur + 'px) saturate(' + satVal + '%);\n' +
        'background: ' + rgbaMain + ';\n' +
        'tint: ' + tintHex.toUpperCase() + ' (' + tintStr + '%) · sheet-top: ' + topPx + 'px;';
    }
  },

  syncMediaModeButtons: function() {
    var st = window.Kiosk.state || {};
    var mode = st.mediaMode || 'video';
    var pMode = st.photoMode || 'png';
    var btns = document.querySelectorAll('[data-media-mode]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-media-mode') === mode);
    }
    var vidTopBtn = document.getElementById('mode-video-top-btn');
    var pngBtn = document.getElementById('mode-png-btn');
    var jpgBtn = document.getElementById('mode-jpg-btn');
    if (vidTopBtn) vidTopBtn.classList.toggle('active', mode === 'video');
    if (pngBtn) pngBtn.classList.toggle('active', mode === 'photo' && pMode === 'png');
    if (jpgBtn) jpgBtn.classList.toggle('active', mode === 'photo' && pMode === 'jpg');
  },

  setXray: function(on) {
    window.Kiosk.state.xray = on;
    var sc = document.getElementById('screen-card');
    var btn = document.getElementById('btn-xray');
    if (sc) sc.classList.toggle('xray-active', on);
    if (btn) btn.classList.toggle('xray-on', on);
  }
};
