window.Kiosk = window.Kiosk || {};

window.Kiosk.cart = {
  _upsellOpen: false,
  _upsellAdded: {},
  _inlineUpsellExpanded: false,
  _inlineUpsellCat: 'Все',
  _modalUpsellExpanded: false,
  _loyaltyCabinetOpen: false,
  _numpadDigits: '9120007272',

  getDefaultHistory: function() {
    return [
      {
        id: 'chk-418',
        date: '14 дек, 13:42',
        checkNum: '#418',
        itemsSummary: 'Комбо «Это База», Капучино 0.4 л',
        reorderItems: [
          { productId: 'shaurma-mushroom', sizeKey: 'XL', qty: 1 },
          { productId: 'coffee-cappuccino', sizeKey: '0.4', qty: 1 }
        ],
        total: 668,
        earned: 47,
        spent: 0
      },
      {
        id: 'chk-392',
        date: '09 дек, 19:15',
        checkNum: '#392',
        itemsSummary: 'Грибная Шаурма XXL, Картофель Фри M',
        reorderItems: [
          { productId: 'shaurma-mushroom', sizeKey: 'XXL', qty: 1 },
          { productId: 'snacks-fries', sizeKey: 'M', qty: 1 }
        ],
        total: 558,
        earned: 31,
        spent: 120
      },
      {
        id: 'chk-361',
        date: '02 дек, 14:08',
        checkNum: '#361',
        itemsSummary: 'Smash Бургер Грибной, Bubble Juice Манго 0.4',
        reorderItems: [
          { productId: 'burger-smash-mush', sizeKey: 'M', qty: 1 },
          { productId: 'bubble-mango', sizeKey: '0.4', qty: 1 }
        ],
        total: 638,
        earned: 45,
        spent: 0
      },
      {
        id: 'chk-welcome',
        date: '25 ноя, 12:00',
        checkNum: 'Бонус',
        itemsSummary: 'Приветственные баллы за регистрацию в iikoCard',
        reorderItems: [],
        total: 0,
        earned: 50,
        spent: 0
      }
    ];
  },

  ensureLoyaltyState: function() {
    window.Kiosk.state = window.Kiosk.state || {};
    var st = window.Kiosk.state;
    if (!st.loyalty) {
      st.loyalty = {
        connected: false,
        phone: '',
        name: 'Влад',
        tier: 'Свой человек',
        cashbackPercent: 7,
        totalSpent: 4400,
        nextTierTarget: 5000,
        nextTierName: 'Легенда 10%',
        coffeeStamps: 4,
        coffeeStampsGoal: 5,
        balance: 240,
        useBonuses: false,
        doubleCashbackCombo: false,
        history: this.getDefaultHistory()
      };
    } else {
      if (!st.loyalty.name) st.loyalty.name = 'Влад';
      if (!st.loyalty.tier) st.loyalty.tier = 'Свой человек';
      if (typeof st.loyalty.cashbackPercent !== 'number') st.loyalty.cashbackPercent = 7;
      if (typeof st.loyalty.totalSpent !== 'number') st.loyalty.totalSpent = 4400;
      if (typeof st.loyalty.nextTierTarget !== 'number') st.loyalty.nextTierTarget = 5000;
      if (!st.loyalty.nextTierName) st.loyalty.nextTierName = 'Легенда 10%';
      if (typeof st.loyalty.coffeeStamps !== 'number') st.loyalty.coffeeStamps = 4;
      if (typeof st.loyalty.coffeeStampsGoal !== 'number') st.loyalty.coffeeStampsGoal = 5;
      if (!Array.isArray(st.loyalty.history)) st.loyalty.history = this.getDefaultHistory();
    }
    return st.loyalty;
  },

  init: function() {
    window.Kiosk.state = window.Kiosk.state || {};
    var st = window.Kiosk.state;
    this.ensureLoyaltyState();
    if (typeof st.promoCode === 'undefined') st.promoCode = '';
    this.render();
  },

  getPromocodes: function() {
    if (window.KioskData && window.KioskData.PROMOCODES) {
      return window.KioskData.PROMOCODES;
    }
    return {
      'ST30': { type: 'percent', value: 30, label: 'Скидка 30% по купону ST30' },
      'ЯК-26': { type: 'fixed', value: 150, label: 'Скидка 150 ₽ по купону ЯК-26' }
    };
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

  calcTotals: function() {
    var st = window.Kiosk.state;
    var cart = st.cart || [];
    var subtotal = 0;
    var hasCombo = false;
    for (var i = 0; i < cart.length; i++) {
      subtotal += cart[i].unitPrice * cart[i].qty;
      if (cart[i].isCombo) hasCombo = true;
    }

    // Промокод
    var promoDiscount = 0;
    var promoLabel = '';
    var promos = this.getPromocodes();
    if (st.promoCode && promos[st.promoCode]) {
      var p = promos[st.promoCode];
      promoLabel = p.label;
      if (p.type === 'percent') {
        promoDiscount = Math.round(subtotal * (p.value / 100));
      } else if (p.type === 'fixed') {
        promoDiscount = Math.min(subtotal, p.value);
      }
    }

    var afterPromo = Math.max(0, subtotal - promoDiscount);

    // Бонусы Айко (iikoCard) — списание до 50% от суммы
    var bonusDiscount = 0;
    var loyalty = this.ensureLoyaltyState();
    if (loyalty.connected && loyalty.useBonuses && afterPromo > 0) {
      bonusDiscount = Math.min(loyalty.balance, Math.floor(afterPromo * 0.5));
    }

    var finalTotal = Math.max(0, afterPromo - bonusDiscount);
    var effectiveRate = (loyalty.doubleCashbackCombo && hasCombo) ? 10 : (loyalty.cashbackPercent || 7);
    var cashback = loyalty.connected ? Math.round(finalTotal * (effectiveRate / 100)) : 0;

    return {
      subtotal: subtotal,
      promoDiscount: promoDiscount,
      promoLabel: promoLabel,
      bonusDiscount: bonusDiscount,
      finalTotal: finalTotal,
      cashback: cashback,
      effectiveRate: effectiveRate
    };
  },

  formatPhoneFromDigits: function(digits) {
    var d = String(digits || '').replace(/\D/g, '');
    if (d.length > 10 && (d[0] === '7' || d[0] === '8')) d = d.slice(1);
    d = d.slice(0, 10);
    if (!d.length) return '';
    var res = '+7';
    if (d.length > 0) res += ' (' + d.slice(0, 3);
    if (d.length >= 3) res += ') ';
    if (d.length > 3) res += d.slice(3, 6);
    if (d.length > 6) res += '-' + d.slice(6, 8);
    if (d.length > 8) res += '-' + d.slice(8, 10);
    return res;
  },

  connectLoyalty: function(phoneRaw, isNewGuest) {
    var loyalty = this.ensureLoyaltyState();
    var clean = (phoneRaw && phoneRaw.trim()) || '+7 (912) 000-72-72';
    loyalty.connected = true;
    loyalty.phone = clean;
    if (isNewGuest) {
      loyalty.balance = (loyalty.balance || 240) + 50;
      loyalty.history.unshift({
        id: 'chk-' + Date.now(),
        date: 'Сегодня',
        checkNum: 'Бонус',
        itemsSummary: 'Бонус за авторизацию в киоске',
        reorderItems: [],
        total: 0,
        earned: 50,
        spent: 0
      });
    }
    if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
    if (window.Kiosk.showToast) {
      window.Kiosk.showToast('👑 iikoCard подключена · Баланс: ' + loyalty.balance + ' б.');
    }
  },

  reorderHistoryCheck: function(historyId, triggerEl) {
    var loyalty = this.ensureLoyaltyState();
    var st = window.Kiosk.state;
    st.cart = st.cart || [];
    var entry = null;
    for (var i = 0; i < loyalty.history.length; i++) {
      if (loyalty.history[i].id === historyId) {
        entry = loyalty.history[i];
        break;
      }
    }
    if (!entry || !entry.reorderItems || !entry.reorderItems.length) return;

    var addedCount = 0;
    for (var r = 0; r < entry.reorderItems.length; r++) {
      var ref = entry.reorderItems[r];
      var prod = window.Kiosk.getProduct ? window.Kiosk.getProduct(ref.productId) : null;
      if (!prod) continue;
      var sz = (prod.sizes && prod.sizes[0]) || { key: 'STD', label: 'Стандарт', price: 299 };
      if (prod.sizes && ref.sizeKey) {
        for (var s = 0; s < prod.sizes.length; s++) {
          if (prod.sizes[s].key === ref.sizeKey) {
            sz = prod.sizes[s];
            break;
          }
        }
      }
      st.cart.push({
        id: Date.now() + Math.random(),
        productId: prod.id,
        sizeKey: sz.key,
        name: prod.name,
        sizeLabel: sz.label + (sz.weight ? (' · ' + sz.weight) : ''),
        qty: ref.qty || 1,
        unitPrice: sz.price,
        selectedMods: {},
        selectedModsOrder: [],
        removedIngs: {},
        mods: [],
        removed: []
      });
      addedCount += (ref.qty || 1);
    }

    if (window.Kiosk.animateFlyToCart && triggerEl) {
      window.Kiosk.animateFlyToCart(triggerEl, { icon: '🛍' });
    }
    if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
    if (window.Kiosk.showToast) {
      window.Kiosk.showToast('✓ Повторили чек ' + entry.checkNum + ' (+' + addedCount + ' поз.)');
    }
    this.closeLoyaltyCabinet();
    window.Kiosk.router.go('cart');
  },

  openLoyaltyCabinet: function() {
    this._loyaltyCabinetOpen = true;
    this.renderLoyaltyCabinet();
  },

  closeLoyaltyCabinet: function() {
    this._loyaltyCabinetOpen = false;
    var bd = document.getElementById('loyalty-cabinet-backdrop');
    if (bd) bd.classList.add('hidden');
  },

  ensureLoyaltyCabinetContainer: function() {
    var bd = document.getElementById('loyalty-cabinet-backdrop');
    if (bd) return bd;
    var scaler = document.getElementById('kiosk-scaler') || document.body;
    bd = document.createElement('div');
    bd.id = 'loyalty-cabinet-backdrop';
    bd.className = 'loyalty-cabinet-backdrop hidden';
    scaler.appendChild(bd);
    return bd;
  },

  renderLoyaltyCabinet: function() {
    var bd = this.ensureLoyaltyCabinetContainer();
    if (!bd) return;
    if (!this._loyaltyCabinetOpen) {
      bd.classList.add('hidden');
      return;
    }

    var self = this;
    var st = window.Kiosk.state;
    var loyalty = this.ensureLoyaltyState();
    var totals = this.calcTotals();
    var cartHasItems = (st.cart && st.cart.length > 0);
    var pctProgress = Math.min(100, Math.round((loyalty.totalSpent / Math.max(1, loyalty.nextTierTarget)) * 100));
    var leftToNext = Math.max(0, loyalty.nextTierTarget - loyalty.totalSpent);

    var bodyHtml = '';

    if (!loyalty.connected) {
      var formattedPhone = this.formatPhoneFromDigits(this._numpadDigits);
      var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Сброс', '0', '⌫'];
      var numpadHtml = keys.map(function(k) {
        return '<button type="button" class="lc-numpad-key" data-lnum="' + k + '">' + k + '</button>';
      }).join('');

      bodyHtml =
        '<div class="lc-vip-card">' +
          '<div class="lc-vip-top">' +
            '<div>' +
              '<div class="lc-tier-pill">✨ КЛУБ «ЭТО БАЗА» · iikoCard</div>' +
              '<div style="font-size:30px; font-weight:900; margin-bottom:6px;">Получите +50 баллов прямо сейчас</div>' +
              '<div style="font-size:18px; color:#CBD5E1;">Кэшбэк до 10% с каждого заказа, оплата баллами до 50% и каждый 6-й кофе за 1 балл</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex; gap:12px; margin-top:10px;">' +
            '<input type="tel" class="lw-input-dark" id="lc-phone-display" value="' + formattedPhone + '" placeholder="+7 (___) ___-__-__" />' +
            '<button type="button" class="lw-btn-coral" id="lc-login-submit">Войти · +50 б.</button>' +
          '</div>' +
          '<div class="lc-numpad-grid">' + numpadHtml + '</div>' +
          '<button type="button" id="lc-demo-quick-login" style="width:100%; margin-top:14px; height:58px; border-radius:18px; border:1.5px solid rgba(74,222,128,0.55); background:rgba(22,163,74,0.22); color:#86EFAC; font-size:19px; font-weight:900; cursor:pointer;">' +
            '⚡ Демо-вход: открыть карту гостя Влад (240 баллов + история покупок)' +
          '</button>' +
        '</div>' +

        '<div class="lc-promo-banner">' +
          '<div>' +
            '<div style="font-size:14px; font-weight:900; text-transform:uppercase; letter-spacing:0.05em; color:#FED7AA; margin-bottom:4px;">🔥 АКЦИЯ ПРОГРАММЫ ЛОЯЛЬНОСТИ</div>' +
            '<div style="font-size:24px; font-weight:900;">Двойной кэшбэк 10% на Комбо «Это База»</div>' +
            '<div style="font-size:16px; color:#FFEDD5; margin-top:4px;">Подключите карту и соберите набор из 3 блюд с повышенным начислением баллов</div>' +
          '</div>' +
          '<button type="button" class="lc-promo-cta" id="lc-banner-combo-btn">Собрать комбо →</button>' +
        '</div>';
    } else {
      // Кофейные штампы (5 + 1)
      var stampsHtml = '';
      for (var stIdx = 1; stIdx <= loyalty.coffeeStampsGoal; stIdx++) {
        var isFilled = stIdx <= loyalty.coffeeStamps;
        stampsHtml += '<div class="lc-stamp' + (isFilled ? ' filled' : '') + '">' + (isFilled ? '☕' : stIdx) + '</div>';
      }
      stampsHtml += '<div class="lc-stamp gift" title="6-й кофе за 1 балл">🎁</div>';

      // Таблица последних покупок и начислений
      var rowsHtml = (loyalty.history || []).map(function(row) {
        var ptsHtml = '';
        if (row.spent > 0) {
          ptsHtml += '<span class="lh-pts-pill minus">−' + row.spent + ' б.</span>';
        }
        if (row.earned > 0) {
          ptsHtml += '<span class="lh-pts-pill plus">+' + row.earned + ' б.</span>';
        }
        var reorderHtml = (row.reorderItems && row.reorderItems.length)
          ? ('<div><button type="button" class="lh-reorder-btn" data-reorder-id="' + row.id + '">↻ Повторить заказ</button></div>')
          : '';

        return (
          '<tr>' +
            '<td style="white-space:nowrap;">' +
              '<div style="font-weight:800; color:#fff;">' + row.checkNum + '</div>' +
              '<div style="font-size:14px; color:#9CA3AF;">' + row.date + '</div>' +
            '</td>' +
            '<td>' +
              '<div style="font-weight:700; color:#F3F4F6; line-height:1.35;">' + row.itemsSummary + '</div>' +
              reorderHtml +
            '</td>' +
            '<td style="font-weight:900; color:#fff; white-space:nowrap;">' + (row.total > 0 ? (row.total + ' ₽') : '—') + '</td>' +
            '<td style="text-align:right;">' + ptsHtml + '</td>' +
          '</tr>'
        );
      }).join('');

      bodyHtml =
        '<div class="lc-vip-card">' +
          '<div class="lc-vip-top">' +
            '<div>' +
              '<div class="lc-tier-pill">👑 ' + loyalty.tier + ' · Кэшбэк ' + totals.effectiveRate + '%</div>' +
              '<div style="font-size:32px; font-weight:900;">' + loyalty.name + ' · <span style="font-size:22px; color:#CBD5E1;">' + loyalty.phone + '</span></div>' +
              '<div style="font-size:16px; color:#9CA3AF; margin-top:4px;">1 балл = 1 ₽ · Можно оплатить до 50% суммы чека</div>' +
            '</div>' +
            '<div class="lc-balance-box">' +
              '<div class="lc-balance-num">' + loyalty.balance + ' б.</div>' +
              '<div class="lc-balance-sub">Доступно к списанию</div>' +
            '</div>' +
          '</div>' +

          '<div class="lw-progress-wrap">' +
            '<div class="lw-progress-labels">' +
              '<span>Накоплено заказов: ' + loyalty.totalSpent + ' ₽</span>' +
              '<span>' + (leftToNext > 0 ? ('До уровня «' + loyalty.nextTierName + '» осталось ' + leftToNext + ' ₽') : 'Максимальный уровень 10%!') + '</span>' +
            '</div>' +
            '<div class="lw-progress-track"><div class="lw-progress-fill" style="width:' + pctProgress + '%;"></div></div>' +
          '</div>' +

          '<div style="display:flex; align-items:center; justify-content:space-between; gap:14px; margin-top:18px;">' +
            (cartHasItems
              ? ('<button type="button" class="lw-btn-coral" id="lc-spend-toggle-btn" style="flex:1; background:' + (loyalty.useBonuses ? '#16A34A' : '') + ';">' +
                  (loyalty.useBonuses ? ('✓ Списываем −' + totals.bonusDiscount + ' ₽ в текущий заказ') : ('Списать баллы в заказ (до −' + Math.min(loyalty.balance, Math.floor(totals.subtotal * 0.5)) + ' ₽)')) +
                '</button>')
              : ('<button type="button" class="lw-btn-coral" id="lc-go-catalog-btn" style="flex:1;">Выбрать блюда и потратить баллы →</button>')) +
            '<button type="button" id="lc-logout-btn" style="height:64px; padding:0 20px; border-radius:18px; border:1.5px solid rgba(255,255,255,0.2); background:rgba(255,255,255,0.08); color:#D1D5DB; font-size:17px; font-weight:800; cursor:pointer;">Выйти</button>' +
          '</div>' +
        '</div>' +

        '<div class="lc-promo-banner">' +
          '<div>' +
            '<div style="font-size:14px; font-weight:900; text-transform:uppercase; letter-spacing:0.05em; color:#FED7AA; margin-bottom:4px;">🔥 ПЕРСОНАЛЬНОЕ ПРЕДЛОЖЕНИЕ</div>' +
            '<div style="font-size:23px; font-weight:900;">' + (loyalty.doubleCashbackCombo ? '✓ Активировано: 10% кэшбэк на Комбо «Это База»!' : 'Двойной кэшбэк 10% на Комбо «Это База»') + '</div>' +
            '<div style="font-size:16px; color:#FFEDD5; margin-top:4px;">Соберите комбо сейчас и получите до +60 бонусных баллов на счёт</div>' +
          '</div>' +
          '<button type="button" class="lc-promo-cta" id="lc-banner-combo-btn">' + (loyalty.doubleCashbackCombo ? 'Открыть комбо →' : 'Активировать и собрать →') + '</button>' +
        '</div>' +

        '<div class="lc-offers-grid">' +
          '<div class="lc-offer-card">' +
            '<div>' +
              '<div style="font-size:14px; font-weight:800; color:#FCA5A5; margin-bottom:4px;">☕ КОФЕЙНЫЙ АБОНЕМЕНТ (5+1)</div>' +
              '<div style="font-size:20px; font-weight:900;">Собрано ' + loyalty.coffeeStamps + ' из ' + loyalty.coffeeStampsGoal + ' чашек</div>' +
              '<div style="font-size:15px; color:#9CA3AF; margin-top:4px;">Следующий Капучино 0.3 л — за 1 ₽ по карте</div>' +
            '</div>' +
            '<div class="lc-stamps-row">' + stampsHtml + '</div>' +
            '<button type="button" id="lc-add-coffee-gift" style="height:48px; border-radius:14px; border:none; background:rgba(235,122,103,0.24); color:#FCA5A5; font-size:16px; font-weight:900; cursor:pointer;">+ Добавить Капучино 0.3 в заказ</button>' +
          '</div>' +

          '<div class="lc-offer-card">' +
            '<div>' +
              '<div style="font-size:14px; font-weight:800; color:#86EFAC; margin-bottom:4px;">🎯 УРОВНИ ПРОГРАММЫ ЛОЯЛЬНОСТИ</div>' +
              '<div style="font-size:20px; font-weight:900;">Старт 5% → Свой 7% → Легенда 10%</div>' +
              '<div style="font-size:15px; color:#9CA3AF; margin-top:4px;">Подарок на день рождения + секретные промокоды для участников клуба</div>' +
            '</div>' +
            '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
              '<span style="background:rgba(255,255,255,0.08); padding:6px 10px; border-radius:10px; font-size:14px; font-weight:800;">🎂 +200 б. в ДР</span>' +
              '<span style="background:rgba(255,255,255,0.08); padding:6px 10px; border-radius:10px; font-size:14px; font-weight:800;">⚡ Без карты и SMS</span>' +
            '</div>' +
            '<button type="button" id="lc-apply-club-promo" style="height:48px; border-radius:14px; border:none; background:rgba(34,197,94,0.22); color:#86EFAC; font-size:16px; font-weight:900; cursor:pointer;">🎟 Применить купон клуба ЯК-26 (−150 ₽)</button>' +
          '</div>' +
        '</div>' +

        '<div class="lc-table-card">' +
          '<div class="lc-table-head-bar">' +
            '<span style="font-size:20px; font-weight:900;">📋 Последние покупки и начисления баллов</span>' +
            '<span style="font-size:15px; color:#9CA3AF; font-weight:700;">История iikoCard</span>' +
          '</div>' +
          '<table class="loyalty-history-table">' +
            '<thead>' +
              '<tr>' +
                '<th>Чек и дата</th>' +
                '<th>Состав покупки</th>' +
                '<th>Сумма</th>' +
                '<th style="text-align:right;">Баллы</th>' +
              '</tr>' +
            '</thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
          '</table>' +
        '</div>';
    }

    bd.innerHTML =
      '<div class="loyalty-cabinet-modal">' +
        '<div class="lc-head">' +
          '<div>' +
            '<h3>🎁 Программа лояльности «Это База»</h3>' +
            '<div style="font-size:16px; color:#9CA3AF; margin-top:2px;">Баллы iikoCard, персональные акции и история ваших покупок</div>' +
          '</div>' +
          '<button type="button" class="lc-close-btn" id="lc-close-btn">✕ Закрыть</button>' +
        '</div>' +
        '<div class="lc-body scroll-y">' +
          bodyHtml +
        '</div>' +
      '</div>';

    bd.classList.remove('hidden');

    // Bind events inside Loyalty Cabinet
    bd.onclick = function(ev) {
      if (ev.target === bd) self.closeLoyaltyCabinet();
    };
    var closeBtn = document.getElementById('lc-close-btn');
    if (closeBtn) closeBtn.addEventListener('click', function() { self.closeLoyaltyCabinet(); });

    var numKeys = bd.querySelectorAll('[data-lnum]');
    for (var nk = 0; nk < numKeys.length; nk++) {
      numKeys[nk].addEventListener('click', function() {
        var val = this.getAttribute('data-lnum');
        if (val === 'Сброс') {
          self._numpadDigits = '';
        } else if (val === '⌫') {
          self._numpadDigits = self._numpadDigits.slice(0, -1);
        } else if (self._numpadDigits.length < 10) {
          self._numpadDigits += val;
        }
        self.renderLoyaltyCabinet();
      });
    }

    var loginSubmit = document.getElementById('lc-login-submit');
    if (loginSubmit) {
      loginSubmit.addEventListener('click', function() {
        var inp = document.getElementById('lc-phone-display');
        var ph = (inp && inp.value.trim()) || self.formatPhoneFromDigits(self._numpadDigits) || '+7 (912) 000-72-72';
        self.connectLoyalty(ph, true);
        self.renderLoyaltyCabinet();
        self.render();
      });
    }

    var demoLoginBtn = document.getElementById('lc-demo-quick-login');
    if (demoLoginBtn) {
      demoLoginBtn.addEventListener('click', function() {
        self.connectLoyalty('+7 (912) 000-72-72', false);
        self.renderLoyaltyCabinet();
        self.render();
      });
    }

    var spendToggle = document.getElementById('lc-spend-toggle-btn');
    if (spendToggle) {
      spendToggle.addEventListener('click', function() {
        loyalty.useBonuses = !loyalty.useBonuses;
        self.renderLoyaltyCabinet();
        self.render();
      });
    }

    var goCatalogBtn = document.getElementById('lc-go-catalog-btn');
    if (goCatalogBtn) {
      goCatalogBtn.addEventListener('click', function() {
        self.closeLoyaltyCabinet();
        window.Kiosk.router.go('catalog');
      });
    }

    var logoutBtn = document.getElementById('lc-logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function() {
        loyalty.connected = false;
        loyalty.useBonuses = false;
        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        self.renderLoyaltyCabinet();
        self.render();
      });
    }

    var bannerComboBtn = document.getElementById('lc-banner-combo-btn');
    if (bannerComboBtn) {
      bannerComboBtn.addEventListener('click', function() {
        if (!loyalty.connected) {
          self.connectLoyalty('+7 (912) 000-72-72', false);
        }
        loyalty.doubleCashbackCombo = true;
        if (window.Kiosk.showToast) {
          window.Kiosk.showToast('🔥 Активирован кэшбэк 10% на Комбо «Это База»!');
        }
        self.closeLoyaltyCabinet();
        window.Kiosk.router.go('combo');
      });
    }

    var addCoffeeGift = document.getElementById('lc-add-coffee-gift');
    if (addCoffeeGift) {
      addCoffeeGift.addEventListener('click', function() {
        st.cart = st.cart || [];
        st.cart.push({
          id: Date.now() + Math.random(),
          productId: 'coffee-cappuccino',
          sizeKey: '0.3',
          name: 'Капучино 0.3 л (Подарок клуба)',
          sizeLabel: '300 мл · Акция 5+1',
          qty: 1,
          unitPrice: 1,
          selectedMods: {},
          selectedModsOrder: [],
          removedIngs: {},
          mods: ['Бонус программы лояльности'],
          removed: []
        });
        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        if (window.Kiosk.showToast) window.Kiosk.showToast('☕ Капучино за 1 ₽ добавлен в заказ!');
        self.closeLoyaltyCabinet();
        window.Kiosk.router.go('cart');
      });
    }

    var applyClubPromo = document.getElementById('lc-apply-club-promo');
    if (applyClubPromo) {
      applyClubPromo.addEventListener('click', function() {
        st.promoCode = 'ЯК-26';
        if (window.Kiosk.showToast) window.Kiosk.showToast('🎟 Применён купон клуба ЯК-26 (−150 ₽)');
        self.closeLoyaltyCabinet();
        window.Kiosk.router.go('cart');
      });
    }

    var reorderBtns = bd.querySelectorAll('[data-reorder-id]');
    for (var rb = 0; rb < reorderBtns.length; rb++) {
      reorderBtns[rb].addEventListener('click', function() {
        self.reorderHistoryCheck(this.getAttribute('data-reorder-id'), this);
      });
    }
  },

  render: function() {
    var root = document.getElementById('screen-cart');
    if (!root) return;

    root.classList.add('cart-screen');
    var st = window.Kiosk.state;
    var cart = st.cart || [];
    var loyalty = this.ensureLoyaltyState();
    var totals = this.calcTotals();
    var orderTypeLabel = st.orderType === 'takeaway' ? '🛍 С собой' : '🍽 В зале';

    var itemsHtml = '';
    if (!cart.length) {
      itemsHtml =
        '<div style="background:#fff; border-radius:30px; padding:54px 32px; text-align:center;">' +
          '<div style="font-size:64px; margin-bottom:12px;">🛒</div>' +
          '<div style="font-size:30px; font-weight:900; margin-bottom:10px;">Корзина пока пуста</div>' +
          '<div style="font-size:20px; color:var(--muted); margin-bottom:24px;">Выберите шаурму, бургер или соберите выгодное комбо</div>' +
          '<button class="add-to-cart-btn" id="cart-go-menu-btn" style="max-width:360px; margin:0 auto; justify-content:center;">Перейти в меню</button>' +
        '</div>';
    } else {
      itemsHtml = '<div class="cart-items-wrap">' + cart.map(function(item, idx) {
        var lineSum = item.unitPrice * item.qty;
        var details = [];
        if (item.sizeLabel) details.push(item.sizeLabel);
        if (item.mods && item.mods.length) details.push('+ ' + item.mods.join(', '));
        if (item.removed && item.removed.length) details.push('Без: ' + item.removed.join(', '));

        var canEdit = !!(item.isCombo || item.productId || item.name);
        return (
          '<div class="cart-item">' +
            '<div class="cart-item-main" data-cedit="' + idx + '" title="Нажмите, чтобы изменить размер или добавки">' +
              '<div class="cart-item-title">' + item.name + '</div>' +
              '<div class="cart-item-details">' + details.join(' · ') + '</div>' +
              (canEdit ? '<div class="cart-edit-badge">✏️ Изменить состав и размер ›</div>' : '') +
            '</div>' +
            '<div class="cart-item-right">' +
              '<div class="cart-qty-mini">' +
                '<button data-cdec="' + idx + '">−</button>' +
                '<span>' + item.qty + '</span>' +
                '<button data-cinc="' + idx + '">+</button>' +
              '</div>' +
              '<div class="cart-item-price">' + lineSum + ' ₽</div>' +
              '<button class="search-clear" data-cdel="' + idx + '" style="position:static; transform:none;" title="Удалить">×</button>' +
            '</div>' +
          '</div>'
        );
      }).join('') + '</div>';
    }

    // Блок допродаж прямо в корзине (сначала 4 популярных, по кнопке «Ещё» — весь список)
    var allUpsellsList = this.getUpsells();
    var inlineExpanded = !!this._inlineUpsellExpanded;
    var inlineCat = this._inlineUpsellCat || 'Все';
    var inlineVisible = inlineExpanded
      ? allUpsellsList.filter(function(u) { return inlineCat === 'Все' || u.cat === inlineCat; })
      : allUpsellsList.slice(0, 4);

    var inlineCatsHtml = '';
    if (inlineExpanded) {
      var uCats = ['Все'];
      allUpsellsList.forEach(function(item) {
        if (item.cat && uCats.indexOf(item.cat) === -1) uCats.push(item.cat);
      });
      inlineCatsHtml = '<div class="upsell-cat-pills">' + uCats.map(function(cn) {
        var lbl = cn === 'Все' ? ('Все (' + allUpsellsList.length + ')') : cn;
        return '<button type="button" class="upsell-cat-pill' + (inlineCat === cn ? ' active' : '') + '" data-inline-ucat="' + cn + '">' + lbl + '</button>';
      }).join('') + '</div>';
    }

    var inCartUpsellTiles = inlineVisible.map(function(u) {
      var existingQty = 0;
      for (var c = 0; c < cart.length; c++) {
        if (cart[c].upsellId === u.id || cart[c].name === u.name) {
          existingQty += cart[c].qty;
        }
      }
      return (
        '<div class="cart-upsell-tile' + (existingQty > 0 ? ' in-cart' : '') + '" data-cart-upsell="' + u.id + '">' +
          '<div class="cut-left">' +
            '<div class="cut-ico">' + u.icon + '</div>' +
            '<div>' +
              '<div class="cut-name">' + u.name + '</div>' +
              '<div class="cut-sub">' + (u.sub || 'Популярное дополнение') + '</div>' +
            '</div>' +
          '</div>' +
          '<button class="cut-btn">' + (existingQty > 0 ? ('✓ ×' + existingQty + ' (+)') : ('+' + u.price + ' ₽')) + '</button>' +
        '</div>'
      );
    }).join('');

    var inlineExpandBtnHtml = allUpsellsList.length > 4
      ? ('<button type="button" class="upsell-expand-btn" id="btn-inline-upsell-expand">' +
          (inlineExpanded ? 'Свернуть до 4 популярных ▲' : ('➕ Ещё · Показать весь список (' + allUpsellsList.length + ') ⌄')) +
        '</button>')
      : '';

    var inCartUpsellHtml =
      '<div class="cart-card-box">' +
        '<div class="cart-box-title">' +
          '<span>🔥 Добавить к заказу</span>' +
          '<span style="font-size:16px; color:var(--muted); font-weight:700;">' + (inlineExpanded ? ('Весь список · ' + allUpsellsList.length + ' поз.') : 'Топ-4 в одно касание') + '</span>' +
        '</div>' +
        inlineCatsHtml +
        '<div class="cart-upsell-grid">' + inCartUpsellTiles + '</div>' +
        inlineExpandBtnHtml +
      '</div>';

    // Обновлённая карточка системы лояльности iikoCard с флеш-анимацией и входом в кабинет/таблицу покупок
    var pctProgress = Math.min(100, Math.round((loyalty.totalSpent / Math.max(1, loyalty.nextTierTarget)) * 100));
    var leftToNext = Math.max(0, loyalty.nextTierTarget - loyalty.totalSpent);
    var loyaltyHtml = '';
    if (!loyalty.connected) {
      loyaltyHtml =
        '<div class="loyalty-widget-card">' +
          '<div class="lw-top-row">' +
            '<span class="lw-badge">✨ iikoCard · Клуб «Это База»</span>' +
            '<button type="button" class="lw-open-btn" id="open-loyalty-cabinet-btn">Баллы, акции и таблица ›</button>' +
          '</div>' +
          '<h3 class="lw-title">Войдите по номеру и получите +50 баллов</h3>' +
          '<div class="lw-sub">Копите до 10% баллами, оплачивайте до 50% заказа и забирайте 6-й кофе за 1 ₽</div>' +
          '<div class="lw-perks-chips">' +
            '<span class="lw-perk-chip">🎁 +50 б. сразу</span>' +
            '<span class="lw-perk-chip">🔥 10% кэшбэк на Комбо</span>' +
            '<span class="lw-perk-chip">☕ 4/5 штампов кофе</span>' +
          '</div>' +
          '<div class="inline-form" style="position:relative; z-index:2;">' +
            '<input type="tel" class="lw-input-dark" id="iiko-phone-input" placeholder="+7 (912) 000-72-72" value="' + (loyalty.phone || '') + '" />' +
            '<button type="button" class="lw-btn-coral" id="iiko-connect-btn">Войти</button>' +
          '</div>' +
        '</div>';
    } else {
      loyaltyHtml =
        '<div class="loyalty-widget-card">' +
          '<div class="lw-top-row">' +
            '<span class="lw-badge connected">👑 ' + loyalty.tier + ' · Кэшбэк ' + totals.effectiveRate + '%</span>' +
            '<button type="button" class="lw-open-btn" id="open-loyalty-cabinet-btn">📋 История покупок и акции ›</button>' +
          '</div>' +
          '<div class="lw-balance-row">' +
            '<div>' +
              '<div style="font-size:17px; color:#CBD5E1; font-weight:700;">' + loyalty.name + ' · ' + loyalty.phone + '</div>' +
              '<div class="lw-pts-big">' + loyalty.balance + ' баллов</div>' +
              (cart.length ? ('<div style="font-size:16px; color:#86EFAC; font-weight:700; margin-top:4px;">Начислим за этот заказ: +' + totals.cashback + ' б.</div>') : '') +
            '</div>' +
            (cart.length
              ? ('<button type="button" class="lw-btn-coral" id="iiko-toggle-spend" style="background:' + (loyalty.useBonuses ? '#16A34A' : '') + ';">' +
                  (loyalty.useBonuses ? ('✓ Списываем −' + totals.bonusDiscount + ' ₽') : 'Списать баллы') +
                '</button>')
              : ('<button type="button" class="lw-btn-coral" id="open-loyalty-cabinet-btn-2">Открыть кабинет</button>')) +
          '</div>' +
          '<div class="lw-progress-wrap">' +
            '<div class="lw-progress-labels">' +
              '<span>Ваш прогресс: ' + loyalty.totalSpent + ' ₽</span>' +
              '<span>' + (leftToNext > 0 ? ('До «' + loyalty.nextTierName + '» осталось ' + leftToNext + ' ₽') : 'Уровень Легенда 10%') + '</span>' +
            '</div>' +
            '<div class="lw-progress-track"><div class="lw-progress-fill" style="width:' + pctProgress + '%;"></div></div>' +
          '</div>' +
        '</div>';
    }

    // Блок Промокодов
    var promoHtml =
      '<div class="cart-card-box">' +
        '<div class="cart-box-title">' +
          '<span>🎟 Промокод или купон</span>' +
          (st.promoCode ? ('<span style="font-size:17px; color:var(--green); font-weight:800;">Применён: ' + st.promoCode + '</span>') : '') +
        '</div>' +
        '<div class="inline-form">' +
          '<input type="text" class="kiosk-input" id="promo-input" placeholder="Введите код (ST30 или ЯК-26)" value="' + (st.promoCode || '') + '" />' +
          (st.promoCode
            ? '<button class="kiosk-btn-dark" id="promo-clear-btn" style="background:#FEE2E2; color:#B91C1C;">Сбросить</button>'
            : '<button class="kiosk-btn-dark" id="promo-apply-btn">Применить</button>') +
        '</div>' +
        '<div class="promo-tags">' +
          '<button class="promo-pill" data-quick-promo="ST30">ST30 (−30%)</button>' +
          '<button class="promo-pill" data-quick-promo="ЯК-26">ЯК-26 (−150 ₽)</button>' +
        '</div>' +
      '</div>';

    // Матовое окно допродаж поверх корзины (с расширением до полного списка)
    var upsellHtml = '';
    if (this._upsellOpen) {
      var allModalUpsells = this.getUpsells();
      var modalExp = !!this._modalUpsellExpanded;
      var upsells = modalExp ? allModalUpsells : allModalUpsells.slice(0, 3);
      var self = this;
      var uCards = upsells.map(function(u) {
        var added = !!self._upsellAdded[u.id];
        return (
          '<div class="upsell-card' + (added ? ' added' : '') + '" data-upsell-id="' + u.id + '">' +
            '<div class="u-ico">' + u.icon + '</div>' +
            '<div class="u-name">' + u.name + '</div>' +
            '<div class="u-price">' + (added ? '✓ Добавлено' : ('+' + u.price + ' ₽')) + '</div>' +
          '</div>'
        );
      }).join('');

      var modalExpandBtn = allModalUpsells.length > 3
        ? ('<button type="button" class="upsell-expand-btn" id="btn-modal-upsell-expand" style="margin-top:0; margin-bottom:22px;">' +
            (modalExp ? 'Свернуть до 3 популярных ▲' : ('➕ Ещё · Показать весь список (' + allModalUpsells.length + ') ⌄')) +
          '</button>')
        : '';

      upsellHtml =
        '<div class="upsell-backdrop" id="upsell-backdrop">' +
          '<div class="upsell-modal">' +
            '<h3>Не забудьте к заказу</h3>' +
            '<p>Чаще всего гости добавляют перед оплатой — или откройте весь список</p>' +
            '<div class="upsell-grid' + (modalExp ? ' expanded-scroll' : '') + '">' + uCards + '</div>' +
            modalExpandBtn +
            '<div style="display:flex; gap:16px;">' +
              '<button class="card-back-btn" id="upsell-skip-btn" style="flex:1; justify-content:center; height:84px; background:var(--bg);">Нет, спасибо</button>' +
              '<button class="add-to-cart-btn" id="upsell-pay-btn" style="flex:2; justify-content:center;">Перейти к оплате · ' + totals.finalTotal + ' ₽</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    root.innerHTML =
      '<div class="cart-head">' +
        '<div style="display:flex; align-items:center; gap:18px;">' +
          '<h2>Ваш заказ</h2>' +
          '<button class="filter-chip" id="cart-type-toggle" style="background:#FFF1EE; color:#D65E4A; font-weight:800;">' + orderTypeLabel + '</button>' +
        '</div>' +
        '<button class="card-back-btn" id="cart-back-btn">← Продолжить выбор</button>' +
      '</div>' +

      '<div class="cart-scroll scroll-y">' +
        itemsHtml +
        (cart.length ? (inCartUpsellHtml + loyaltyHtml + promoHtml) : loyaltyHtml) +
      '</div>' +

      '<div class="cart-footer">' +
        '<div class="cart-totals-row"><span>Сумма заказа</span><span>' + totals.subtotal + ' ₽</span></div>' +
        (totals.promoDiscount > 0 ? '<div class="cart-totals-row" style="color:var(--green);"><span>' + totals.promoLabel + '</span><span>−' + totals.promoDiscount + ' ₽</span></div>' : '') +
        (totals.bonusDiscount > 0 ? '<div class="cart-totals-row" style="color:var(--green);"><span>Списание бонусов Айко</span><span>−' + totals.bonusDiscount + ' ₽</span></div>' : '') +
        '<div class="cart-totals-row final"><span>К оплате</span><span>' + totals.finalTotal + ' ₽</span></div>' +
        '<button class="add-to-cart-btn" id="cart-checkout-btn" style="justify-content:center; width:100%;"' + (!cart.length ? ' disabled' : '') + '>' +
          (cart.length ? ('Оплатить · ' + totals.finalTotal + ' ₽') : 'Добавьте блюда для оплаты') +
        '</button>' +
      '</div>' +
      upsellHtml;

    if (this._loyaltyCabinetOpen) {
      this.renderLoyaltyCabinet();
    }

    this.bindEvents(root);
  },

  bindEvents: function(root) {
    var self = this;
    var st = window.Kiosk.state;
    var cart = st.cart || [];

    var backBtn = root.querySelector('#cart-back-btn');
    if (backBtn) backBtn.addEventListener('click', function() { window.Kiosk.router.go('catalog'); });

    var goMenuBtn = root.querySelector('#cart-go-menu-btn');
    if (goMenuBtn) goMenuBtn.addEventListener('click', function() { window.Kiosk.router.go('catalog'); });

    var typeToggle = root.querySelector('#cart-type-toggle');
    if (typeToggle) {
      typeToggle.addEventListener('click', function() {
        st.orderType = st.orderType === 'takeaway' ? 'dine-in' : 'takeaway';
        self.render();
      });
    }

    // Переход обратно в карточку блюда / комбо для редактирования состава и модификаторов
    var editEls = root.querySelectorAll('[data-cedit]');
    for (var ei = 0; ei < editEls.length; ei++) {
      editEls[ei].addEventListener('click', function() {
        var idx = parseInt(this.getAttribute('data-cedit'), 10);
        var item = cart[idx];
        if (!item) return;
        if (item.isCombo && window.Kiosk.combo && window.Kiosk.combo.openForEdit) {
          window.Kiosk.combo.openForEdit(idx, item);
          window.Kiosk.router.go('combo');
          return;
        }
        if (!item.productId && window.KioskData && window.KioskData.PRODUCTS) {
          var plist = window.KioskData.PRODUCTS;
          for (var p = 0; p < plist.length; p++) {
            if (item.name && item.name.indexOf(plist[p].name) !== -1) {
              item.productId = plist[p].id;
              break;
            }
          }
        }
        if (window.Kiosk.card && window.Kiosk.card.openForEdit) {
          window.Kiosk.card.openForEdit(idx, item);
          window.Kiosk.router.go('card');
        }
      });
    }

    // +/-/удалить позиции
    var decBtns = root.querySelectorAll('[data-cdec]');
    for (var i = 0; i < decBtns.length; i++) {
      decBtns[i].addEventListener('click', function() {
        var idx = parseInt(this.getAttribute('data-cdec'), 10);
        if (cart[idx].qty > 1) cart[idx].qty--;
        else cart.splice(idx, 1);
        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        self.render();
      });
    }
    var incBtns = root.querySelectorAll('[data-cinc]');
    for (var j = 0; j < incBtns.length; j++) {
      incBtns[j].addEventListener('click', function() {
        var idx = parseInt(this.getAttribute('data-cinc'), 10);
        if (cart[idx].qty < 20) cart[idx].qty++;
        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        self.render();
      });
    }
    var delBtns = root.querySelectorAll('[data-cdel]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].addEventListener('click', function() {
        var idx = parseInt(this.getAttribute('data-cdel'), 10);
        cart.splice(idx, 1);
        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        self.render();
      });
    }

    // Айко (iikoCard) и вход в кабинет лояльности
    var openCabBtn = root.querySelector('#open-loyalty-cabinet-btn');
    if (openCabBtn) {
      openCabBtn.addEventListener('click', function() {
        self.openLoyaltyCabinet();
      });
    }
    var openCabBtn2 = root.querySelector('#open-loyalty-cabinet-btn-2');
    if (openCabBtn2) {
      openCabBtn2.addEventListener('click', function() {
        self.openLoyaltyCabinet();
      });
    }
    var iikoConnect = root.querySelector('#iiko-connect-btn');
    if (iikoConnect) {
      iikoConnect.addEventListener('click', function() {
        var inp = root.querySelector('#iiko-phone-input');
        var val = (inp && inp.value.trim()) || '+7 (912) 000-72-72';
        self.connectLoyalty(val, false);
        self.render();
      });
    }
    var iikoSpend = root.querySelector('#iiko-toggle-spend');
    if (iikoSpend) {
      iikoSpend.addEventListener('click', function() {
        st.loyalty.useBonuses = !st.loyalty.useBonuses;
        self.render();
      });
    }

    // Промокоды
    var promoApply = root.querySelector('#promo-apply-btn');
    if (promoApply) {
      promoApply.addEventListener('click', function() {
        var inp = root.querySelector('#promo-input');
        var code = (inp ? inp.value.trim().toUpperCase() : '');
        var promos = self.getPromocodes();
        if (promos[code]) {
          st.promoCode = code;
          if (window.Kiosk.showToast) window.Kiosk.showToast(promos[code].label);
          self.render();
        } else {
          if (window.Kiosk.showToast) window.Kiosk.showToast('Купон не найден (попробуйте ST30 или ЯК-26)');
        }
      });
    }
    var promoClear = root.querySelector('#promo-clear-btn');
    if (promoClear) {
      promoClear.addEventListener('click', function() {
        st.promoCode = '';
        self.render();
      });
    }
    var quickPromos = root.querySelectorAll('[data-quick-promo]');
    for (var p = 0; p < quickPromos.length; p++) {
      quickPromos[p].addEventListener('click', function() {
        var code = this.getAttribute('data-quick-promo');
        st.promoCode = code;
        var promos = self.getPromocodes();
        if (window.Kiosk.showToast && promos[code]) window.Kiosk.showToast(promos[code].label);
        self.render();
      });
    }

    // Быстрые допродажи прямо из блока внутри корзины
    var inlineUpsellTiles = root.querySelectorAll('[data-cart-upsell]');
    for (var iu = 0; iu < inlineUpsellTiles.length; iu++) {
      inlineUpsellTiles[iu].addEventListener('click', function() {
        var uid = this.getAttribute('data-cart-upsell');
        var list = self.getUpsells();
        var found = null;
        for (var k = 0; k < list.length; k++) {
          if (list[k].id === uid) found = list[k];
        }
        if (!found) return;
        var merged = false;
        for (var c = 0; c < st.cart.length; c++) {
          if (st.cart[c].upsellId === found.id || st.cart[c].name === found.name) {
            st.cart[c].qty++;
            merged = true;
            break;
          }
        }
        if (!merged) {
          st.cart.push({
            id: Date.now() + Math.random(),
            upsellId: found.id,
            productId: found.productId || null,
            sizeKey: found.sizeKey || null,
            name: found.name,
            sizeLabel: 'Допродажа',
            qty: 1,
            unitPrice: found.price,
            selectedMods: {},
            selectedModsOrder: [],
            removedIngs: {},
            mods: [],
            removed: []
          });
        }
        if (window.Kiosk.animateFlyToCart) window.Kiosk.animateFlyToCart(this, { icon: found.icon || '🍟' });
        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        if (window.Kiosk.showToast) window.Kiosk.showToast('Добавлено: ' + found.name);
        self.render();
      });
    }

    var inlineExpBtn = root.querySelector('#btn-inline-upsell-expand');
    if (inlineExpBtn) {
      inlineExpBtn.addEventListener('click', function() {
        self._inlineUpsellExpanded = !self._inlineUpsellExpanded;
        if (!self._inlineUpsellExpanded) self._inlineUpsellCat = 'Все';
        self.render();
      });
    }

    var inlineCatPills = root.querySelectorAll('[data-inline-ucat]');
    for (var ic = 0; ic < inlineCatPills.length; ic++) {
      inlineCatPills[ic].addEventListener('click', function() {
        self._inlineUpsellCat = this.getAttribute('data-inline-ucat');
        self.render();
      });
    }

    var modalExpBtn = root.querySelector('#btn-modal-upsell-expand');
    if (modalExpBtn) {
      modalExpBtn.addEventListener('click', function() {
        self._modalUpsellExpanded = !self._modalUpsellExpanded;
        self.render();
      });
    }

    // Переход к оплате -> сначала показываем матовое окно допродаж
    var checkoutBtn = root.querySelector('#cart-checkout-btn');
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', function() {
        if (!cart.length) return;
        self._upsellOpen = true;
        self._modalUpsellExpanded = false;
        self._upsellAdded = {};
        self.render();
      });
    }

    // Внутри модалки допродаж
    var upsellCards = root.querySelectorAll('[data-upsell-id]');
    for (var u = 0; u < upsellCards.length; u++) {
      upsellCards[u].addEventListener('click', function() {
        var uid = this.getAttribute('data-upsell-id');
        if (self._upsellAdded[uid]) return;
        var list = self.getUpsells();
        var found = null;
        for (var k = 0; k < list.length; k++) {
          if (list[k].id === uid) found = list[k];
        }
        if (found) {
          self._upsellAdded[uid] = true;
          st.cart.push({
            id: Date.now() + Math.random(),
            upsellId: found.id,
            productId: found.productId || null,
            sizeKey: found.sizeKey || null,
            name: found.name,
            sizeLabel: 'Допродажа',
            qty: 1,
            unitPrice: found.price,
            selectedMods: {},
            selectedModsOrder: [],
            removedIngs: {},
            mods: [],
            removed: []
          });
          if (window.Kiosk.animateFlyToCart) window.Kiosk.animateFlyToCart(this, { icon: found.icon || '🍟' });
          if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
          self.render();
        }
      });
    }

    var skipBtn = root.querySelector('#upsell-skip-btn');
    var payBtn = root.querySelector('#upsell-pay-btn');
    function goToPay() {
      self._upsellOpen = false;
      var totals = self.calcTotals();
      st.lastOrderTotal = totals.finalTotal;
      if (window.Kiosk.queue) {
        window.Kiosk.queue.openPayment(totals.finalTotal);
      }
      window.Kiosk.router.go('queue');
    }
    if (skipBtn) skipBtn.addEventListener('click', goToPay);
    if (payBtn) payBtn.addEventListener('click', goToPay);
  }
};
