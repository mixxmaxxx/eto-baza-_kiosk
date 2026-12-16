window.Kiosk = window.Kiosk || {};

window.Kiosk.catalog = {
  _sceneIdx: 0,
  _sceneProgress: 0,
  _stripTimer: null,
  _rafId: null,
  _featSteamRaf: null,

  init: function() {
    var root = document.getElementById('screen-catalog');
    if (!root) return;

    this.buildDOM(root);
    this.renderFilters();
    this.renderSidebar();
    this.renderCatalogContent();
    this.bindEvents();
    this.initVideoStrip();
    this.applyBannerPos((window.Kiosk.state && window.Kiosk.state.bannerPos) || 'top');
    this.applyDealAnimMode((window.Kiosk.state && window.Kiosk.state.dealAnimMode) || 'pulse');
    this.bindBannerStudioControls();
    this.updateCartBar();
  },

  buildDOM: function(root) {
    var orderType = (window.Kiosk.state && window.Kiosk.state.orderType) || 'dine-in';
    var typeLabel = orderType === 'takeaway' ? '🛍 С собой' : '🍽 В зале';
    var mediaMode = (window.Kiosk.state && window.Kiosk.state.mediaMode) || 'video';
    var mediaLabel = mediaMode === 'photo' ? '🖼 Фото' : '🎬 Видео';

    root.innerHTML =
      '<div class="video-strip" id="video-strip" title="Нажмите, чтобы перейти к акции">' +
        '<video id="strip-video" muted loop playsinline class="hidden"></video>' +
        '<canvas id="strip-canvas" width="1080" height="168"></canvas>' +
        '<div class="video-strip-overlay">' +
          '<div>' +
            '<div class="vs-tag" id="vs-tag">ХИТ СЕЗОНА</div>' +
            '<div class="vs-title" id="vs-title">Грибная Шаурма XXL</div>' +
            '<div class="vs-sub" id="vs-sub">Жареные шампиньоны и сливочно-грибной соус</div>' +
          '</div>' +
          '<div class="vs-cta" id="vs-cta">Выбрать · 399 ₽</div>' +
        '</div>' +
        '<div class="vs-progress" id="vs-progress"></div>' +
      '</div>' +

      '<div class="cat-header">' +
        '<div class="cat-top-row">' +
          '<div class="brand-logo" id="cat-brand-home" style="cursor:pointer;" title="Вернуться на заставку">' +
            '<div class="brand-logo-main">это <span>база</span></div>' +
            '<div class="brand-logo-sub">здесь еда · ул. Ленина, 72</div>' +
          '</div>' +
          '<button class="filter-chip" id="cat-order-type-btn" style="background:#FFF1EE; color:#D65E4A; font-weight:800;">' + typeLabel + '</button>' +
          '<button class="filter-chip" id="cat-media-btn" title="Сравнить видеолупы и фото в каталоге" style="background:' + (mediaMode === 'photo' ? '#F3F4F6' : '#18181B') + '; color:' + (mediaMode === 'photo' ? '#18181B' : '#FFFFFF') + '; font-weight:800;">' + mediaLabel + '</button>' +
          '<button class="filter-chip loyalty-top-pill" id="cat-loyalty-btn" title="Открыть программу лояльности, баллы и историю покупок">🎁 Бонусы</button>' +
          '<div class="search-box">' +
            '<span class="search-icon">🔍</span>' +
            '<input type="text" class="search-input" id="cat-search" placeholder="Найти шаурму, бургер, пиццу..." />' +
            '<button class="search-clear hidden" id="cat-search-clear">×</button>' +
          '</div>' +
        '</div>' +
        '<div class="filters-row" id="cat-filters"></div>' +
      '</div>' +

      '<div class="cat-body">' +
        '<aside class="cat-sidebar scroll-y" id="cat-sidebar"></aside>' +
        '<div class="cat-main scroll-y" id="cat-main"></div>' +
      '</div>' +

      '<div class="cat-cart-bar" id="cat-cart-bar">' +
        '<div class="cat-cart-left">' +
          '<div class="cat-cart-count" id="bar-count">0</div>' +
          '<div>' +
            '<div class="cat-cart-label">Мой заказ</div>' +
            '<div class="cat-cart-sub" id="bar-sub">Добавьте блюда из меню</div>' +
          '</div>' +
        '</div>' +
        '<div class="cat-cart-sum" id="bar-sum">0 ₽</div>' +
      '</div>';
  },

  bindEvents: function() {
    var self = this;
    var searchInput = document.getElementById('cat-search');
    var clearBtn = document.getElementById('cat-search-clear');

    var catLoyaltyBtn = document.getElementById('cat-loyalty-btn');
    if (catLoyaltyBtn) {
      catLoyaltyBtn.addEventListener('click', function() {
        if (window.Kiosk.cart && typeof window.Kiosk.cart.openLoyaltyCabinet === 'function') {
          window.Kiosk.cart.openLoyaltyCabinet();
        } else {
          window.Kiosk.router.go('cart');
        }
      });
    }

    var brandHome = document.getElementById('cat-brand-home');
    if (brandHome) {
      brandHome.addEventListener('click', function() {
        window.Kiosk.router.go('idle');
      });
    }

    var typeBtn = document.getElementById('cat-order-type-btn');
    var loyBtn = document.getElementById('cat-loyalty-btn');
    var loy = window.Kiosk.state && window.Kiosk.state.loyalty;
    if (loyBtn) {
      if (loy && loy.connected) {
        loyBtn.innerHTML = '👑 ' + loy.balance + ' б. · ' + (loy.cashbackPercent || 7) + '%';
        loyBtn.classList.add('connected');
      } else {
        loyBtn.innerHTML = '🎁 Бонусы iiko';
        loyBtn.classList.remove('connected');
      }
    }
    if (typeBtn) {
      typeBtn.addEventListener('click', function() {
        var next = window.Kiosk.state.orderType === 'takeaway' ? 'dine-in' : 'takeaway';
        window.Kiosk.state.orderType = next;
        typeBtn.textContent = next === 'takeaway' ? '🛍 С собой' : '🍽 В зале';
      });
    }

    var catMediaBtn = document.getElementById('cat-media-btn');
    if (catMediaBtn) {
      catMediaBtn.addEventListener('click', function() {
        var st = window.Kiosk.state;
        st.mediaMode = (st.mediaMode === 'photo') ? 'video' : 'photo';
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        self.syncMediaBtn();
        self.renderCatalogContent();
        if (window.Kiosk.card) {
          window.Kiosk.card.syncMediaModeButtons();
          window.Kiosk.card.render();
        }
        if (window.Kiosk.showToast) {
          window.Kiosk.showToast(st.mediaMode === 'photo' ? '🖼 Каталог: режим Фото' : '🎬 Каталог: режим Видео');
        }
      });
    }

    searchInput.addEventListener('input', function() {
      window.Kiosk.state.searchQuery = this.value.trim().toLowerCase();
      clearBtn.classList.toggle('hidden', !window.Kiosk.state.searchQuery);
      self.renderCatalogContent();
    });

    clearBtn.addEventListener('click', function() {
      searchInput.value = '';
      window.Kiosk.state.searchQuery = '';
      clearBtn.classList.add('hidden');
      self.renderCatalogContent();
    });

    document.getElementById('cat-cart-bar').addEventListener('click', function() {
      window.Kiosk.router.go('cart');
    });

    var mainEl = document.getElementById('cat-main');
    mainEl.addEventListener('scroll', function() {
      var sections = mainEl.querySelectorAll('.cat-section');
      var topOffset = mainEl.scrollTop + 90;
      var currentCat = null;
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].offsetTop <= topOffset) {
          currentCat = sections[i].getAttribute('data-cat');
        }
      }
      if (currentCat && currentCat !== window.Kiosk.state.activeCategory) {
        window.Kiosk.state.activeCategory = currentCat;
        self.highlightSidebar(currentCat);
      }
    });

    document.getElementById('video-strip').addEventListener('click', function() {
      var scenes = (window.KioskData.VIDEO_STRIP && window.KioskData.VIDEO_STRIP.scenes) || [];
      var scene = scenes[self._sceneIdx];
      if (!scene) return;
      if (scene.targetScreen === 'combo') {
        window.Kiosk.router.go('combo');
      } else if (scene.targetItemId) {
        window.Kiosk.router.go('card', { itemId: scene.targetItemId });
      }
    });

    var uploadVidBtn = document.getElementById('btn-upload-video');
    var inputVid = document.getElementById('input-video-file');
    if (uploadVidBtn && inputVid && !uploadVidBtn._bound) {
      uploadVidBtn._bound = true;
      uploadVidBtn.addEventListener('click', function() { inputVid.click(); });
      inputVid.addEventListener('change', function() {
        var file = this.files && this.files[0];
        if (!file) return;
        self.playCustomVideo(URL.createObjectURL(file));
        window.Kiosk.router.go('catalog');
        if (window.Kiosk.showToast) window.Kiosk.showToast('Видео загружено в верхнюю полоску');
      });
    }
  },

  renderFilters: function() {
    var self = this;
    var wrap = document.getElementById('cat-filters');
    if (!wrap) return;
    wrap.innerHTML = '';

    window.KioskData.FILTERS.forEach(function(f) {
      var btn = document.createElement('button');
      btn.className = 'filter-chip' + (window.Kiosk.state.activeFilter === f.id ? ' active' : '');
      btn.textContent = f.label;
      btn.addEventListener('click', function() {
        window.Kiosk.state.activeFilter = f.id;
        self.renderFilters();
        self.renderCatalogContent();
      });
      wrap.appendChild(btn);
    });
  },

  renderSidebar: function() {
    var self = this;
    var side = document.getElementById('cat-sidebar');
    if (!side) return;
    side.innerHTML = '';

    window.KioskData.CATEGORIES.forEach(function(cat) {
      var btn = document.createElement('button');
      btn.className = 'cat-nav-item' + (window.Kiosk.state.activeCategory === cat.id ? ' active' : '');
      btn.setAttribute('data-cat-btn', cat.id);
      var thumbSvg = window.KioskData.getFallbackSVG(cat.svgType || 'shaurma', '');
      var hitBadge = cat.id === 'hits' ? '<span class="cat-nav-badge">ХИТ</span>' : '';
      btn.innerHTML =
        '<div class="cat-nav-thumb">' +
          hitBadge +
          (function(){ var im = (window.KioskData && window.KioskData.INLINE_ASSETS) || {}; var cSrc = im['cat-' + cat.id] || cat.img; return cSrc ? ('<img src="' + cSrc + '" alt="' + cat.name + '" class="hidden" onload="this.classList.remove(\'hidden\'); if(this.nextElementSibling) this.nextElementSibling.classList.add(\'hidden\');" onerror="this.remove();" />') : ''; })() +
          '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">' + thumbSvg + '</div>' +
        '</div>' +
        '<span class="cat-name">' + cat.name + '</span>';
      btn.addEventListener('click', function() {
        window.Kiosk.state.activeCategory = cat.id;
        self.highlightSidebar(cat.id);
        var sec = document.querySelector('.cat-section[data-cat="' + cat.id + '"]');
        if (sec) {
          document.getElementById('cat-main').scrollTo({ top: sec.offsetTop - 16, behavior: 'smooth' });
        }
      });
      side.appendChild(btn);
    });
  },

  highlightSidebar: function(catId) {
    var btns = document.querySelectorAll('.cat-nav-item');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-cat-btn') === catId);
    }
  },

  renderCatalogContent: function() {
    var main = document.getElementById('cat-main');
    if (!main) return;
    var q = window.Kiosk.state.searchQuery || '';
    var flt = window.Kiosk.state.activeFilter || 'all';
    main.innerHTML = '';

    var totalShown = 0;

    window.KioskData.CATEGORIES.forEach(function(cat) {
      var items = window.KioskData.PRODUCTS.filter(function(p) {
        if (cat.id === 'hits' && p.isCombo && !q && flt === 'all') return true;
        if (cat.id === 'shaurma' && p.id === 'shaurma-mushroom') {
          if (flt !== 'all' && (!p.tags || p.tags.indexOf(flt) === -1)) return false;
          if (q && (p.name.toLowerCase().indexOf(q) === -1 && p.desc.toLowerCase().indexOf(q) === -1)) return false;
          return true;
        }
        if (p.category !== cat.id) return false;
        if (flt !== 'all' && (!p.tags || p.tags.indexOf(flt) === -1)) return false;
        if (q && (p.name.toLowerCase().indexOf(q) === -1 && p.desc.toLowerCase().indexOf(q) === -1)) return false;
        return true;
      });
      if (!items.length) return;
      totalShown += items.length;

      var sec = document.createElement('div');
      sec.className = 'cat-section';
      sec.setAttribute('data-cat', cat.id);
      sec.innerHTML = '<h2 class="cat-section-title"><span>' + cat.icon + '</span><span>' + cat.name + '</span></h2>';

      var grid = document.createElement('div');
      grid.className = 'cat-grid';

      items.forEach(function(prod) {
        var defSize = prod.sizes.find(function(s) { return s.key === prod.defaultSize; }) || prod.sizes[0];
        var card = document.createElement('div');
        card.className = 'prod-card' + (prod.featured ? ' featured' : '');

        var badgesHtml = '';
        if (prod.badges && prod.badges.length) {
          badgesHtml = '<div class="prod-badges">' + prod.badges.map(function(b) {
            return '<span class="prod-badge ' + (b.type || '') + '">' + b.text + '</span>';
          }).join('') + '</div>';
        }

        var st = window.Kiosk.state || {};
        var customMap = st.customPhotos && st.customPhotos[prod.id];
        var customSrc = customMap && customMap[defSize.key] ? customMap[defSize.key].dataUrl : null;
        var useBgMode = (st.photoMode === 'jpg') && defSize.imgBg;
        var inlineMap = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
        var rawBuiltIn = useBgMode ? defSize.imgBg : defSize.img;
        if (!useBgMode && rawBuiltIn && rawBuiltIn.indexOf('shaurma-mushroom-alpha.png') !== -1 && inlineMap['shaurma-mushroom-alpha']) rawBuiltIn = inlineMap['shaurma-mushroom-alpha'];
        else if (!useBgMode && rawBuiltIn) rawBuiltIn = (function(src){ var im = (window.KioskData && window.KioskData.INLINE_ASSETS) || {}; if (!src) return ''; var m = src.match(/cup-cappuccino-(03|04|05)\.png/); return (m && im['cup-cappuccino-' + m[1]]) ? im['cup-cappuccino-' + m[1]] : src; })(rawBuiltIn);
        var builtInSrc = customSrc || rawBuiltIn;
        var fitStyle = useBgMode ? ' style="width:100%;height:100%;object-fit:cover;"' : '';
        var fallbackSvg = window.KioskData.getFallbackSVG(prod.svgType, '');
        var staticImgHtml = builtInSrc
          ? ('<img src="' + builtInSrc + '" alt="' + prod.name + '"' + fitStyle + ' onerror="this.classList.add(\'hidden\'); if(this.nextElementSibling) this.nextElementSibling.classList.remove(\'hidden\');" /><div class="hidden" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;">' + fallbackSvg + '</div>')
          : fallbackSvg;

        var customVids = st.customCardVideos || {};
        var vObj = customVids[prod.id] || (prod.featured ? customVids['*'] : null);
        var rawCardVid = (vObj && vObj.url) || prod.video || '';
        var cardVideoSrc = (st.mediaMode === 'photo') ? '' : rawCardVid;
        var imgInner = staticImgHtml;

        if (prod.featured || cardVideoSrc) {
          var wantFeatSteam = prod.featured && ((st.steamMode || 'hot') !== 'off');
          var demoSteamOverlay = wantFeatSteam
            ? '<div class="feat-glint"></div><canvas class="feat-steam-canvas" width="300" height="240"></canvas>'
            : '';
          if (cardVideoSrc) {
            imgInner =
              '<video class="feat-card-video hidden" src="' + cardVideoSrc + '" autoplay muted loop playsinline preload="auto" ' +
                'onloadeddata="this.classList.remove(\'hidden\'); var s=this.parentElement.querySelector(\'.feat-static-wrap\'); if(s) s.classList.add(\'hidden\'); this.play().catch(function(){});" ' +
                'onerror="this.remove();"></video>' +
              '<div class="feat-static-wrap" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;position:relative;">' +
                staticImgHtml + demoSteamOverlay +
              '</div>';
          } else {
            imgInner =
              '<div class="feat-static-wrap" style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;position:relative;">' +
                staticImgHtml + demoSteamOverlay +
              '</div>';
          }
        }

        var firstSize = prod.sizes[0];
        var minPrice = firstSize.price;
        var oldPrice = firstSize.oldPrice || prod.oldPrice || null;
        var priceText = prod.sizes.length > 1 ? ('от ' + minPrice + ' ₽') : (minPrice + ' ₽');
        var discPct = (oldPrice && oldPrice > minPrice) ? Math.round((1 - minPrice / oldPrice) * 100) : 0;
        var priceBlockHtml = oldPrice
          ? ('<div class="deal-price-box">' +
              '<div class="prod-price">' + priceText + '</div>' +
              '<s class="prod-old-price">' + oldPrice + ' ₽</s>' +
              (discPct > 0 ? ('<span class="deal-flash-tag">−' + discPct + '%</span>') : '') +
            '</div>')
          : ('<div class="prod-price">' + priceText + '</div>');

        card.innerHTML =
          '<div class="prod-img-wrap">' + badgesHtml + imgInner + '</div>' +
          '<div class="prod-info">' +
            '<h3 class="prod-title">' + prod.name + '</h3>' +
            '<p class="prod-desc">' + prod.desc + '</p>' +
            '<div class="prod-meta">' + ((window.Kiosk && window.Kiosk.state && window.Kiosk.state.demoHideWeight) ? defSize.kcal : (defSize.weight + ' · ' + defSize.kcal)) + '</div>' +
            '<div class="prod-bottom">' +
              '<div class="prod-price-wrap">' +
                priceBlockHtml +
              '</div>' +
              '<button class="prod-add-btn">' + (prod.isCombo ? 'Собрать' : 'Выбрать') + '</button>' +
            '</div>' +
          '</div>';

        card.addEventListener('click', function() {
          if (prod.isCombo) {
            if (window.Kiosk.combo && typeof window.Kiosk.combo.ensureScreenElement === 'function') {
              window.Kiosk.combo.ensureScreenElement();
            }
            window.Kiosk.router.go('combo');
            if (window.Kiosk.combo && typeof window.Kiosk.combo.render === 'function') {
              setTimeout(function() { window.Kiosk.combo.render(); }, 30);
            }
          } else {
            window.Kiosk.router.go('card', { itemId: prod.id });
          }
        });

        grid.appendChild(card);
      });

      sec.appendChild(grid);
      main.appendChild(sec);
    });

    if (totalShown === 0) {
      main.innerHTML = '<div style="text-align:center; padding:80px 20px; color:var(--muted); font-size:26px; font-weight:700;">Ничего не найдено. Попробуйте другой запрос или фильтр.</div>';
    } else {
      this.initFeaturedSteam();
    }
  },

  initFeaturedSteam: function() {
    var self = this;
    // Автопауза видео в каталоге, когда карточка уходит за пределы экрана при скролле
    if (window.IntersectionObserver) {
      if (self._vidObserver) self._vidObserver.disconnect();
      var scrollRoot = document.getElementById('cat-main');
      self._vidObserver = new IntersectionObserver(function(entries) {
        for (var e = 0; e < entries.length; e++) {
          var v = entries[e].target;
          if (entries[e].isIntersecting && window.Kiosk.state.screen === 'catalog') {
            v.play().catch(function() {});
          } else {
            try { v.pause(); } catch (err) {}
          }
        }
      }, { root: scrollRoot, threshold: 0.15 });
      var allCatVids = document.querySelectorAll('#cat-main .feat-card-video');
      for (var av = 0; av < allCatVids.length; av++) {
        self._vidObserver.observe(allCatVids[av]);
      }
    }
    var canvases = document.querySelectorAll('#cat-main .feat-steam-canvas');
    if (self._featSteamRaf) cancelAnimationFrame(self._featSteamRaf);
    if (!canvases.length) return;

    var puffs = [];
    for (var i = 0; i < 14; i++) {
      puffs.push({
        x: 70 + Math.random() * 160,
        y: 120 + Math.random() * 90,
        r: 14 + Math.random() * 20,
        vy: -0.35 - Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        life: Math.random()
      });
    }

    function step() {
      var st = window.Kiosk.state || {};
      var liveCanvases = document.querySelectorAll('#cat-main .feat-steam-canvas');
      if (!liveCanvases.length) {
        self._featSteamRaf = null;
        return;
      }
      if (st.screen !== 'catalog') {
        self._featSteamRaf = requestAnimationFrame(step);
        return;
      }
      for (var pIdx = 0; pIdx < puffs.length; pIdx++) {
        var p = puffs[pIdx];
        p.life += 0.007;
        p.phase += 0.03;
        p.y += p.vy;
        p.x += Math.sin(p.phase) * 0.35;
        if (p.life >= 1 || p.y < 20) {
          p.x = 75 + Math.random() * 150;
          p.y = 165 + Math.random() * 55;
          p.life = 0;
        }
      }
      for (var c = 0; c < liveCanvases.length; c++) {
        var cv = liveCanvases[c];
        if (cv.closest && cv.closest('.hidden')) continue;
        var ctx = cv.getContext('2d');
        ctx.clearRect(0, 0, 300, 240);
        for (var j = 0; j < puffs.length; j++) {
          var pf = puffs[j];
          var a = Math.sin(pf.life * Math.PI) * 0.24;
          var g = ctx.createRadialGradient(pf.x, pf.y, 1, pf.x, pf.y, pf.r);
          g.addColorStop(0, 'rgba(255, 250, 244, ' + a.toFixed(3) + ')');
          g.addColorStop(1, 'rgba(255, 240, 225, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pf.x, pf.y, pf.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      self._featSteamRaf = requestAnimationFrame(step);
    }
    self._featSteamRaf = requestAnimationFrame(step);
  },

  syncMediaBtn: function() {
    var btn = document.getElementById('cat-media-btn');
    if (!btn) return;
    var isPhoto = ((window.Kiosk.state && window.Kiosk.state.mediaMode) || 'video') === 'photo';
    btn.textContent = isPhoto ? '🖼 Фото' : '🎬 Видео';
    btn.style.background = isPhoto ? '#F3F4F6' : '#18181B';
    btn.style.color = isPhoto ? '#18181B' : '#FFFFFF';
  },

  updateCartBar: function() {
    var cart = window.Kiosk.state.cart || [];
    var count = 0;
    var sum = 0;
    cart.forEach(function(item) {
      count += item.qty;
      sum += item.unitPrice * item.qty;
    });
    var cntEl = document.getElementById('bar-count');
    var sumEl = document.getElementById('bar-sum');
    var subEl = document.getElementById('bar-sub');
    var typeBtn = document.getElementById('cat-order-type-btn');
    var loyBtn = document.getElementById('cat-loyalty-btn');
    var loy = window.Kiosk.state && window.Kiosk.state.loyalty;
    if (loyBtn) {
      if (loy && loy.connected) {
        loyBtn.innerHTML = '👑 ' + loy.balance + ' б. · ' + (loy.cashbackPercent || 7) + '%';
        loyBtn.classList.add('connected');
      } else {
        loyBtn.innerHTML = '🎁 Бонусы iiko';
        loyBtn.classList.remove('connected');
      }
    }

    if (cntEl) cntEl.textContent = count;
    if (sumEl) sumEl.textContent = sum + ' ₽';
    if (subEl) subEl.textContent = count > 0 ? ('Позиций в заказе: ' + count + ' · Нажмите для оплаты') : 'Добавьте блюда из меню';
    if (typeBtn) typeBtn.textContent = window.Kiosk.state.orderType === 'takeaway' ? '🛍 С собой' : '🍽 В зале';
  },

  playCustomVideo: function(src) {
    var vid = document.getElementById('strip-video');
    var canvas = document.getElementById('strip-canvas');
    if (!vid || !canvas) return;
    vid.src = src;
    vid.classList.remove('hidden');
    canvas.classList.add('hidden');
    vid.play().catch(function() {});
  },

  initVideoStrip: function() {
    var self = this;
    var cfg = window.KioskData.VIDEO_STRIP || {
      videoUrl: 'assets/video/promo.mp4',
      scenes: [
        { tag: 'ХИТ СЕЗОНА', title: 'Грибная Шаурма XXL', sub: 'Жареные шампиньоны и сливочно-грибной соус', cta: 'Выбрать · 399 ₽', targetScreen: 'card', targetItemId: 'shaurma-mushroom', accent: '#EB7A67' },
        { tag: 'СВИНИНА В ИГРЕ', title: 'Шаурма со свининой гриль', sub: 'Сочная свиная шея на углях и соус BBQ', cta: 'Попробовать · 369 ₽', targetScreen: 'card', targetItemId: 'shaurma-pork', accent: '#F59E0B' },
        { tag: 'ВЫГОДА −25%', title: 'Комбо «Это База»', sub: 'Основное + картофель фри + напиток 0.4 л', cta: 'Собрать · 499 ₽', targetScreen: 'combo', accent: '#16A34A' }
      ]
    };

    var vid = document.getElementById('strip-video');
    if (vid && cfg.videoUrl) {
      vid.src = cfg.videoUrl;
      vid.addEventListener('loadeddata', function() {
        vid.classList.remove('hidden');
        var c = document.getElementById('strip-canvas');
        if (c) c.classList.add('hidden');
        vid.play().catch(function() {});
      });
    }

    function applyScene(idx) {
      var sc = cfg.scenes[idx];
      if (!sc) return;
      var tagEl = document.getElementById('vs-tag');
      if (tagEl) { tagEl.textContent = sc.tag; tagEl.style.background = sc.accent || '#EB7A67'; }
      var tEl = document.getElementById('vs-title');
      if (tEl) tEl.textContent = sc.title;
      var sEl = document.getElementById('vs-sub');
      if (sEl) sEl.textContent = sc.sub;
      var cEl = document.getElementById('vs-cta');
      if (cEl) cEl.textContent = sc.cta;
    }
    var progWrap = document.getElementById('vs-progress');
    if (progWrap) {
      progWrap.innerHTML = '';
      cfg.scenes.forEach(function(sc, i) {
        var btn = document.createElement('button');
        btn.className = 'vs-bar-btn';
        btn.title = sc.title || ('Баннер ' + (i + 1));
        btn.innerHTML = '<div class="vs-bar"><div class="vs-bar-fill" id="vs-fill-' + i + '"></div></div>';
        btn.addEventListener('click', function(e) {
          e.stopPropagation();
          self._sceneIdx = i;
          self._sceneProgress = 0;
          applyScene(i);
          for (var k = 0; k < cfg.scenes.length; k++) {
            var f = document.getElementById('vs-fill-' + k);
            if (!f) continue;
            f.style.width = k < i ? '100%' : '0%';
          }
        });
        progWrap.appendChild(btn);
      });
    }

    applyScene(0);

    var canvas = document.getElementById('strip-canvas');
    if (canvas) {
      var ctx = canvas.getContext('2d');
      var sparks = [];
      for (var s = 0; s < 30; s++) {
        sparks.push({
          x: Math.random() * 1080,
          y: Math.random() * 168,
          r: 1.5 + Math.random() * 3,
          vx: 0.4 + Math.random() * 1.1,
          vy: -0.3 - Math.random() * 0.7,
          a: 0.25 + Math.random() * 0.65
        });
      }
      var tick = 0;
      if (self._rafId) cancelAnimationFrame(self._rafId);
      function draw() {
        tick++;
        ctx.fillStyle = '#141416';
        ctx.fillRect(0, 0, 1080, 168);

        var grad = ctx.createRadialGradient(540 + Math.sin(tick * 0.015) * 260, 84, 20, 540, 84, 520);
        grad.addColorStop(0, 'rgba(235, 122, 103, 0.30)');
        grad.addColorStop(1, 'rgba(20, 20, 22, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1080, 168);

        for (var i = 0; i < sparks.length; i++) {
          var p = sparks[i];
          p.x += p.vx;
          p.y += p.vy;
          if (p.x > 1090) p.x = -10;
          if (p.y < -10) p.y = 178;
          ctx.fillStyle = 'rgba(251, 146, 60,' + p.a + ')';
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        self._rafId = requestAnimationFrame(draw);
      }
      self._rafId = requestAnimationFrame(draw);
    }

    clearInterval(self._stripTimer);
    self._stripTimer = setInterval(function() {
      self._sceneProgress += 4;
      if (self._sceneProgress >= 100) {
        self._sceneProgress = 0;
        self._sceneIdx = (self._sceneIdx + 1) % cfg.scenes.length;
        applyScene(self._sceneIdx);
      }
      for (var i = 0; i < cfg.scenes.length; i++) {
        var fill = document.getElementById('vs-fill-' + i);
        if (!fill) continue;
        if (i < self._sceneIdx) fill.style.width = '100%';
        else if (i === self._sceneIdx) fill.style.width = self._sceneProgress + '%';
        else fill.style.width = '0%';
      }
    }, 200);
  }
,

  applyDealAnimMode: function(mode) {
    var m = mode || 'pulse';
    window.Kiosk.state = window.Kiosk.state || {};
    window.Kiosk.state.dealAnimMode = m;
    var modes = ['pulse', 'pop', 'flash', 'badge', 'off'];
    var catEl = document.getElementById('screen-catalog');
    var cardEl = document.getElementById('screen-card');
    for (var i = 0; i < modes.length; i++) {
      var cls = 'deal-anim-' + modes[i];
      if (catEl) catEl.classList.toggle(cls, modes[i] === m);
      if (cardEl) cardEl.classList.toggle(cls, modes[i] === m);
    }
    var btns = document.querySelectorAll('[data-deal-anim]');
    for (var b = 0; b < btns.length; b++) {
      btns[b].classList.toggle('active', btns[b].getAttribute('data-deal-anim') === m);
    }
  },

  applyBannerPos: function(pos) {
    var root = document.getElementById('screen-catalog');
    if (!root) return;
    window.Kiosk.state = window.Kiosk.state || {};
    window.Kiosk.state.bannerPos = pos;
    root.classList.toggle('banner-bottom', pos === 'bottom');
    root.classList.toggle('banner-off', pos === 'off');

    var btns = document.querySelectorAll('[data-banner-pos]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-banner-pos') === pos);
    }
  },

  bindBannerStudioControls: function() {
    var self = this;
    var btns = document.querySelectorAll('[data-banner-pos]');
    for (var i = 0; i < btns.length; i++) {
      if (btns[i]._boundBanner) continue;
      btns[i]._boundBanner = true;
      btns[i].addEventListener('click', function() {
        var pos = this.getAttribute('data-banner-pos');
        self.applyBannerPos(pos);
        if (window.Kiosk.router && window.Kiosk.state.screen !== 'catalog') {
          window.Kiosk.router.go('catalog');
        }
      });
    }
  }
};
