window.Kiosk = window.Kiosk || {};

window.Kiosk.idle = {
  _idx: 0,
  _progress: 0,
  _timer: null,
  _seasonTheme: 'newyear', // 'newyear' | 'frost' | 'autumn' | 'off'
  _meltTimer: null,
  _dragStartX: null,
  _customSlides: [],

  getSlides: function() {
    var baseSlides = (window.KioskData && window.KioskData.IDLE_SLIDES && window.KioskData.IDLE_SLIDES.length)
      ? window.KioskData.IDLE_SLIDES
      : [
          {
            type: 'video',
            video: 'assets/video/idle-promo-1.mp4',
            poster: 'assets/img/shaurma-mushroom-bg.jpg',
            durationMs: 10000,
            ctaText: 'Перейти в каталог'
          },
          {
            type: 'product',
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
            type: 'product',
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
    return this._customSlides.concat(baseSlides);
  },

  addCustomVideoSlide: function(videoUrl, fileName) {
    this._customSlides.unshift({
      type: 'video',
      video: videoUrl,
      durationMs: 10000,
      ctaText: 'Перейти в каталог',
      customName: fileName || 'Видео'
    });
    var root = document.getElementById('screen-idle');
    if (root) {
      this.buildDOM(root);
      this.drawFrostCrystals();
      this.applySeasonTheme(this._seasonTheme);
      this.bindEvents(root);
      this.goToSlide(0);
      this.startAutoPlay();
    }
  },

  addCustomImageSlide: function(imgUrl, titleText) {
    this._customSlides.unshift({
      type: 'product',
      bg: 'radial-gradient(circle at 50% 30%, #2A1F2D 0%, #141416 72%)',
      tag: 'АКЦИЯ ДНЯ',
      title: titleText || 'Спецпредложение «Это База»',
      sub: 'Свежие блюда с гриля, фирменные соусы и выгодные наборы — выберите в меню',
      price: '399 ₽',
      img: imgUrl,
      targetScreen: 'catalog'
    });
    var root = document.getElementById('screen-idle');
    if (root) {
      this.buildDOM(root);
      this.drawFrostCrystals();
      this.applySeasonTheme(this._seasonTheme);
      this.bindEvents(root);
      this.goToSlide(0);
      this.startAutoPlay();
    }
  },

  init: function() {
    var root = document.getElementById('screen-idle');
    if (!root) return;

    window.Kiosk.state = window.Kiosk.state || {};
    window.Kiosk.state.orderType = window.Kiosk.state.orderType || 'dine-in';

    this.buildDOM(root);
    this.drawFrostCrystals();
    this.applySeasonTheme(this._seasonTheme);
    this.bindEvents(root);
    this.goToSlide(0);
    this.startAutoPlay();
  },

  buildNewYearSVG: function() {
    var lights = [];
    var colors = ['#FDE047', '#EB7A67', '#38BDF8', '#4ADE80', '#FB923C', '#F472B6'];
    var classes = ['ny-light-1', 'ny-light-2', 'ny-light-3', 'ny-light-4'];

    for (var x = 55; x <= 1025; x += 64) {
      var ci = Math.floor(x / 64);
      var waveTop = 18 + Math.sin(x * 0.015) * 10;
      var waveBot = 1902 - Math.sin(x * 0.015) * 10;
      lights.push('<circle class="' + classes[ci % 4] + '" cx="' + x + '" cy="' + waveTop.toFixed(1) + '" r="6" fill="' + colors[ci % colors.length] + '" filter="url(#nyGlow)"/>');
      lights.push('<circle class="' + classes[(ci + 2) % 4] + '" cx="' + x + '" cy="' + waveBot.toFixed(1) + '" r="6" fill="' + colors[(ci + 3) % colors.length] + '" filter="url(#nyGlow)"/>');
    }

    for (var y = 110; y <= 1810; y += 85) {
      var yi = Math.floor(y / 85);
      var waveL = 18 + Math.sin(y * 0.012) * 8;
      var waveR = 1062 - Math.sin(y * 0.012) * 8;
      lights.push('<circle class="' + classes[(yi + 1) % 4] + '" cx="' + waveL.toFixed(1) + '" cy="' + y + '" r="5.5" fill="' + colors[(yi + 1) % colors.length] + '" filter="url(#nyGlow)"/>');
      lights.push('<circle class="' + classes[(yi + 3) % 4] + '" cx="' + waveR.toFixed(1) + '" cy="' + y + '" r="5.5" fill="' + colors[(yi + 4) % colors.length] + '" filter="url(#nyGlow)"/>');
    }

    var sideOrnaments =
      '<g class="ny-orn-glow"><circle cx="24" cy="360" r="14" fill="#EB7A67"/><circle cx="20" cy="356" r="4" fill="rgba(255,255,255,0.45)"/></g>' +
      '<g class="ny-orn-glow-b"><polygon points="24,690 28,701 40,702 31,710 34,722 24,715 14,722 17,710 8,702 20,701" fill="#FDE047"/></g>' +
      '<g class="ny-orn-glow"><circle cx="24" cy="1080" r="13" fill="#38BDF8"/><circle cx="20" cy="1076" r="3.5" fill="rgba(255,255,255,0.45)"/></g>' +
      '<g class="ny-orn-glow-b"><circle cx="24" cy="1460" r="14" fill="#F59E0B"/><circle cx="20" cy="1456" r="4" fill="rgba(255,255,255,0.45)"/></g>' +
      '<g class="ny-orn-glow-b"><circle cx="1056" cy="410" r="14" fill="#16A34A"/><circle cx="1052" cy="406" r="4" fill="rgba(255,255,255,0.45)"/></g>' +
      '<g class="ny-orn-glow"><polygon points="1056,770 1060,781 1072,782 1063,790 1066,802 1056,795 1046,802 1049,790 1040,782 1052,781" fill="#FDE047"/></g>' +
      '<g class="ny-orn-glow-b"><circle cx="1056" cy="1160" r="13" fill="#EB7A67"/><circle cx="1052" cy="1156" r="3.5" fill="rgba(255,255,255,0.45)"/></g>' +
      '<g class="ny-orn-glow"><circle cx="1056" cy="1510" r="14" fill="#38BDF8"/><circle cx="1052" cy="1506" r="4" fill="rgba(255,255,255,0.45)"/></g>' +
      '<g opacity="0.82">' +
        '<path d="M-8 1920 Q45 1885 110 1898 Q62 1865 10 1848 Z" fill="#14532D"/>' +
        '<path d="M1088 1920 Q1035 1885 970 1898 Q1018 1865 1070 1848 Z" fill="#14532D"/>' +
      '</g>' +
      '<g class="ny-orn-glow"><circle cx="42" cy="1878" r="18" fill="#EB7A67"/><circle cx="37" cy="1872" r="5" fill="rgba(255,255,255,0.4)"/></g>' +
      '<g class="ny-orn-glow-b"><circle cx="82" cy="1896" r="13" fill="#FDE047"/></g>' +
      '<g class="ny-orn-glow-b"><circle cx="1038" cy="1878" r="18" fill="#16A34A"/><circle cx="1033" cy="1872" r="5" fill="rgba(255,255,255,0.4)"/></g>' +
      '<g class="ny-orn-glow"><circle cx="998" cy="1896" r="13" fill="#F59E0B"/></g>';

    return (
      '<svg class="ny-decor-svg" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
          '<filter id="nyGlow" x="-60%" y="-60%" width="220%" height="220%">' +
            '<feGaussianBlur stdDeviation="4" result="blur"/>' +
            '<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>' +
          '</filter>' +
        '</defs>' +
        '<rect x="18" y="18" width="1044" height="1884" rx="34" fill="none" stroke="rgba(253,224,71,0.22)" stroke-width="2"/>' +
        '<g opacity="0.78">' +
          '<path d="M-10 0 Q55 32 125 22 Q70 55 15 72 Z" fill="#14532D"/>' +
          '<path d="M-10 18 Q42 54 96 64 Q44 86 0 112 Z" fill="#166534"/>' +
          '<path d="M1090 0 Q1025 32 955 22 Q1010 55 1065 72 Z" fill="#14532D"/>' +
          '<path d="M1090 18 Q1038 54 984 64 Q1036 86 1080 112 Z" fill="#166534"/>' +
        '</g>' +
        '<g class="ny-toy-a ny-orn-glow">' +
          '<line x1="138" y1="0" x2="138" y2="86" stroke="rgba(253,224,71,0.65)" stroke-width="2"/>' +
          '<rect x="132" y="82" width="12" height="8" rx="2.5" fill="#F59E0B"/>' +
          '<circle cx="138" cy="112" r="24" fill="#EB7A67"/>' +
          '<circle cx="130" cy="103" r="6.5" fill="rgba(255,255,255,0.38)"/>' +
          '<path d="M117 115 Q138 124 159 115" fill="none" stroke="rgba(253,224,71,0.8)" stroke-width="2"/>' +
        '</g>' +
        '<g class="ny-toy-b ny-orn-glow-b">' +
          '<line x1="258" y1="0" x2="258" y2="56" stroke="rgba(253,224,71,0.55)" stroke-width="1.8"/>' +
          '<rect x="253" y="53" width="10" height="7" rx="2" fill="#FDE047"/>' +
          '<circle cx="258" cy="76" r="18" fill="#F59E0B"/>' +
          '<circle cx="252" cy="70" r="5" fill="rgba(255,255,255,0.4)"/>' +
        '</g>' +
        '<g class="ny-toy-a ny-orn-glow">' +
          '<line x1="810" y1="0" x2="810" y2="56" stroke="rgba(253,224,71,0.55)" stroke-width="1.8"/>' +
          '<polygon points="810,54 816,68 831,70 820,80 823,94 810,87 797,94 800,80 789,70 804,68" fill="#FDE047"/>' +
        '</g>' +
        '<g class="ny-toy-b ny-orn-glow-b">' +
          '<line x1="948" y1="0" x2="948" y2="80" stroke="rgba(253,224,71,0.65)" stroke-width="2"/>' +
          '<rect x="942" y="76" width="12" height="8" rx="2.5" fill="#F59E0B"/>' +
          '<circle cx="948" cy="106" r="22" fill="#16A34A"/>' +
          '<circle cx="941" cy="98" r="6" fill="rgba(255,255,255,0.38)"/>' +
        '</g>' +
        lights.join('') +
        sideOrnaments +
      '</svg>'
    );
  },

  buildAutumnSVG: function() {
    return (
      '<svg class="autumn-decor-svg" viewBox="0 0 1080 1920" xmlns="http://www.w3.org/2000/svg">' +
        '<g class="autumn-leaf-a" transform="translate(36, 26) rotate(-18)">' +
          '<path d="M32 0 C48 22, 62 34, 48 54 C38 68, 22 68, 12 54 C2 34, 16 22, 32 0 Z" fill="#EA580C" opacity="0.72"/>' +
          '<line x1="32" y1="12" x2="32" y2="72" stroke="#FDBA74" stroke-width="2" opacity="0.7"/>' +
        '</g>' +
        '<g class="autumn-leaf-b" transform="translate(970, 30) rotate(24)">' +
          '<path d="M28 0 C42 20, 54 30, 42 48 C34 60, 20 60, 12 48 C2 30, 14 20, 28 0 Z" fill="#F59E0B" opacity="0.72"/>' +
          '<line x1="28" y1="10" x2="28" y2="62" stroke="#FEF08A" stroke-width="2" opacity="0.7"/>' +
        '</g>' +
        '<g class="autumn-leaf-b" transform="translate(26, 1810) rotate(32)">' +
          '<path d="M26 0 C40 18, 50 28, 38 44 C30 56, 18 56, 10 44 C0 28, 12 18, 26 0 Z" fill="#D97706" opacity="0.65"/>' +
        '</g>' +
        '<g class="autumn-leaf-a" transform="translate(995, 1818) rotate(-28)">' +
          '<path d="M26 0 C40 18, 50 28, 38 44 C30 56, 18 56, 10 44 C0 28, 12 18, 26 0 Z" fill="#EB7A67" opacity="0.68"/>' +
        '</g>' +
      '</svg>'
    );
  },

  buildDOM: function(root) {
    var slides = this.getSlides();
    var svgFn = (window.KioskData && window.KioskData.getFallbackSVG)
      ? window.KioskData.getFallbackSVG
      : function() { return ''; };

    var slidesHtml = slides.map(function(s, i) {
      var isVideo = (s.type === 'video' || !!s.video);
      if (isVideo) {
        return (
          '<div class="idle-slide idle-slide-video' + (i === 0 ? ' active' : '') + '" data-slide="' + i + '" data-slide-type="video">' +
            '<video class="idle-bg-video" src="' + s.video + '"' + (s.poster ? (' poster="' + s.poster + '"') : '') + ' muted loop playsinline preload="auto"></video>' +
            '<div class="idle-video-scrim-top"></div>' +
            '<div class="idle-video-scrim-bottom"></div>' +
            '<div class="idle-top-bar">' +
              '<div class="idle-brand-pill">это <span>база</span> <small>ул. Ленина, 72</small></div>' +
            '</div>' +
          '</div>'
        );
      }

      var im = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
      var sSrc = (s.img && s.img.indexOf('shaurma-mushroom-alpha.png') !== -1 && im['shaurma-mushroom-alpha'])
        ? im['shaurma-mushroom-alpha']
        : (function(src) {
            if (!src) return '';
            var m = src.match(/cup-cappuccino-(03|04|05)\.png/);
            return (m && im['cup-cappuccino-' + m[1]]) ? im['cup-cappuccino-' + m[1]] : src;
          })(s.img);

      var artInner = sSrc
        ? ('<img class="idle-real-img" src="' + sSrc + '" alt="' + (s.title || '') + '" onerror="this.classList.add(\'hidden\'); if(this.nextElementSibling) this.nextElementSibling.classList.remove(\'hidden\');" /><div class="hidden" style="width:100%;height:100%;">' + svgFn(s.svgType || 'shaurma', '') + '</div>')
        : svgFn(s.svgType || 'shaurma', '');

      return (
        '<div class="idle-slide' + (i === 0 ? ' active' : '') + '" data-slide="' + i + '" data-slide-type="product" style="background:' + (s.bg || '#141416') + '">' +
          '<div class="idle-top-bar">' +
            '<div class="idle-brand-pill">это <span>база</span> <small>ул. Ленина, 72</small></div>' +
          '</div>' +
          '<div class="idle-hero-content">' +
            '<div class="idle-hero-tag">' + (s.tag || 'АКЦИЯ') + '</div>' +
            '<h1 class="idle-hero-title">' + (s.title || '') + '</h1>' +
            '<p class="idle-hero-sub">' + (s.sub || '') + '</p>' +
            '<div class="idle-price-row">' +
              '<div class="idle-hero-price">' +
                '<strong>' + (s.price || '') + '</strong>' +
                (s.oldPrice ? '<s>' + s.oldPrice + '</s>' : '') +
              '</div>' +
              '<button class="idle-open-dish-btn" data-open-idx="' + i + '">Подробнее →</button>' +
            '</div>' +
          '</div>' +
          '<div class="idle-art-wrap">' + artInner + '</div>' +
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
          '<span id="idle-start-label">Сделать заказ</span><span>→</span>' +
        '</button>' +
      '</div>' +

      '<div class="season-switcher" id="season-switcher">' +
        '<button class="season-pill" data-season="newyear">🎄 Игрушки</button>' +
        '<button class="season-pill" data-season="frost">❄️ Иней</button>' +
        '<button class="season-pill" data-season="autumn">🍂 Осень</button>' +
        '<button class="season-pill" data-season="off">Выкл</button>' +
      '</div>' +

      '<div class="season-overlay hidden-theme" id="season-layer-frost">' +
        '<div class="frost-inner">' +
          '<div class="frost-vignette"></div>' +
          '<canvas id="frost-canvas" width="1080" height="1920"></canvas>' +
        '</div>' +
      '</div>' +

      '<div class="season-overlay hidden-theme" id="season-layer-newyear">' +
        this.buildNewYearSVG() +
      '</div>' +

      '<div class="season-overlay hidden-theme" id="season-layer-autumn">' +
        this.buildAutumnSVG() +
      '</div>';
  },

  drawFrostCrystals: function() {
    var canvas = document.getElementById('frost-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var W = 1080, H = 1920;
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(191, 219, 254, 0.55)';
    ctx.shadowBlur = 3;

    function drawBranch(x, y, len, angle, depth, alpha) {
      if (depth <= 0 || len < 5) return;
      var x2 = x + Math.cos(angle) * len;
      var y2 = y + Math.sin(angle) * len;

      ctx.strokeStyle = 'rgba(224, 242, 254, ' + alpha + ')';
      ctx.lineWidth = Math.max(0.7, depth * 0.55);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      drawBranch(x2, y2, len * 0.64, angle - 0.52, depth - 1, alpha * 0.78);
      drawBranch(x2, y2, len * 0.64, angle + 0.52, depth - 1, alpha * 0.78);
    }

    for (var x = 24; x < W; x += 72) {
      drawBranch(x, 0, 20 + (x % 14), Math.PI / 2 + ((x % 5) - 2) * 0.14, 3, 0.44);
      drawBranch(x, H, 18 + (x % 12), -Math.PI / 2 + ((x % 5) - 2) * 0.14, 3, 0.38);
    }
    for (var y = 60; y < H; y += 96) {
      drawBranch(0, y, 18 + (y % 14), ((y % 5) - 2) * 0.15, 3, 0.40);
      drawBranch(W, y, 18 + (y % 14), Math.PI + ((y % 5) - 2) * 0.15, 3, 0.40);
    }
    drawBranch(0, 0, 52, Math.PI / 4, 4, 0.58);
    drawBranch(W, 0, 52, (3 * Math.PI) / 4, 4, 0.58);
    drawBranch(0, H, 46, -Math.PI / 4, 4, 0.52);
    drawBranch(W, H, 46, -(3 * Math.PI) / 4, 4, 0.52);
  },

  applySeasonTheme: function(theme) {
    this._seasonTheme = theme;
    clearTimeout(this._meltTimer);

    var themes = ['frost', 'newyear', 'autumn'];
    for (var i = 0; i < themes.length; i++) {
      var el = document.getElementById('season-layer-' + themes[i]);
      if (!el) continue;
      el.classList.remove('melted');
      el.classList.toggle('hidden-theme', themes[i] !== theme);
    }

    var pills = document.querySelectorAll('#season-switcher .season-pill');
    for (var p = 0; p < pills.length; p++) {
      pills[p].classList.toggle('active', pills[p].getAttribute('data-season') === theme);
    }
  },

  meltSeasonTemporarily: function() {
    if (this._seasonTheme === 'off') return;
    var activeLayer = document.getElementById('season-layer-' + this._seasonTheme);
    if (!activeLayer) return;

    activeLayer.classList.add('melted');
    clearTimeout(this._meltTimer);
    var currentTheme = this._seasonTheme;
    this._meltTimer = setTimeout(function() {
      if (window.Kiosk.idle._seasonTheme === currentTheme) {
        activeLayer.classList.remove('melted');
      }
    }, 4000);
  },

  syncVideosPlayback: function() {
    var slideEls = document.querySelectorAll('#idle-slides .idle-slide');
    var onIdle = !window.Kiosk.state || window.Kiosk.state.screen === 'idle';
    for (var i = 0; i < slideEls.length; i++) {
      var vid = slideEls[i].querySelector('.idle-bg-video');
      if (!vid) continue;
      if (onIdle && i === this._idx) {
        try {
          vid.currentTime = 0;
          vid.play().catch(function() {});
        } catch (e) {}
      } else {
        try { vid.pause(); } catch (e) {}
      }
    }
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

    var curSlide = slides[this._idx] || {};
    var ctaLabelEl = document.getElementById('idle-start-label');
    if (ctaLabelEl) {
      var isVid = (curSlide.type === 'video' || !!curSlide.video);
      ctaLabelEl.textContent = curSlide.ctaText || (isVid ? 'Перейти в каталог' : 'Сделать заказ');
    }

    this.syncVideosPlayback();
  },

  startAutoPlay: function() {
    var self = this;
    clearInterval(this._timer);
    this._timer = setInterval(function() {
      if (window.Kiosk.state.screen !== 'idle') return;
      var slides = self.getSlides();
      var cur = slides[self._idx] || {};
      var isVid = (cur.type === 'video' || !!cur.video);
      var durMs = cur.durationMs || (isVid ? 10000 : 6000);
      var stepPct = (200 / durMs) * 100;
      self._progress += stepPct;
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

    ['pointerdown', 'touchstart'].forEach(function(evName) {
      root.addEventListener(evName, function(e) {
        if (e.target && e.target.closest && e.target.closest('#season-switcher')) return;
        self.meltSeasonTemporarily();
      }, { passive: true });
    });

    var pills = root.querySelectorAll('#season-switcher .season-pill');
    for (var p = 0; p < pills.length; p++) {
      pills[p].addEventListener('click', function(e) {
        e.stopPropagation();
        self.applySeasonTheme(this.getAttribute('data-season'));
      });
    }

    document.getElementById('idle-prev').addEventListener('click', function(e) {
      e.stopPropagation();
      self.goToSlide(self._idx - 1);
    });
    document.getElementById('idle-next').addEventListener('click', function(e) {
      e.stopPropagation();
      self.goToSlide(self._idx + 1);
    });

    var dotEls = document.querySelectorAll('#idle-dots .idle-dot');
    for (var i = 0; i < dotEls.length; i++) {
      dotEls[i].addEventListener('click', function(e) {
        e.stopPropagation();
        self.goToSlide(parseInt(this.getAttribute('data-dot'), 10));
      });
    }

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
        return;
      }
      // Короткий тап по полноэкранному рекламному видео сразу переводит в каталог
      var cur = slides[self._idx] || {};
      if (cur.type === 'video' || cur.video) {
        window.Kiosk.router.go('catalog');
      }
    });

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

    document.getElementById('idle-start-btn').addEventListener('click', function() {
      window.Kiosk.router.go('catalog');
    });
  }
};
