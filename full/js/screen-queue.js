window.Kiosk = window.Kiosk || {};

window.Kiosk.queue = {
  _mode: 'pay',        // 'pay' | 'processing' | 'tracker'
  _queueNumber: 'A47',
  _statusIdx: 0,       // 0: Принят, 1: Готовится, 2: Готов к выдаче
  _payMethod: 'Карта / NFC',
  _amount: 0,
  _simTimer: null,

  init: function() {
    // Проверяем параметр ?queue=A47 в URL (мобильный трекер очереди)
    var params = new URLSearchParams(window.location.search);
    var qParam = params.get('queue');
    if (qParam) {
      this._queueNumber = qParam.toUpperCase();
      this._mode = 'tracker';
      this._statusIdx = 1;
    }
    this.render();
  },

  openPayment: function(amount) {
    clearInterval(this._simTimer);
    this._amount = typeof amount === 'number' ? amount : this.calcFallbackAmount();
    this._mode = 'pay';
    this._statusIdx = 0;
    this.render();
  },

  openTracker: function(queueNum) {
    clearInterval(this._simTimer);
    this._queueNumber = queueNum || this.generateQueueNumber();
    this._mode = 'tracker';
    this._statusIdx = 0;
    this.render();
    this.startStatusSimulation();
  },

  calcFallbackAmount: function() {
    var st = window.Kiosk.state || {};
    if (typeof st.lastOrderTotal === 'number' && st.lastOrderTotal > 0) return st.lastOrderTotal;
    if (window.Kiosk.cart && window.Kiosk.cart.calcTotals) {
      var t = window.Kiosk.cart.calcTotals();
      if (t.finalTotal > 0) return t.finalTotal;
    }
    return 499;
  },

  generateQueueNumber: function() {
    var num = 40 + Math.floor(Math.random() * 55);
    return 'A' + num;
  },

  buildQRSVG: function(label) {
    // Чёткий стилизованный QR-код (детерминированная матрица 11x11)
    var cells = '';
    var size = 11;
    var seed = 0;
    for (var s = 0; s < label.length; s++) seed += label.charCodeAt(s) * (s + 3);

    function isFinder(r, c) {
      return (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
    }

    for (var r = 0; r < size; r++) {
      for (var c = 0; c < size; c++) {
        var on = false;
        if (isFinder(r, c)) {
          on = (r === 0 || r === 2 || c === 0 || c === 2 || r === size - 1 || r === size - 3 || c === size - 1 || c === size - 3 || (r === 1 && c === 1) || (r === 1 && c === size - 2) || (r === size - 2 && c === 1));
        } else {
          on = ((r * 17 + c * 31 + seed) % 5) < 2;
        }
        if (on) {
          cells += '<rect x="' + (c * 20) + '" y="' + (r * 20) + '" width="18" height="18" rx="3" fill="#18181B"/>';
        }
      }
    }
    return '<svg viewBox="0 0 220 220" width="240" height="240" xmlns="http://www.w3.org/2000/svg">' + cells + '</svg>';
  },

  startStatusSimulation: function() {
    var self = this;
    clearInterval(this._simTimer);
    this._simTimer = setInterval(function() {
      if (self._mode !== 'tracker') {
        clearInterval(self._simTimer);
        return;
      }
      if (self._statusIdx < 2) {
        self._statusIdx++;
        self.render();
      } else {
        clearInterval(self._simTimer);
      }
    }, 3500);
  },

  render: function() {
    var root = document.getElementById('screen-queue');
    if (!root) return;

    root.classList.add('queue-screen');
    var st = window.Kiosk.state || {};
    var orderTypeLabel = st.orderType === 'takeaway' ? '🛍 С собой' : '🍽 В зале';

    if (this._mode === 'pay') {
      var amt = this._amount || this.calcFallbackAmount();
      root.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center;">' +
          '<div style="font-size:32px; font-weight:900;">это <span style="color:var(--coral);">база</span></div>' +
          '<button class="card-back-btn" id="q-back-cart" style="background:rgba(255,255,255,0.12); color:#fff; border-color:rgba(255,255,255,0.2);">← Вернуться в корзину</button>' +
        '</div>' +

        '<div class="pay-card">' +
          '<div style="display:inline-block; background:rgba(235,122,103,0.2); color:#FCA5A5; padding:10px 24px; border-radius:99px; font-size:21px; font-weight:800; margin-bottom:20px;">' + orderTypeLabel + '</div>' +
          '<div style="font-size:26px; color:#9CA3AF; font-weight:700;">К оплате</div>' +
          '<div style="font-size:84px; font-weight:900; margin:8px 0 26px;">' + amt + ' ₽</div>' +
          '<div style="font-size:24px; color:#D1D5DB; margin-bottom:16px;">Выберите способ оплаты</div>' +
          '<div class="pay-methods">' +
            '<button class="pay-method-btn" data-pay="Карта / NFC"><span style="font-size:54px;">💳</span><span>Картой / NFC</span></button>' +
            '<button class="pay-method-btn" data-pay="СБП по QR"><span style="font-size:54px;">📱</span><span>СБП по QR</span></button>' +
          '</div>' +
          '<button class="pay-method-btn" data-pay="Наличные на кассе" style="width:100%; flex-direction:row; justify-content:center; padding:24px; font-size:24px;">' +
            '<span>💵</span><span>Оплатить на кассе</span>' +
          '</button>' +
        '</div>' +

        '<div style="text-align:center; font-size:20px; color:#9CA3AF;">После оплаты заказ сразу уйдёт на кухню iikoKDS и появится номер очереди</div>';
    } else if (this._mode === 'processing') {
      root.innerHTML =
        '<div></div>' +
        '<div class="pay-card">' +
          '<div style="font-size:72px; margin-bottom:18px;">⏳</div>' +
          '<div style="font-size:38px; font-weight:900; margin-bottom:12px;">Оплата: ' + this._payMethod + '</div>' +
          '<div style="font-size:24px; color:#9CA3AF;">Приложите карту к терминалу... Отправляем заказ в Айко</div>' +
        '</div>' +
        '<div></div>';
    } else {
      var steps = [
        { icon: '🧾', title: 'Принят' },
        { icon: '🔥', title: 'Готовится' },
        { icon: '✅', title: 'Готов к выдаче' }
      ];
      var self = this;
      var stepsHtml = steps.map(function(s, i) {
        var cls = i < self._statusIdx ? 'done' : (i === self._statusIdx ? 'active' : '');
        return (
          '<div class="status-step ' + cls + '" data-sim-step="' + i + '" style="cursor:pointer;">' +
            '<div style="font-size:40px;">' + s.icon + '</div>' +
            '<strong>' + s.title + '</strong>' +
          '</div>'
        );
      }).join('');

      var trackerUrl = '?queue=' + encodeURIComponent(this._queueNumber);

      root.innerHTML =
        '<div style="display:flex; justify-content:space-between; align-items:center;">' +
          '<div style="font-size:32px; font-weight:900;">это <span style="color:var(--coral);">база</span> · Очередь</div>' +
          '<div style="font-size:20px; color:#9CA3AF; font-weight:700;">' + orderTypeLabel + ' · ' + this._payMethod + '</div>' +
        '</div>' +

        '<div class="pay-card">' +
          '<div style="font-size:24px; color:#9CA3AF; font-weight:700; text-transform:uppercase; letter-spacing:1.2px;">Ваш номер очереди</div>' +
          '<div class="order-num-big">' + this._queueNumber + '</div>' +
          '<div style="font-size:21px; color:#D1D5DB;">На табло выдачи отображается именно номер очереди</div>' +

          '<div class="status-steps">' + stepsHtml + '</div>' +

          '<div class="qr-box">' + this.buildQRSVG(this._queueNumber) + '</div>' +
          '<div style="font-size:22px; font-weight:800; margin-bottom:6px;">Отсканируйте QR-код смартфоном</div>' +
          '<div style="font-size:18px; color:#9CA3AF;">Откроется мобильный трекер статуса: <code style="color:#93C5FD;">' + trackerUrl + '</code></div>' +
        '</div>' +

        '<div style="display:flex; gap:18px;">' +
          '<button class="add-to-cart-btn" id="q-new-order-btn" style="justify-content:center;">Новый заказ</button>' +
        '</div>';
    }

    this.bindEvents(root);
  },

  bindEvents: function(root) {
    var self = this;

    var backBtn = root.querySelector('#q-back-cart');
    if (backBtn) {
      backBtn.addEventListener('click', function() {
        window.Kiosk.router.go('cart');
      });
    }

    var payBtns = root.querySelectorAll('[data-pay]');
    for (var i = 0; i < payBtns.length; i++) {
      payBtns[i].addEventListener('click', function() {
        self._payMethod = this.getAttribute('data-pay');
        self._mode = 'processing';
        self.render();

        setTimeout(function() {
          // Фиксируем покупку в истории лояльности и очищаем корзину после успешной оплаты
          if (window.Kiosk.state) {
            var stDone = window.Kiosk.state;
            var loyDone = stDone.loyalty;
            var paidCart = (stDone.cart || []).slice();
            var qNum = self.generateQueueNumber();
            if (loyDone && loyDone.connected && paidCart.length) {
              var totObj = (window.Kiosk.cart && window.Kiosk.cart.calcTotals)
                ? window.Kiosk.cart.calcTotals()
                : { finalTotal: stDone.lastOrderTotal || 0, bonusDiscount: 0, cashback: 0 };
              loyDone.balance = Math.max(0, (loyDone.balance || 0) - (totObj.bonusDiscount || 0) + (totObj.cashback || 0));
              loyDone.totalSpent = (loyDone.totalSpent || 0) + (totObj.finalTotal || 0);
              loyDone.useBonuses = false;
              var namesList = paidCart.map(function(it) { return it.name + (it.qty > 1 ? (' ×' + it.qty) : ''); });
              var reorderRefs = paidCart.filter(function(it) { return !!it.productId; }).map(function(it) {
                return { productId: it.productId, sizeKey: it.sizeKey || null, qty: it.qty || 1 };
              });
              loyDone.history = loyDone.history || [];
              loyDone.history.unshift({
                id: 'chk-' + Date.now(),
                date: 'Сегодня',
                checkNum: '#' + qNum,
                itemsSummary: namesList.join(', '),
                reorderItems: reorderRefs,
                total: totObj.finalTotal || 0,
                earned: totObj.cashback || 0,
                spent: totObj.bonusDiscount || 0
              });
            } else if (loyDone) {
              loyDone.useBonuses = false;
            }
            stDone.cart = [];
            stDone.promoCode = '';
          }
          if (window.Kiosk.catalog) window.Kiosk.catalog.updateCartBar();
          self.openTracker(typeof qNum !== 'undefined' ? qNum : self.generateQueueNumber());
        }, 1200);
      });
    }

    // Ручное переключение шага статуса для демонстрации разработчикам
    var stepEls = root.querySelectorAll('[data-sim-step]');
    for (var s = 0; s < stepEls.length; s++) {
      stepEls[s].addEventListener('click', function() {
        clearInterval(self._simTimer);
        self._statusIdx = parseInt(this.getAttribute('data-sim-step'), 10);
        self.render();
      });
    }

    var newBtn = root.querySelector('#q-new-order-btn');
    if (newBtn) {
      newBtn.addEventListener('click', function() {
        clearInterval(self._simTimer);
        self._mode = 'pay';
        window.Kiosk.router.go('idle');
      });
    }
  }
};
