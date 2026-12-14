window.Kiosk = window.Kiosk || {};

window.Kiosk.card = {
  init: function() {
    var root = document.getElementById('screen-card');
    if (!root) return;

    window.Kiosk.state = window.Kiosk.state || {};
    if (!window.Kiosk.state.glassTheme) window.Kiosk.state.glassTheme = 'dark';
    if (!window.Kiosk.state.sheetBlur) window.Kiosk.state.sheetBlur = 30;
    if (!window.Kiosk.state.sheetAlpha) window.Kiosk.state.sheetAlpha = 0.74;
    if (typeof window.Kiosk.state.photoScale !== 'number') window.Kiosk.state.photoScale = 100;
    if (typeof window.Kiosk.state.photoOffsetY !== 'number') window.Kiosk.state.photoOffsetY = 0;
    if (typeof window.Kiosk.state.sheetTop !== 'number') window.Kiosk.state.sheetTop = 610;

    this.buildDOM(root);
    this.bindEvents();
    this.bindStudioEvents();
    this.applyGlassParams();
  },

  buildDOM: function(root) {
    root.innerHTML =
      '<div class="card-top-bar">' +
        '<button class="card-pill-btn" id="card-back-btn">← Назад в меню</button>' +
        '<div class="card-top-right">' +
          '<button class="card-pill-btn" id="card-theme-btn">🌙 Тёмное стекло</button>' +
          '<div class="card-info-pill" id="card-kcal-pill">490 г · 680 ккал</div>' +
        '</div>' +
      '</div>' +
      '<div class="size-scale-badge" id="card-scale-badge">Размер XL · scale(1.00)</div>' +

      '<div class="card-photo-stage" id="card-photo-stage">' +
        '<span class="xray-tag" style="top:170px; left:28px;">СЛОЙ 1 · z-index: 1 · Полновысотная сцена + фото</span>' +
        '<div class="card-photo-hero">' +
          '<div class="card-photo-inner" id="card-photo-inner">' +
            '<img id="card-photo-img" class="hidden" alt="Фото блюда" />' +
            '<div class="card-photo-svg" id="card-photo-svg"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="card-glass-sheet" id="card-glass-sheet">' +
        '<span class="xray-tag" style="top:14px; right:28px; background:#10B981;">СЛОЙ 2 · z-index: 2 · Матовое стекло (backdrop-filter)</span>' +

        '<div class="sheet-sticky-head">' +
          '<span class="xray-tag" style="bottom:8px; right:28px; background:#D97706;">STICKY-ШАПКА (не уезжает при скролле)</span>' +
          '<div class="sheet-grabber-hit" id="sheet-grabber-hit" title="Потяните вверх или вниз, чтобы изменить высоту шторки"><div class="sheet-grabber"></div></div>' +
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
            '<div class="block-heading">Добавить по вкусу <span id="card-mods-counter">Выбрано: 0</span></div>' +
            '<div class="mod-tabs" id="card-mod-tabs"></div>' +
            '<div class="mod-grid" id="card-mod-grid"></div>' +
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
            '<span>Добавить в заказ</span>' +
            '<span id="card-add-total">349 ₽</span>' +
          '</button>' +
        '</div>' +
      '</div>';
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
    } else if (id.indexOf('cheddar') !== -1 || id.indexOf('cheese') !== -1 || id.indexOf('mozz') !== -1 || id.indexOf('feta') !== -1) {
      body = '<polygon points="14,48 66,48 54,18 22,26" fill="#FACC15" stroke="#CA8A04" stroke-width="2.5"/><circle cx="32" cy="38" r="4.5" fill="#EAB308"/><circle cx="48" cy="40" r="3.5" fill="#EAB308"/><circle cx="42" cy="28" r="3" fill="#EAB308"/>';
    } else if (id.indexOf('bacon') !== -1) {
      body = '<path d="M14 42 Q28 24 42 36 T68 28 L66 42 Q52 50 38 38 T16 52 Z" fill="#B91C1C"/><path d="M15 46 Q29 29 43 40 T67 33" fill="none" stroke="#FCA5A5" stroke-width="4"/>';
    } else if (id.indexOf('jalapeno') !== -1 || id.indexOf('sriracha') !== -1 || id.indexOf('jal') !== -1) {
      body = '<circle cx="34" cy="36" r="15" fill="#16A34A" stroke="#15803D" stroke-width="3"/><circle cx="34" cy="36" r="9" fill="#86EFAC"/><circle cx="48" cy="28" r="12" fill="#22C55E" stroke="#15803D" stroke-width="2.5"/><circle cx="48" cy="28" r="6" fill="#BBF7D0"/>';
    } else if (id.indexOf('meat') !== -1 || id.indexOf('patty') !== -1 || id.indexOf('pepp') !== -1) {
      body = '<ellipse cx="40" cy="38" rx="25" ry="15" fill="#7C2D12" stroke="#451A03" stroke-width="2.5"/><path d="M24 34 L34 42 M36 30 L48 42 M48 32 L56 40" stroke="#451A03" stroke-width="3" stroke-linecap="round"/>';
    } else if (id.indexOf('fries') !== -1) {
      body = '<rect x="22" y="16" width="8" height="38" rx="3" fill="#FACC15" transform="rotate(-12 26 35)"/><rect x="36" y="14" width="8" height="40" rx="3" fill="#EAB308"/><rect x="50" y="18" width="8" height="36" rx="3" fill="#FACC15" transform="rotate(14 54 35)"/>';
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
    st.currentItemId = prod.id;
    st.currentSizeKey = prod.defaultSize || prod.sizes[0].key;
    st.selectedMods = {};
    st.selectedModsOrder = [];
    st.removedIngs = {};
    st.cardQty = 1;
    st.drawerOpen = false;

    var groups = prod.modGroupKey ? window.KioskData.MODIFIER_GROUPS[prod.modGroupKey] : null;
    st.currentModTab = groups && groups.length ? groups[0].id : null;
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

  render: function() {
    var st = window.Kiosk.state;
    var prod = window.Kiosk.getProduct(st.currentItemId);
    var size = this.getCurrentSize(prod);

    var screenEl = document.getElementById('screen-card');
    if (screenEl) screenEl.classList.toggle('theme-light', st.glassTheme === 'light');
    var themeBtn = document.getElementById('card-theme-btn');
    if (themeBtn) themeBtn.textContent = st.glassTheme === 'light' ? '☀️ Светлое стекло' : '🌙 Тёмное стекло';

    document.getElementById('card-title').textContent = prod.name;
    document.getElementById('card-submeta').textContent = prod.desc;
    document.getElementById('card-base-price').innerHTML = size.price + ' ₽' + (size.oldPrice ? (' <s style="font-size:22px;color:#9CA3AF;font-weight:700;">' + size.oldPrice + ' ₽</s>') : '');
    document.getElementById('card-kcal-pill').textContent = size.weight + ' · ' + size.kcal;

    this.renderPhoto(prod, size);
    this.renderSizes(prod);
    this.renderSelectedModsBar(prod);
    this.renderRemovable(prod);
    this.renderModifiers(prod);
    this.renderDock(prod, size);
    this.renderStudioUploads(prod);
  },

  renderPhoto: function(prod, size) {
    var st = window.Kiosk.state;
    var imgEl = document.getElementById('card-photo-img');
    var svgEl = document.getElementById('card-photo-svg');
    var inner = document.getElementById('card-photo-inner');
    var grabber = document.getElementById('sheet-grabber-hit');
    var sheetEl = document.getElementById('card-glass-sheet');
    if (grabber && sheetEl) {
      var dragStartY = null;
      var dragStartTop = 610;
      grabber.addEventListener('pointerdown', function(e) {
        dragStartY = e.clientY;
        dragStartTop = typeof st.sheetTop === 'number' ? st.sheetTop : 610;
        sheetEl.classList.add('dragging');
        if (grabber.setPointerCapture) grabber.setPointerCapture(e.pointerId);
      });
      grabber.addEventListener('pointermove', function(e) {
        if (dragStartY === null) return;
        var scaler = document.getElementById('kiosk-scaler');
        var ratio = scaler ? (scaler.getBoundingClientRect().height / 1920) : 0.5;
        if (!ratio || ratio < 0.1) ratio = 0.5;
        var dy = (e.clientY - dragStartY) / ratio;
        var nextTop = Math.round(Math.max(420, Math.min(840, dragStartTop + dy)));
        st.sheetTop = nextTop;
        self.applyGlassParams();
      });
      var endDrag = function() {
        dragStartY = null;
        sheetEl.classList.remove('dragging');
      };
      grabber.addEventListener('pointerup', endDrag);
      grabber.addEventListener('pointercancel', endDrag);
    }

    var stage = document.getElementById('card-photo-stage');
    var badge = document.getElementById('card-scale-badge');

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
      badge.textContent = 'Размер ' + size.key + ' · Фото (' + exactCustom.fileName + ')';
    } else if (fallbackCustom) {
      var fScaleFb = scaleVal * userScale;
      imgEl.onload = null;
      imgEl.onerror = null;
      imgEl.src = fallbackCustom.dataUrl;
      imgEl.classList.remove('hidden');
      svgEl.classList.add('hidden');
      inner.style.transform = 'translateY(' + userY + 'px) scale(' + fScaleFb.toFixed(3) + ')';
      badge.textContent = 'Размер ' + size.key + ' · scale(' + fScaleFb.toFixed(2) + ')';
    } else {
      var fScaleDef = scaleVal * userScale;
      inner.style.transform = 'translateY(' + userY + 'px) scale(' + fScaleDef.toFixed(3) + ')';
      badge.textContent = 'Размер ' + size.key + ' · scale(' + fScaleDef.toFixed(2) + ')';
      svgEl.innerHTML = window.KioskData.getFallbackSVG(prod.svgType, size.label);
      imgEl.classList.add('hidden');
      svgEl.classList.remove('hidden');

      if (size.img) {
        imgEl.onload = function() {
          imgEl.classList.remove('hidden');
          svgEl.classList.add('hidden');
        };
        imgEl.onerror = function() {
          imgEl.classList.add('hidden');
          svgEl.classList.remove('hidden');
        };
        imgEl.src = size.img;
      }
    }
  },

  renderSizes: function(prod) {
    var self = this;
    var st = window.Kiosk.state;
    var wrap = document.getElementById('card-size-switcher');
    wrap.innerHTML = '';

    if (prod.sizes.length <= 1) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    wrap.classList.toggle('cols-2', prod.sizes.length === 2);

    prod.sizes.forEach(function(sz) {
      var btn = document.createElement('button');
      btn.className = 'size-visual-card' + (sz.key === st.currentSizeKey ? ' active' : '');
      btn.innerHTML =
        '<div class="size-vis-art">' + self.getSizeArtSVG(prod.svgType, sz.scale) + '</div>' +
        '<div class="size-vis-info">' +
          '<span class="size-vis-label">' + sz.label + '</span>' +
          '<span class="size-vis-meta">' + sz.weight + ' · ' + sz.price + ' ₽</span>' +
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
    var allBtn = document.getElementById('sel-all-btn');
    var drawer = document.getElementById('selected-drawer');
    var drawerList = document.getElementById('drawer-list');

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
      chip.innerHTML = '<span>' + m.name + (qty > 1 ? ' ×' + qty : '') + '</span><button title="Убрать">×</button>';
      chip.querySelector('button').addEventListener('click', function(e) {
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
          '<div class="di-step"><button class="dm">−</button><span>' + qty + '</span><button class="dp">+</button></div>';
        item.querySelector('.dm').addEventListener('click', function() { self.setModQty(id, qty - 1); });
        item.querySelector('.dp').addEventListener('click', function() { self.setModQty(id, qty + 1); });
        drawerList.appendChild(item);
      });
    }
  },

  renderRemovable: function(prod) {
    var self = this;
    var st = window.Kiosk.state;
    var block = document.getElementById('card-removable-block');
    var list = document.getElementById('card-removable-list');

    if (!prod.removable || !prod.removable.length) {
      block.classList.add('hidden');
      return;
    }
    block.classList.remove('hidden');
    list.innerHTML = '';

    prod.removable.forEach(function(ing) {
      var isRem = !!st.removedIngs[ing];
      var btn = document.createElement('button');
      btn.className = 'ing-chip' + (isRem ? ' removed' : '');
      btn.innerHTML = '<span>' + ing + '</span><span>' + (isRem ? '↺' : '×') + '</span>';
      btn.addEventListener('click', function() {
        st.removedIngs[ing] = !isRem;
        self.renderRemovable(prod);
      });
      list.appendChild(btn);
    });
  },

  renderModifiers: function(prod) {
    var self = this;
    var st = window.Kiosk.state;
    var block = document.getElementById('card-mods-block');
    var tabsEl = document.getElementById('card-mod-tabs');
    var gridEl = document.getElementById('card-mod-grid');

    if (!prod.modGroupKey) {
      block.classList.add('hidden');
      return;
    }
    block.classList.remove('hidden');

    var groups = window.KioskData.MODIFIER_GROUPS[prod.modGroupKey] || [];
    tabsEl.innerHTML = '';
    var activeGroup = groups[0];

    groups.forEach(function(g) {
      if (g.id === st.currentModTab) activeGroup = g;
      var btn = document.createElement('button');
      btn.className = 'mod-tab' + (g.id === st.currentModTab ? ' active' : '');
      btn.textContent = g.name;
      btn.addEventListener('click', function() {
        st.currentModTab = g.id;
        self.renderModifiers(prod);
      });
      tabsEl.appendChild(btn);
    });

    gridEl.innerHTML = '';
    if (!activeGroup) return;

    activeGroup.items.forEach(function(m) {
      var qty = st.selectedMods[m.id] || 0;
      var card = document.createElement('div');
      card.className = 'mod-card' + (qty > 0 ? ' selected' : '');

      var controls = qty > 0
        ? '<div class="mod-qty-controls"><button class="mod-qty-btn m-dec">−</button><span class="mod-qty-val">' + qty + '</span><button class="mod-qty-btn m-inc">+</button></div>'
        : '';

      card.innerHTML =
        '<div class="mod-alpha-art">' + self.getModAlphaSVG(m) + '</div>' +
        '<div class="mod-name">' + m.name + '</div>' +
        '<div class="mod-price">+' + m.price + ' ₽</div>' +
        controls;

      card.addEventListener('click', function(e) {
        if (e.target.classList.contains('m-dec')) { self.setModQty(m.id, qty - 1); return; }
        if (e.target.classList.contains('m-inc')) { self.setModQty(m.id, qty + 1); return; }
        self.setModQty(m.id, qty > 0 ? qty + 1 : 1);
      });

      gridEl.appendChild(card);
    });
  },

  setModQty: function(modId, newQty) {
    var st = window.Kiosk.state;
    if (newQty <= 0) {
      delete st.selectedMods[modId];
      st.selectedModsOrder = st.selectedModsOrder.filter(function(id) { return id !== modId; });
    } else {
      if (newQty > 5) newQty = 5;
      st.selectedMods[modId] = newQty;
      st.selectedModsOrder = [modId].concat(st.selectedModsOrder.filter(function(id) { return id !== modId; }));
    }
    var prod = window.Kiosk.getProduct(st.currentItemId);
    this.renderSelectedModsBar(prod);
    this.renderModifiers(prod);
    this.renderDock(prod, this.getCurrentSize(prod));
  },

  renderDock: function(prod, size) {
    var self = this;
    var st = window.Kiosk.state;
    var modsSum = 0;
    Object.keys(st.selectedMods).forEach(function(id) {
      var m = self.findModifierById(prod, id);
      if (m) modsSum += m.price * st.selectedMods[id];
    });
    var unitPrice = size.price + modsSum;
    var total = unitPrice * st.cardQty;

    document.getElementById('dock-breakdown').textContent = 'База ' + size.price + ' ₽ + допы ' + modsSum + ' ₽';
    document.getElementById('dock-unit-price').textContent = unitPrice + ' ₽';
    document.getElementById('card-qty-val').textContent = st.cardQty;
    document.getElementById('card-add-total').textContent = total + ' ₽';
  },

  bindEvents: function() {
    var self = this;
    var st = window.Kiosk.state;

    document.getElementById('card-back-btn').addEventListener('click', function() {
      window.Kiosk.router.go('catalog');
    });

    document.getElementById('card-theme-btn').addEventListener('click', function() {
      st.glassTheme = st.glassTheme === 'dark' ? 'light' : 'dark';
      self.render();
    });

    document.getElementById('sel-all-btn').addEventListener('click', function() {
      st.drawerOpen = !st.drawerOpen;
      self.renderSelectedModsBar(window.Kiosk.getProduct(st.currentItemId));
    });

    document.getElementById('drawer-clear-btn').addEventListener('click', function() {
      st.selectedMods = {};
      st.selectedModsOrder = [];
      st.drawerOpen = false;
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
      var prod = window.Kiosk.getProduct(st.currentItemId);
      var size = self.getCurrentSize(prod);
      var modsList = [];
      var modsSum = 0;

      st.selectedModsOrder.forEach(function(id) {
        var qty = st.selectedMods[id];
        var m = self.findModifierById(prod, id);
        if (m && qty > 0) {
          modsSum += m.price * qty;
          modsList.push(m.name + (qty > 1 ? ' ×' + qty : ''));
        }
      });

      var removedList = Object.keys(st.removedIngs).filter(function(k) { return st.removedIngs[k]; });

      st.cart.push({
        id: Date.now(),
        name: prod.name,
        sizeLabel: size.label,
        qty: st.cardQty,
        unitPrice: size.price + modsSum,
        mods: modsList,
        removed: removedList
      });

      if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
      if (window.Kiosk.showToast) window.Kiosk.showToast('Добавлено: ' + prod.name + ' (' + size.key + ')');
      window.Kiosk.router.go('catalog');
    });

    var grabber = document.getElementById('sheet-grabber-hit');
    var sheetEl = document.getElementById('card-glass-sheet');
    if (grabber && sheetEl) {
      var dragStartY = null;
      var dragStartTop = 610;
      grabber.addEventListener('pointerdown', function(e) {
        dragStartY = e.clientY;
        dragStartTop = typeof st.sheetTop === 'number' ? st.sheetTop : 610;
        sheetEl.classList.add('dragging');
        if (grabber.setPointerCapture) grabber.setPointerCapture(e.pointerId);
      });
      grabber.addEventListener('pointermove', function(e) {
        if (dragStartY === null) return;
        var scaler = document.getElementById('kiosk-scaler');
        var ratio = scaler ? (scaler.getBoundingClientRect().height / 1920) : 0.5;
        if (!ratio || ratio < 0.1) ratio = 0.5;
        var dy = (e.clientY - dragStartY) / ratio;
        var nextTop = Math.round(Math.max(420, Math.min(840, dragStartTop + dy)));
        st.sheetTop = nextTop;
        self.applyGlassParams();
      });
      var endDrag = function() {
        dragStartY = null;
        sheetEl.classList.remove('dragging');
      };
      grabber.addEventListener('pointerup', endDrag);
      grabber.addEventListener('pointercancel', endDrag);
    }

    var stage = document.getElementById('card-photo-stage');
    stage.addEventListener('dragover', function(e) { e.preventDefault(); stage.classList.add('drag-over'); });
    stage.addEventListener('dragleave', function() { stage.classList.remove('drag-over'); });
    stage.addEventListener('drop', function(e) {
      e.preventDefault();
      stage.classList.remove('drag-over');
      var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file && file.type.indexOf('image/') === 0) {
        self.loadPhotoFile(st.currentItemId, st.currentSizeKey, file);
      }
    });
  },

  loadPhotoFile: function(itemId, sizeKey, file) {
    var reader = new FileReader();
    reader.onload = function(ev) {
      var st = window.Kiosk.state;
      st.customPhotos = st.customPhotos || {};
      st.customPhotos[itemId] = st.customPhotos[itemId] || {};
      st.customPhotos[itemId][sizeKey] = { dataUrl: ev.target.result, fileName: file.name };
      st.currentItemId = itemId;
      st.currentSizeKey = sizeKey;
      window.Kiosk.router.go('card');
      if (window.Kiosk.catalog) window.Kiosk.catalog.renderCatalogContent();
      if (window.Kiosk.showToast) window.Kiosk.showToast('Фото для ' + sizeKey + ' загружено');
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

      var status = document.createElement('span');
      status.className = 'studio-status' + (uploaded ? ' ok' : '');
      status.textContent = uploaded ? ('✓ ' + uploaded.fileName) : 'SVG-заглушка';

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
  },

  bindStudioEvents: function() {
    var self = this;
    var st = window.Kiosk.state;

    var pngBtn = document.getElementById('mode-png-btn');
    var jpgBtn = document.getElementById('mode-jpg-btn');
    if (pngBtn && jpgBtn) {
      pngBtn.addEventListener('click', function() {
        st.photoMode = 'png';
        pngBtn.classList.add('active');
        jpgBtn.classList.remove('active');
        self.render();
      });
      jpgBtn.addEventListener('click', function() {
        st.photoMode = 'jpg';
        jpgBtn.classList.add('active');
        pngBtn.classList.remove('active');
        self.render();
      });
    }

    var rBlur = document.getElementById('range-blur');
    if (rBlur) {
      rBlur.value = st.sheetBlur;
      rBlur.addEventListener('input', function() {
        st.sheetBlur = parseInt(this.value, 10);
        self.applyGlassParams();
      });
    }

    var rAlpha = document.getElementById('range-alpha');
    if (rAlpha) {
      rAlpha.value = Math.round(st.sheetAlpha * 100);
      rAlpha.addEventListener('input', function() {
        st.sheetAlpha = parseInt(this.value, 10) / 100;
        self.applyGlassParams();
      });
    }

    var rPhotoScale = document.getElementById('range-photo-scale');
    if (rPhotoScale) {
      rPhotoScale.value = st.photoScale;
      rPhotoScale.addEventListener('input', function() {
        st.photoScale = parseInt(this.value, 10);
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
        self.applyGlassParams();
        var prod = window.Kiosk.getProduct(st.currentItemId);
        self.renderPhoto(prod, self.getCurrentSize(prod));
      });
    }

    var rSheetTop = document.getElementById('range-sheet-top');
    if (rSheetTop) {
      rSheetTop.value = st.sheetTop;
      rSheetTop.addEventListener('input', function() {
        st.sheetTop = parseInt(this.value, 10);
        self.applyGlassParams();
      });
    }

    var btnResetLayout = document.getElementById('btn-reset-layout');
    if (btnResetLayout) {
      btnResetLayout.addEventListener('click', function() {
        st.photoScale = 100;
        st.photoOffsetY = 0;
        st.sheetTop = 610;
        self.applyGlassParams();
        var prod = window.Kiosk.getProduct(st.currentItemId);
        self.renderPhoto(prod, self.getCurrentSize(prod));
        if (window.Kiosk.showToast) window.Kiosk.showToast('Положение фото и шторки сброшено');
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
        window.Kiosk.router.go('card');
        if (window.Kiosk.showToast) window.Kiosk.showToast('Выбрано 6 добавок — нажмите «Все (6) ⌄»');
      });
    }
  },

  applyGlassParams: function() {
    var st = window.Kiosk.state;
    var topPx = typeof st.sheetTop === 'number' ? st.sheetTop : 610;
    var pScale = typeof st.photoScale === 'number' ? st.photoScale : 100;
    var pY = typeof st.photoOffsetY === 'number' ? st.photoOffsetY : 0;

    document.documentElement.style.setProperty('--sheet-blur', st.sheetBlur + 'px');
    document.documentElement.style.setProperty('--sheet-alpha', st.sheetAlpha.toFixed(2));
    document.documentElement.style.setProperty('--sheet-top', topPx + 'px');

    var vb = document.getElementById('val-blur');
    var va = document.getElementById('val-alpha');
    var vps = document.getElementById('val-photo-scale');
    var vpy = document.getElementById('val-photo-y');
    var vst = document.getElementById('val-sheet-top');

    if (vb) vb.textContent = st.sheetBlur + 'px';
    if (va) va.textContent = Math.round(st.sheetAlpha * 100) + '%';
    if (vps) vps.textContent = pScale + '%';
    if (vpy) vpy.textContent = (pY > 0 ? '+' : '') + pY + 'px';
    if (vst) vst.textContent = topPx + 'px';

    var rps = document.getElementById('range-photo-scale');
    var rpy = document.getElementById('range-photo-y');
    var rst = document.getElementById('range-sheet-top');
    if (rps && parseInt(rps.value, 10) !== pScale) rps.value = pScale;
    if (rpy && parseInt(rpy.value, 10) !== pY) rpy.value = pY;
    if (rst && parseInt(rst.value, 10) !== topPx) rst.value = topPx;

    var pre = document.getElementById('studio-css-preview');
    if (pre) {
      pre.textContent =
        'backdrop-filter: blur(' + st.sheetBlur + 'px) saturate(185%);\n' +
        'background: rgba(20, 21, 26, ' + st.sheetAlpha.toFixed(2) + ');\n' +
        'sheet-top: ' + topPx + 'px; photo: scale(' + (pScale / 100).toFixed(2) + ') Y(' + pY + 'px);';
    }
  },

  setXray: function(on) {
    window.Kiosk.state.xray = on;
    var sc = document.getElementById('screen-card');
    var btn = document.getElementById('btn-xray');
    if (sc) sc.classList.toggle('xray-active', on);
    if (btn) btn.classList.toggle('xray-on', on);
  }
};
