window.Kiosk = window.Kiosk || {};

window.Kiosk.idle = {
  _idx: 0,
  _progress: 0,
  _timer: null,
  _frostEnabled: true,
  _frostTimer: null,
  _dragStartX: null,

  getSlides: function() {
    if (window.KioskData && window.KioskData.IDLE_SLIDES && window.KioskData.IDLE_SLIDES.length) {
      return window.KioskData.IDLE_SLIDES.map(function(s) {
        var backgrounds = {
          s0: 'radial-gradient(circle at 75% 25%, #3B1C19 0%, #141416 68%)',
          s1: 'radial-gradient(circle at 25% 30%, #3A2512 0%, #141416 68%)',
          s2: 'radial-gradient(circle at 70% 35%, #122E21 0%, #141416 68%)'
        };
        return Object.assign({}, s, {
          bg: s.bg || backgrounds[s.cls] || backgrounds.s0,
          tag: s.tag || s.kicker || 'ХИТ МЕНЮ',
          sub: s.sub || s.desc || '',
          svgType: s.svgType || s.type || 'shaurma',
          targetItemId: s.targetItemId || s.itemId
        });
      });
    }
    return [
      {
        bg: 'radial-gradient(circle at 75% 25%, #3B1C19 0%, #141416 68%)',
        tag: 'НОВИНКА СЕЗОНА',
        title: 'Грибная Шаурма XXL',
        sub: 'Жареные шампиньоны, нежный сливочно-грибной соус и курица гриль в хрустящем лаваше',
        price: '399 ₽',
        oldPrice: '459 ₽',
        svgType: 'shaurma',
        targetScreen: 'card',
        targetItemId: 'shaurma-mushroom'
      },
      {
        bg: 'radial-gradient(circle at 25% 30%, #3A2512 0%, #141416 68%)',
        tag: 'СВИНИНА В ИГРЕ',
        title: 'Сочная свинина на гриле',
        sub: 'Свиная шея на углях, дымный соус BBQ, маринованный лук и свежие томаты',
        price: '369 ₽',
        oldPrice: '',
        svgType: 'shaurma',
        targetScreen: 'card',
        targetItemId: 'shaurma-pork'
      },
      {
        bg: 'radial-gradient(circle at 70% 35%, #122E21 0%, #141416 68%)',
        tag: 'ВЫГОДА ДО −25%',
        title: 'Собери Комбо «Это База»',
        sub: 'Шаурма или Smash-бургер + хрустящий картофель фри + любимый напиток 0.4 л',
        price: '499 ₽',
        oldPrice: '660 ₽',
        svgType: 'combo',
        targetScreen: 'combo'
      }
    ];
  },

  init: function() {
    var root = document.getElementById('screen-idle');
    if (!root) return;

    window.Kiosk.state = window.Kiosk.state || {};
    window.Kiosk.state.orderType = window.Kiosk.state.orderType || 'dine-in';

    this.buildDOM(root);
    this.drawFrostCrystals();
    this.bindEvents(root);
    this.goToSlide(0);
    this.startAutoPlay();
  },

  buildDOM: function(root) {
    var slides = this.getSlides();
    var svgFn = (window.KioskData && window.KioskData.getFallbackSVG)
      ? window.KioskData.getFallbackSVG
      : function() { return ''; };

    var slidesHtml = slides.map(function(s, i) {
      return (
        '<div class="idle-slide' + (i === 0 ? ' active' : '') + '" data-slide="' + i + '" style="background:' + s.bg + '">' +
          '<div class="idle-top-bar">' +
            '<div class="idle-brand-pill">это <span>база</span> <small>ул. Ленина, 72</small></div>' +
          '</div>' +
          '<div class="idle-hero-content">' +
            '<div class="idle-hero-tag">' + s.tag + '</div>' +
            '<h1 class="idle-hero-title">' + s.title + '</h1>' +
            '<p class="idle-hero-sub">' + s.sub + '</p>' +
            '<div class="idle-price-row">' +
              '<div class="idle-hero-price">' +
                '<strong>' + s.price + '</strong>' +
                (s.oldPrice ? '<s>' + s.oldPrice + '</s>' : '') +
              '</div>' +
              '<button class="idle-open-dish-btn" data-open-idx="' + i + '">Подробнее →</button>' +
            '</div>' +
          '</div>' +
          '<div class="idle-art-wrap">' + svgFn(s.svgType || 'shaurma', '') + '</div>' +
        '</div>'
      );
    }).join('');

    var dotsHtml = slides.map(function(_, i) {
      return '<button class="idle-dot' + (i === 0 ? ' active' : '') + '" data-dot="' + i + '"><span class="idle-dot-fill" id="idle-fill-' + i + '"></span></button>';
    }).join('');

    root.innerHTML =
      '<div class="idle-slides" id="idle-slides">' + slidesHtml + '</div>' +
      '<div class="idle-arrows">' +
        '<button class="idle-arrow" id="idle-prev" aria-label="Предыдущий баннер">‹</button>' +
        '<button class="idle-arrow" id="idle-next" aria-label="Следующий баннер">›</button>' +
      '</div>' +
      '<div class="idle-swipe-hint">← Листайте акции свайпом или стрелками →</div>' +
      '<div class="idle-dots" id="idle-dots">' + dotsHtml + '</div>' +
      '<div class="idle-cta-wrap">' +
        '<div class="idle-order-type">' +
          '<button class="idle-type-btn active" data-order-type="dine-in">🍽 В зале</button>' +
          '<button class="idle-type-btn" data-order-type="takeaway">🛍 С собой</button>' +
        '</div>' +
        '<button class="idle-3d-btn" id="idle-start-btn">' +
          '<span>Сделать заказ</span><span>→</span>' +
        '</button>' +
      '</div>' +
      '<button class="frost-toggle-btn" id="frost-toggle-btn">❄️ Иней: ВКЛ</button>' +
      '<div class="frost-layer" id="frost-layer">' +
        '<div class="frost-vignette"></div>' +
        '<canvas id="frost-canvas" width="1080" height="1920"></canvas>' +
      '</div>';
  },

  // Рисуем тонкую «паутинку» ледяных кристаллов по периметру 1080x1920
  drawFrostCrystals: function() {
    var canvas = document.getElementById('frost-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var W = 1080, H = 1920;
    ctx.clearRect(0, 0, W, H);

    function drawBranch(x, y, len, angle, depth, alpha) {
      if (depth <= 0 || len < 7) return;
      var x2 = x + Math.cos(angle) * len;
      var y2 = y + Math.sin(angle) * len;

      ctx.strokeStyle = 'rgba(224, 242, 254, ' + alpha + ')';
      ctx.lineWidth = Math.max(0.8, depth * 0.65);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      drawBranch(x2, y2, len * 0.68, angle - 0.52, depth - 1, alpha * 0.78);
      drawBranch(x2, y2, len * 0.68, angle + 0.52, depth - 1, alpha * 0.78);
      if (depth >= 3) {
        drawBranch(x2, y2, len * 0.52, angle + (Math.random() - 0.5) * 0.25, depth - 2, alpha * 0.65);
      }
    }

    // Верхняя и нижняя кромки
    for (var x = 20; x < W; x += 68) {
      drawBranch(x, 0, 34 + (x % 30), Math.PI / 2 + ((x % 5) - 2) * 0.14, 4, 0.52);
      drawBranch(x, H, 30 + (x % 26), -Math.PI / 2 + ((x % 5) - 2) * 0.14, 4, 0.45);
    }
    // Левая и правая кромки
    for (var y = 40; y < H; y += 84) {
      drawBranch(0, y, 32 + (y % 28), ((y % 5) - 2) * 0.15, 4, 0.48);
      drawBranch(W, y, 32 + (y % 28), Math.PI + ((y % 5) - 2) * 0.15, 4, 0.48);
    }
    // Углы — чуть более выраженный морозный узор
    drawBranch(0, 0, 78, Math.PI / 4, 5, 0.68);
    drawBranch(W, 0, 78, (3 * Math.PI) / 4, 5, 0.68);
    drawBranch(0, H, 72, -Math.PI / 4, 5, 0.62);
    drawBranch(W, H, 72, -(3 * Math.PI) / 4, 5, 0.62);
  },

  meltFrostTemporarily: function() {
    if (!this._frostEnabled) return;
    var layer = document.getElementById('frost-layer');
    if (!layer) return;

    layer.classList.add('melted');
    clearTimeout(this._frostTimer);
    this._frostTimer = setTimeout(function() {
      if (window.Kiosk.idle._frostEnabled) {
        layer.classList.remove('melted');
      }
    }, 4000);
  },

  goToSlide: function(index) {
    var slides = this.getSlides();
    this._idx = (index + slides.length) % slides.length;
    this._progress = 0;

    var slideEls = document.querySelectorAll('#idle-slides .idle-slide');
    var dotEls = document.querySelectorAll('#idle-dots .idle-dot');

    for (var i = 0; i < slideEls.length; i++) {
      slideEls[i].classList.toggle('active', i === this._idx);
    }
    for (var j = 0; j < dotEls.length; j++) {
      dotEls[j].classList.toggle('active', j === this._idx);
      var fill = document.getElementById('idle-fill-' + j);
      if (fill) fill.style.width = '0%';
    }
  },

  startAutoPlay: function() {
    var self = this;
    clearInterval(this._timer);
    this._timer = setInterval(function() {
      if (window.Kiosk.state.screen !== 'idle') return;
      self._progress += 3.33; // ~6 секунд на слайд
      var fill = document.getElementById('idle-fill-' + self._idx);
      if (fill) fill.style.width = Math.min(100, self._progress) + '%';
      if (self._progress >= 100) {
        self.goToSlide(self._idx + 1);
      }
    }, 200);
  },

  bindEvents: function(root) {
    var self = this;
    var slides = this.getSlides();

    // Любое касание/движение на заставке растапливает иней на 4 секунды
    ['pointerdown', 'touchstart'].forEach(function(evName) {
      root.addEventListener(evName, function() {
        self.meltFrostTemporarily();
      }, { passive: true });
    });

    // Стрелки
    document.getElementById('idle-prev').addEventListener('click', function() {
      self.goToSlide(self._idx - 1);
    });
    document.getElementById('idle-next').addEventListener('click', function() {
      self.goToSlide(self._idx + 1);
    });

    // Точки
    var dotEls = document.querySelectorAll('#idle-dots .idle-dot');
    for (var i = 0; i < dotEls.length; i++) {
      dotEls[i].addEventListener('click', function() {
        self.goToSlide(parseInt(this.getAttribute('data-dot'), 10));
      });
    }

    // Свайп мышкой и пальцем влево/вправо
    var slidesWrap = document.getElementById('idle-slides');
    slidesWrap.addEventListener('pointerdown', function(e) {
      self._dragStartX = e.clientX;
    });
    slidesWrap.addEventListener('pointerup', function(e) {
      if (self._dragStartX === null) return;
      var diff = e.clientX - self._dragStartX;
      self._dragStartX = null;
      if (Math.abs(diff) > 55) {
        self.goToSlide(diff < 0 ? self._idx + 1 : self._idx - 1);
      }
    });

    // Кнопка «Подробнее →» на конкретном баннере
    var openBtns = root.querySelectorAll('.idle-open-dish-btn');
    for (var b = 0; b < openBtns.length; b++) {
      openBtns[b].addEventListener('click', function(e) {
        e.stopPropagation();
        var sc = slides[parseInt(this.getAttribute('data-open-idx'), 10)];
        if (sc && sc.targetScreen === 'combo') {
          window.Kiosk.router.go('combo');
        } else if (sc && sc.targetItemId) {
          window.Kiosk.router.go('card', { itemId: sc.targetItemId });
        } else {
          window.Kiosk.router.go('catalog');
        }
      });
    }

    // Выбор «В зале / С собой»
    var typeBtns = root.querySelectorAll('.idle-type-btn');
    for (var t = 0; t < typeBtns.length; t++) {
      typeBtns[t].addEventListener('click', function() {
        var val = this.getAttribute('data-order-type');
        window.Kiosk.state.orderType = val;
        for (var k = 0; k < typeBtns.length; k++) {
          typeBtns[k].classList.toggle('active', typeBtns[k].getAttribute('data-order-type') === val);
        }
      });
    }

    // Плавающая 3D-кнопка «Сделать заказ →»
    document.getElementById('idle-start-btn').addEventListener('click', function() {
      window.Kiosk.router.go('catalog');
    });

    // Переключатель эффекта инея
    var frostBtn = document.getElementById('frost-toggle-btn');
    frostBtn.addEventListener('click', function(e) {
      e.stopPropagation();
      self._frostEnabled = !self._frostEnabled;
      var layer = document.getElementById('frost-layer');
      frostBtn.textContent = self._frostEnabled ? '❄️ Иней: ВКЛ' : '❄️ Иней: ВЫКЛ';
      frostBtn.classList.toggle('off', !self._frostEnabled);
      if (layer) layer.classList.toggle('melted', !self._frostEnabled);
    });
  }
};