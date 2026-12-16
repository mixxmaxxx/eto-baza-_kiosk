window.Kiosk = window.Kiosk || {};

window.Kiosk.cart = {
  _upsellOpen: false,
  _upsellAdded: {},
  _inlineUpsellExpanded: false,
  _inlineUpsellCat: 'Все',
  _modalUpsellExpanded: false,

  init: function() {
    window.Kiosk.state = window.Kiosk.state || {};
    var st = window.Kiosk.state;
    if (!st.loyalty) {
      st.loyalty = { connected: false, phone: '', name: 'Гость', balance: 240, useBonuses: false };
    }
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
    for (var i = 0; i < cart.length; i++) {
      subtotal += cart[i].unitPrice * cart[i].qty;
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
    var loyalty = st.loyalty || { connected: false, balance: 0, useBonuses: false };
    if (loyalty.connected && loyalty.useBonuses && afterPromo > 0) {
      bonusDiscount = Math.min(loyalty.balance, Math.floor(afterPromo * 0.5));
    }

    var finalTotal = Math.max(0, afterPromo - bonusDiscount);
    var cashback = loyalty.connected ? Math.round(finalTotal * 0.05) : 0;

    return {
      subtotal: subtotal,
      promoDiscount: promoDiscount,
      promoLabel: promoLabel,
      bonusDiscount: bonusDiscount,
      finalTotal: finalTotal,
      cashback: cashback
    };
  },

  render: function() {
    var root = document.getElementById('screen-cart');
    if (!root) return;

    root.classList.add('cart-screen');
    var st = window.Kiosk.state;
    var cart = st.cart || [];
    var loyalty = st.loyalty || { connected: false, phone: '', name: 'Гость', balance: 240, useBonuses: false };
    var totals = this.calcTotals();
    var orderTypeLabel = st.orderType === 'takeaway' ? '🛍 С собой' : '🍽 В зале';

    var itemsHtml = '';
    if (!cart.length) {
      itemsHtml =
        '<div style="background:#fff; border-radius:30px; padding:70px 32px; text-align:center;">' +
          '<div style="font-size:68px; margin-bottom:14px;">🛒</div>' +
          '<div style="font-size:30px; font-weight:900; margin-bottom:10px;">Корзина пока пуста</div>' +
          '<div style="font-size:20px; color:var(--muted); margin-bottom:26px;">Выберите шаурму, бургер или соберите выгодное комбо</div>' +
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

    // Блок Айко (iikoCard)
    var loyaltyHtml = '';
    if (!loyalty.connected) {
      loyaltyHtml =
        '<div class="cart-card-box">' +
          '<div class="cart-box-title">' +
            '<span>🎁 Бонусы Айко (iikoCard)</span>' +
            '<span style="font-size:16px; color:var(--muted); font-weight:700;">Кэшбэк 5% и оплата до 50%</span>' +
          '</div>' +
          '<div class="inline-form">' +
            '<input type="tel" class="kiosk-input" id="iiko-phone-input" placeholder="+7 (999) 123-45-67" value="' + (loyalty.phone || '') + '" />' +
            '<button class="kiosk-btn-dark" id="iiko-connect-btn">Войти</button>' +
          '</div>' +
          '<div style="margin-top:10px; font-size:16px; color:var(--muted);">' +
            'Для теста нажмите «Войти» с любым номером — подключится карта с балансом 240 бонусов.' +
          '</div>' +
        '</div>';
    } else {
      loyaltyHtml =
        '<div class="cart-card-box">' +
          '<div class="cart-box-title">' +
            '<span>✅ Айко (iikoCard) подключена</span>' +
            '<button id="iiko-logout-btn" style="background:none; border:none; color:var(--muted); font-size:17px; font-weight:700; cursor:pointer;">Выйти</button>' +
          '</div>' +
          '<div class="loyalty-active">' +
            '<div>' +
              '<div style="font-size:19px; font-weight:800;">' + loyalty.phone + '</div>' +
              '<div class="loyalty-pts">Доступно: ' + loyalty.balance + ' бонусов</div>' +
              '<div style="font-size:16px; color:#166534; margin-top:4px;">Начислим за этот заказ: +' + totals.cashback + ' б.</div>' +
            '</div>' +
            '<button class="kiosk-btn-dark" id="iiko-toggle-spend" style="background:' + (loyalty.useBonuses ? '#16A34A' : 'var(--ink)') + ';">' +
              (loyalty.useBonuses ? ('✓ Списываем −' + totals.bonusDiscount + ' ₽') : 'Списать бонусы') +
            '</button>' +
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
        (cart.length ? (inCartUpsellHtml + loyaltyHtml + promoHtml) : '') +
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
        // Если у позиции не сохранён productId (например, старый чек), пробуем найти товар по названию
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
        if (window.Kiosk.animateFlyToCart) window.Kiosk.animateFlyToCart(this, { icon: found.icon || '🍟' });
        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        self.render();
      });
    }
    var incBtns = root.querySelectorAll('[data-cinc]');
    for (var j = 0; j < incBtns.length; j++) {
      incBtns[j].addEventListener('click', function() {
        var idx = parseInt(this.getAttribute('data-cinc'), 10);
        if (cart[idx].qty < 20) cart[idx].qty++;
        if (window.Kiosk.animateFlyToCart) window.Kiosk.animateFlyToCart(this, { icon: found.icon || '🍟' });
        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        self.render();
      });
    }
    var delBtns = root.querySelectorAll('[data-cdel]');
    for (var d = 0; d < delBtns.length; d++) {
      delBtns[d].addEventListener('click', function() {
        var idx = parseInt(this.getAttribute('data-cdel'), 10);
        cart.splice(idx, 1);
        if (window.Kiosk.animateFlyToCart) window.Kiosk.animateFlyToCart(this, { icon: found.icon || '🍟' });
        if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
        self.render();
      });
    }

    // Айко (iikoCard)
    var iikoConnect = root.querySelector('#iiko-connect-btn');
    if (iikoConnect) {
      iikoConnect.addEventListener('click', function() {
        var inp = root.querySelector('#iiko-phone-input');
        var val = (inp && inp.value.trim()) || '+7 (912) 000-72-72';
        st.loyalty = { connected: true, phone: val, name: 'Гость', balance: 240, useBonuses: false };
        if (window.Kiosk.showToast) window.Kiosk.showToast('Айко: найдено 240 бонусов');
        self.render();
      });
    }
    var iikoLogout = root.querySelector('#iiko-logout-btn');
    if (iikoLogout) {
      iikoLogout.addEventListener('click', function() {
        st.loyalty = { connected: false, phone: '', name: 'Гость', balance: 240, useBonuses: false };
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
