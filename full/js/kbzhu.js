window.Kiosk = window.Kiosk || {};

window.Kiosk.kbzhu = {
  _open: false,

  // Типовые доли энергии (Б / Ж / У) и аллергены для демо-режима,
  // если в выгрузке ещё не пришли поля из iikoCloud API.
  CATEGORY_PROFILES: {
    hits:     { pShare: 0.20, fShare: 0.38, cShare: 0.42, allergens: 'глютен (лаваш), молоко (сыр, соус)' },
    shaurma:  { pShare: 0.21, fShare: 0.37, cShare: 0.42, allergens: 'глютен (лаваш), молоко (сыр, соус)' },
    burgers:  { pShare: 0.22, fShare: 0.44, cShare: 0.34, allergens: 'глютен (булочка), кунжут, молоко (сыр)' },
    pizza:    { pShare: 0.19, fShare: 0.36, cShare: 0.45, allergens: 'глютен (тесто), молоко (сыр)' },
    combo:    { pShare: 0.17, fShare: 0.39, cShare: 0.44, allergens: 'глютен, молоко' },
    bento:    { pShare: 0.22, fShare: 0.28, cShare: 0.50, allergens: 'соя, кунжут, глютен' },
    rolls:    { pShare: 0.18, fShare: 0.36, cShare: 0.46, allergens: 'рыба/морепродукты, соя, молоко' },
    snacks:   { pShare: 0.10, fShare: 0.46, cShare: 0.44, allergens: 'глютен (панировка), молоко' },
    sauces:   { pShare: 0.04, fShare: 0.80, cShare: 0.16, allergens: 'молоко, горчица, яичные продукты' },
    bubble:   { pShare: 0.05, fShare: 0.15, cShare: 0.80, allergens: 'молоко (в молочных сериях)' },
    coffee:   { pShare: 0.18, fShare: 0.38, cShare: 0.44, allergens: 'молоко (лактоза)' },
    desserts: { pShare: 0.07, fShare: 0.41, cShare: 0.52, allergens: 'глютен, молоко, яйца' }
  },

  MOD_KCAL_EST: {
    'm-jalapeno': 12, 'm-fries-in': 125, 'm-fried-onion': 65, 'm-tomato-extra': 14,
    'm-mozz': 110, 'm-feta': 95, 'm-cheddar': 120, 'm-parmesan': 85,
    'm-mushrooms': 48, 'm-chicken-extra': 135, 'm-bacon': 115, 'm-extra-meat': 170, 'm-pepperoni': 110,
    'm-sriracha': 25, 'm-mush-sauce': 85, 'm-garlic': 90, 'm-cheese-sauce': 105, 'm-bbq': 45, 'm-adjika': 22,
    'b-patty': 210, 'b-bacon': 115, 'b-mush': 48, 'b-cheddar': 95, 'b-mush-s': 85, 'b-jalapeno': 12, 'b-onion-fry': 65,
    'p-cheese-rim': 240, 'p-pepp': 130, 'p-mush': 45, 'p-bacon': 120, 'p-jal': 12,
    's-cheese': 105, 's-mush': 85, 's-bbq': 45, 's-garlic': 90,
    'd-tapioca': 95, 'd-balls': 65, 'd-syrup-van': 60, 'd-syrup-car': 68, 'd-alt-milk': 55
  },

  parseNum: function(str) {
    if (typeof str === 'number' && !isNaN(str)) return str;
    var m = String(str || '').replace(',', '.').match(/(\d+(?:\.\d+)?)/);
    return m ? parseFloat(m[1]) : 0;
  },

  getUnit: function(prod, size) {
    var wStr = String((size && size.weight) || '').toLowerCase();
    if (wStr.indexOf('мл') !== -1 || (prod && (prod.category === 'coffee' || prod.category === 'bubble'))) {
      return 'мл';
    }
    return 'г';
  },

  formatG: function(val, isPer100) {
    if (isPer100) {
      var r = Math.round(val * 10) / 10;
      return (r % 1 === 0) ? String(r) : r.toFixed(1).replace('.', ',');
    }
    return String(Math.round(val));
  },

  getData: function(prod, size) {
    var st = window.Kiosk.state || {};
    var unit = this.getUnit(prod, size);
    var rawWeight = this.parseNum(size && size.weight);
    var hideWeight = !!st.demoHideWeight;
    var hasWeight = !hideWeight && rawWeight > 0;
    var baseKcal = this.parseNum(size && size.kcal);
    var prof = (prod && this.CATEGORY_PROFILES[prod.category]) || this.CATEGORY_PROFILES.shaurma;

    // 1. Приоритет: реальные поля iikoCloud API (на 100 г и на порцию целиком)
    var hasRealFull = size && typeof size.energyFullAmount === 'number' && size.energyFullAmount > 0;
    var hasReal100 = size && typeof size.energyAmount === 'number' && size.energyAmount > 0;

    var dish = { kcal: 0, p: 0, f: 0, c: 0 };
    var per100 = { kcal: 0, p: 0, f: 0, c: 0 };

    if (hasRealFull) {
      dish.kcal = size.energyFullAmount;
      dish.p = size.proteinsFullAmount || 0;
      dish.f = size.fatFullAmount || 0;
      dish.c = size.carbohydratesFullAmount || 0;
    } else if (baseKcal > 0) {
      dish.kcal = baseKcal;
      dish.p = (baseKcal * prof.pShare) / 4;
      dish.f = (baseKcal * prof.fShare) / 9;
      dish.c = (baseKcal * prof.cShare) / 4;
    }

    if (hasReal100) {
      per100.kcal = size.energyAmount;
      per100.p = size.proteinsAmount || 0;
      per100.f = size.fatAmount || 0;
      per100.c = size.carbohydratesAmount || 0;
    } else if (rawWeight > 0 && dish.kcal > 0) {
      var k = 100 / rawWeight;
      per100.kcal = dish.kcal * k;
      per100.p = dish.p * k;
      per100.f = dish.f * k;
      per100.c = dish.c * k;
    }

    var pctP = Math.round(prof.pShare * 100);
    var pctF = Math.round(prof.fShare * 100);
    var pctC = Math.max(0, 100 - pctP - pctF);

    if (dish.kcal > 0 && (dish.p > 0 || dish.f > 0 || dish.c > 0)) {
      var eSum = (dish.p * 4) + (dish.f * 9) + (dish.c * 4);
      if (eSum > 0) {
        pctP = Math.round((dish.p * 4 / eSum) * 100);
        pctF = Math.round((dish.f * 9 / eSum) * 100);
        pctC = Math.max(0, 100 - pctP - pctF);
      }
    }

    // Режим по умолчанию (сохраняется при смене размера L / XL / XXL!)
    var mode = st.kbzhuMode === '100g' ? '100g' : 'dish';
    if (!hasWeight && per100.kcal > 0) {
      mode = '100g';
    } else if (hasWeight && !per100.kcal && dish.kcal > 0) {
      mode = 'dish';
    }

    // Оценка доп. калорий от выбранных модификаторов (только для режима «на блюдо»)
    var modsKcal = 0;
    var modsCount = 0;
    if (!st.demoHideModifiers && st.selectedMods) {
      var self = this;
      Object.keys(st.selectedMods).forEach(function(mid) {
        var qty = st.selectedMods[mid] || 0;
        if (qty > 0) {
          modsCount += qty;
          modsKcal += (self.MOD_KCAL_EST[mid] || 40) * qty;
        }
      });
    }

    return {
      mode: mode,
      unit: unit,
      weightVal: rawWeight,
      hasWeight: hasWeight,
      hasPer100: per100.kcal > 0,
      hasDish: dish.kcal > 0,
      dish: dish,
      per100: per100,
      pctP: pctP,
      pctF: pctF,
      pctC: pctC,
      modsKcal: modsKcal,
      modsCount: modsCount,
      allergens: (prod && prod.allergens) || prof.allergens,
      isDemoEstimate: !(hasRealFull || hasReal100)
    };
  },

  formatTopPillText: function(prod, size, style) {
    var st = window.Kiosk.state || {};
    var hideWeight = !!st.demoHideWeight;
    var d = this.getData(prod, size);
    var kcalVal = (d.mode === '100g' && d.hasPer100)
      ? (Math.round(d.per100.kcal) + ' ккал/100 ' + d.unit)
      : (size && size.kcal ? size.kcal : '');

    if (style === 'glass') {
      if (hideWeight) return kcalVal + ' ⓘ';
      return (size.weight ? (size.weight + ' · ') : '') + kcalVal + ' ⓘ';
    }
    if (style === 'split') {
      return (this._open ? 'КБЖУ ▲' : 'КБЖУ ▾');
    }
    // bento
    if (hideWeight) return (this._open ? 'КБЖУ ▲' : 'КБЖУ ▾');
    return (size.weight ? (size.weight + ' · ') : '') + (this._open ? 'КБЖУ ▲' : 'КБЖУ ▾');
  },

  renderInlineStripHtml: function(prod, size, variant) {
    var d = this.getData(prod, size);
    var cur = d.mode === '100g' ? d.per100 : d.dish;
    var is100 = d.mode === '100g';
    var kcalTxt = Math.round(cur.kcal) + ' ккал';
    var bjuTxt = 'Б ' + this.formatG(cur.p, is100) + ' · Ж ' + this.formatG(cur.f, is100) + ' · У ' + this.formatG(cur.c, is100);
    var btnLbl = is100 ? ('100 ' + d.unit + (this._open ? ' ▲' : ' ▾')) : ('Порция' + (this._open ? ' ▲' : ' ▾'));
    var cls = 'kbzhu-inline-strip' + (variant === 'bento' ? ' bento-variant' : '') + (this._open ? ' active' : '');
    var idAttr = variant === 'bento' ? 'bento-kbzhu-strip' : 'split-kbzhu-strip';

    return (
      '<button type="button" class="' + cls + '" id="' + idAttr + '" title="Нажмите, чтобы открыть подробную таблицу КБЖУ (100 г / блюдо)">' +
        '<span class="kbzhu-strip-nums"><span class="kbzhu-strip-kcal">' + kcalTxt + '</span> · ' + bjuTxt + '</span>' +
        '<span class="kbzhu-strip-btn">' + btnLbl + '</span>' +
      '</button>'
    );
  },

  ensureBackdrop: function() {
    var bd = document.getElementById('kbzhu-popover-backdrop');
    if (bd) return bd;
    var screenCard = document.getElementById('screen-card');
    if (!screenCard) return null;
    bd = document.createElement('div');
    bd.id = 'kbzhu-popover-backdrop';
    bd.className = 'kbzhu-popover-backdrop hidden';
    screenCard.appendChild(bd);
    return bd;
  },

  syncTriggerStates: function() {
    var isOpen = !!this._open;
    var pillIds = ['card-kcal-pill', 'split-kcal-pill', 'bento-kcal-pill'];
    for (var i = 0; i < pillIds.length; i++) {
      var el = document.getElementById(pillIds[i]);
      if (el) el.classList.toggle('kbzhu-open', isOpen);
    }
    var stripIds = ['split-kbzhu-strip', 'bento-kbzhu-strip'];
    for (var j = 0; j < stripIds.length; j++) {
      var sel = document.getElementById(stripIds[j]);
      if (sel) sel.classList.toggle('active', isOpen);
    }
  },

  togglePopover: function() {
    if (this._open) this.close();
    else this.open();
  },

  open: function() {
    this._open = true;
    this.renderPopover();
    this.syncTriggerStates();
  },

  close: function() {
    this._open = false;
    var bd = document.getElementById('kbzhu-popover-backdrop');
    if (bd) bd.classList.add('hidden');
    this.syncTriggerStates();
    this.refreshTriggersText();
  },

  refreshIfOpen: function() {
    if (this._open) {
      this.renderPopover();
    }
    this.syncTriggerStates();
  },

  refreshTriggersText: function() {
    var st = window.Kiosk.state || {};
    var cardApi = window.Kiosk.card;
    if (!cardApi || !window.Kiosk.getProduct) return;
    var prod = window.Kiosk.getProduct(st.currentItemId);
    if (!prod) return;
    var size = cardApi.getCurrentSize(prod);

    var aPill = document.getElementById('card-kcal-pill');
    if (aPill) aPill.textContent = this.formatTopPillText(prod, size, 'glass');

    var sPill = document.getElementById('split-kcal-pill');
    if (sPill) sPill.textContent = this.formatTopPillText(prod, size, 'split');

    var bPill = document.getElementById('bento-kcal-pill');
    if (bPill) bPill.textContent = this.formatTopPillText(prod, size, 'bento');

    var sStrip = document.getElementById('split-kbzhu-strip');
    if (sStrip) {
      sStrip.outerHTML = this.renderInlineStripHtml(prod, size, 'split');
      var ns = document.getElementById('split-kbzhu-strip');
      if (ns) ns.addEventListener('click', function() { window.Kiosk.kbzhu.togglePopover(); });
    }

    var bStrip = document.getElementById('bento-kbzhu-strip');
    if (bStrip) {
      bStrip.outerHTML = this.renderInlineStripHtml(prod, size, 'bento');
      var nb = document.getElementById('bento-kbzhu-strip');
      if (nb) nb.addEventListener('click', function() { window.Kiosk.kbzhu.togglePopover(); });
    }
  },

  renderPopover: function() {
    var self = this;
    var bd = this.ensureBackdrop();
    if (!bd) return;
    if (!this._open) {
      bd.classList.add('hidden');
      return;
    }

    var st = window.Kiosk.state || {};
    var cardApi = window.Kiosk.card;
    if (!cardApi || !window.Kiosk.getProduct) return;
    var prod = window.Kiosk.getProduct(st.currentItemId);
    if (!prod) return;
    var size = cardApi.getCurrentSize(prod);
    var d = this.getData(prod, size);

    var effLayout = cardApi.resolveCardLayout ? cardApi.resolveCardLayout(prod) : 'glass';
    var useLight = (effLayout === 'split' || effLayout === 'bento' || st.glassTheme === 'light');
    bd.classList.toggle('pos-below-hero', effLayout === 'split' || effLayout === 'bento');

    var is100 = (d.mode === '100g');
    var cur = is100 ? d.per100 : d.dish;
    var dishLbl = d.hasWeight
      ? ('На всё блюдо (' + size.weight + ')')
      : 'На всё блюдо (нет веса)';
    var subLbl = is100
      ? ('Расчёт на 100 ' + d.unit + ' продукта')
      : (size.label + (d.hasWeight ? (' · ' + size.weight) : '') + ' · базовая порция без добавок');

    var deltaText = is100
      ? ('Переключите на «На всё блюдо», чтобы увидеть итог порции' + (d.modsCount > 0 ? ' и выбранные добавки' : ''))
      : (d.modsCount > 0
          ? ('+ Выбранные добавки (' + d.modsCount + '): ~+' + d.modsKcal + ' ккал · итого ~' + Math.round(d.dish.kcal + d.modsKcal) + ' ккал')
          : 'Добавки не выбраны — показана пищевая ценность базового блюда');

    bd.innerHTML =
      '<div class="kbzhu-popover-card' + (useLight ? ' theme-light' : '') + '" id="kbzhu-popover-card">' +
        '<div class="kbzhu-pop-head">' +
          '<div>' +
            '<h3 class="kbzhu-pop-title">Пищевая ценность (КБЖУ)</h3>' +
            '<div class="kbzhu-pop-sub">' + subLbl + '</div>' +
          '</div>' +
          '<button type="button" class="kbzhu-pop-close" id="kbzhu-pop-close-btn" title="Закрыть">✕</button>' +
        '</div>' +

        '<div class="kbzhu-mode-seg">' +
          '<button type="button" class="kbzhu-mode-btn' + (is100 ? ' active' : '') + '" data-kbzhu-mode="100g"' + (!d.hasPer100 ? ' disabled' : '') + '>На 100 ' + d.unit + '</button>' +
          '<button type="button" class="kbzhu-mode-btn' + (!is100 ? ' active' : '') + '" data-kbzhu-mode="dish"' + (!d.hasWeight ? ' disabled title="Вес скрыт или не указан"' : '') + '>' + dishLbl + '</button>' +
        '</div>' +

        '<div class="kbzhu-tiles-grid">' +
          '<div class="kbzhu-tile t-kcal">' +
            '<div class="kbzhu-tile-val">' + Math.round(cur.kcal) + '</div>' +
            '<div class="kbzhu-tile-lbl">ккал</div>' +
            '<div class="kbzhu-tile-pct">Энергия</div>' +
          '</div>' +
          '<div class="kbzhu-tile t-p">' +
            '<div class="kbzhu-tile-val">' + this.formatG(cur.p, is100) + ' г</div>' +
            '<div class="kbzhu-tile-lbl">белки</div>' +
            '<div class="kbzhu-tile-pct">' + d.pctP + '%</div>' +
          '</div>' +
          '<div class="kbzhu-tile t-f">' +
            '<div class="kbzhu-tile-val">' + this.formatG(cur.f, is100) + ' г</div>' +
            '<div class="kbzhu-tile-lbl">жиры</div>' +
            '<div class="kbzhu-tile-pct">' + d.pctF + '%</div>' +
          '</div>' +
          '<div class="kbzhu-tile t-c">' +
            '<div class="kbzhu-tile-val">' + this.formatG(cur.c, is100) + ' г</div>' +
            '<div class="kbzhu-tile-lbl">углеводы</div>' +
            '<div class="kbzhu-tile-pct">' + d.pctC + '%</div>' +
          '</div>' +
        '</div>' +

        '<div class="kbzhu-bar-track">' +
          '<div class="kbzhu-bar-seg p" style="width:' + d.pctP + '%;"></div>' +
          '<div class="kbzhu-bar-seg f" style="width:' + d.pctF + '%;"></div>' +
          '<div class="kbzhu-bar-seg c" style="width:' + d.pctC + '%;"></div>' +
        '</div>' +
        '<div class="kbzhu-bar-legend">' +
          '<span><strong style="color:#3B82F6;">●</strong> Белки ' + d.pctP + '%</span>' +
          '<span><strong style="color:#F59E0B;">●</strong> Жиры ' + d.pctF + '%</span>' +
          '<span><strong style="color:#16A34A;">●</strong> Углеводы ' + d.pctC + '%</span>' +
        '</div>' +

        '<div class="kbzhu-pop-foot">' +
          '<div class="kbzhu-foot-delta">' + deltaText + '</div>' +
          '<div class="kbzhu-foot-allergens">Возможные аллергены: ' + d.allergens + '</div>' +
          (d.isDemoEstimate ? '<div class="kbzhu-foot-hint">Демо-значения Б/Ж/У для предпросмотра; при подключении ТТК берутся точные данные.</div>' : '') +
        '</div>' +
      '</div>';

    bd.classList.remove('hidden');

    bd.onclick = function(ev) {
      if (ev.target === bd) self.close();
    };
    var closeBtn = document.getElementById('kbzhu-pop-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', function() { self.close(); });

    var modeBtns = bd.querySelectorAll('[data-kbzhu-mode]');
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].addEventListener('click', function() {
        if (this.disabled) return;
        st.kbzhuMode = this.getAttribute('data-kbzhu-mode');
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.renderPopover();
        self.refreshTriggersText();
      });
    }
  }
};
