window.Kiosk = window.Kiosk || {};

window.Kiosk.cardBento = {
  _steamRafId: null,
  _steamPuffs: null,
  _lastItemId: null,

  esc: function(str) {
    return String(str || '')
      .split('&').join('&amp;')
      .split('"').join('&quot;')
      .split('<').join('&lt;')
      .split('>').join('&gt;');
  },

  resolveInlineAsset: function(src) {
    if (!src) return '';
    var im = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
    if (src.indexOf('shaurma-mushroom-alpha.png') !== -1 && im['shaurma-mushroom-alpha']) {
      return im['shaurma-mushroom-alpha'];
    }
    var m = src.match(/cup-cappuccino-(03|04|05)\.png/);
    if (m && im['cup-cappuccino-' + m[1]]) {
      return im['cup-cappuccino-' + m[1]];
    }
    return src;
  },

  buildDOM: function(container) {
    if (!container) return;
    container.innerHTML =
      '<div class="bento-top">' +
        '<button type="button" class="bento-pill" id="bento-back-btn">← В меню</button>' +
        '<div class="tpl-layout-seg" title="Переключить шаблон карточки товара">' +
          '<button type="button" class="tpl-seg-btn" data-tpl-switch="glass">🪟 Стекло</button>' +
          '<button type="button" class="tpl-seg-btn" data-tpl-switch="split">📰 Сплит</button>' +
          '<button type="button" class="tpl-seg-btn active" data-tpl-switch="bento">🧩 Bento</button>' +
        '</div>' +
        '<div class="bento-top-right">' +
          '<button type="button" class="bento-pill media-video-on" id="bento-media-btn">🎬 Видео</button>' +
          '<button type="button" class="bento-pill" id="bento-kcal-pill">490 г · КБЖУ ▾</button>' +
        '</div>' +
      '</div>' +

      '<div class="bento-hero-card" id="bento-hero-card">' +
        '<span class="xray-tag" style="top:16px; right:16px; background:#2563EB;">BENTO-ОБЛОЖКА</span>' +
        '<video id="bento-hero-video" class="bento-hero-video hidden" autoplay muted loop playsinline preload="auto"></video>' +
        '<div class="bento-hero-inner" id="bento-hero-inner">' +
          '<img id="bento-hero-img" class="hidden" alt="Фото блюда" />' +
          '<div class="bento-hero-svg" id="bento-hero-svg"></div>' +
        '</div>' +
        '<canvas id="bento-steam-canvas" class="bento-steam-canvas hidden" width="1024" height="500"></canvas>' +
        '<div class="bento-hero-grad"></div>' +
        '<div class="bento-hero-badges" id="bento-hero-badges"></div>' +
        '<div class="bento-hero-info">' +
          '<div>' +
            '<h1 class="bento-hero-title" id="bento-title">Грибная Шаурма</h1>' +
            '<div class="bento-hero-sub" id="bento-desc"></div>' +
          '</div>' +
          '<div class="bento-hero-price" id="bento-price-box"></div>' +
        '</div>' +
      '</div>' +

      '<div class="bento-size-row" id="bento-size-row"></div>' +
      '<div id="bento-kbzhu-slot" style="flex-shrink:0;"></div>' +

      '<div class="bento-scroll scroll-y" id="bento-scroll">' +
        '<div id="bento-rem-section"></div>' +
        '<div id="bento-mods-section"></div>' +
      '</div>' +

      '<div class="bento-bottom-bar" id="bento-bottom-bar">' +
        '<span class="xray-tag" style="top:-18px; left:24px; background:#EC4899;">ЧИСТЫЙ БЕЛЫЙ БАР</span>' +
        '<div class="bento-qty" id="bento-qty-wrap">' +
          '<button type="button" id="bento-qty-minus">−</button>' +
          '<span id="bento-qty-val">1</span>' +
          '<button type="button" id="bento-qty-plus">+</button>' +
        '</div>' +
        '<button type="button" class="bento-cta" id="bento-add-btn">' +
          '<span id="bento-add-label">В корзину</span>' +
          '<span id="bento-add-total">349 ₽ →</span>' +
        '</button>' +
      '</div>';

    this.bindEvents(container);
  },

  pauseVideo: function() {
    var vidEl = document.getElementById('bento-hero-video');
    if (vidEl) {
      try { vidEl.pause(); } catch (e) {}
    }
    if (this._steamRafId) {
      cancelAnimationFrame(this._steamRafId);
      this._steamRafId = null;
    }
  },

  startSteamLoop: function() {
    var self = this;
    var canvas = document.getElementById('bento-steam-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!self._steamPuffs) {
      self._steamPuffs = [];
      for (var i = 0; i < 20; i++) {
        self._steamPuffs.push({
          x: 340 + Math.random() * 340,
          y: 220 + Math.random() * 140,
          r: 20 + Math.random() * 36,
          vy: -0.4 - Math.random() * 0.65,
          vx: (Math.random() - 0.5) * 0.3,
          phase: Math.random() * Math.PI * 2,
          life: Math.random()
        });
      }
    }
    if (self._steamRafId) cancelAnimationFrame(self._steamRafId);

    function tick() {
      var st = window.Kiosk.state || {};
      var cardEl = document.getElementById('screen-card');
      if (canvas.classList.contains('hidden') || !cardEl || !cardEl.classList.contains('layout-bento')) {
        self._steamRafId = null;
        return;
      }
      if (st.screen && st.screen !== 'card') {
        self._steamRafId = requestAnimationFrame(tick);
        return;
      }
      ctx.clearRect(0, 0, 1024, 500);
      for (var i = 0; i < self._steamPuffs.length; i++) {
        var p = self._steamPuffs[i];
        p.life += 0.0055;
        p.phase += 0.022;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.35;
        if (p.life >= 1 || p.y < 36) {
          p.x = 340 + Math.random() * 340;
          p.y = 300 + Math.random() * 80;
          p.r = 20 + Math.random() * 34;
          p.life = 0;
        }
        var alpha = Math.sin(p.life * Math.PI) * 0.14;
        var curR = p.r * (0.85 + p.life * 0.72);
        var grad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, curR);
        grad.addColorStop(0, 'rgba(255, 248, 240, ' + alpha.toFixed(3) + ')');
        grad.addColorStop(0.55, 'rgba(255, 224, 198, ' + (alpha * 0.42).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(255, 224, 198, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, curR, 0, Math.PI * 2);
        ctx.fill();
      }
      self._steamRafId = requestAnimationFrame(tick);
    }
    self._steamRafId = requestAnimationFrame(tick);
  },

  renderHeroMedia: function(prod, size) {
    var self = this;
    var st = window.Kiosk.state || {};
    var card = document.getElementById('bento-hero-card');
    var vidEl = document.getElementById('bento-hero-video');
    var inner = document.getElementById('bento-hero-inner');
    var imgEl = document.getElementById('bento-hero-img');
    var svgEl = document.getElementById('bento-hero-svg');
    var steamCanvas = document.getElementById('bento-steam-canvas');
    if (!card || !inner || !imgEl || !svgEl) return;

    var customVids = st.customCardVideos || {};
    var customVidObj = customVids[prod.id] || (prod.featured ? customVids['*'] : null);
    var rawVideoSrc = (customVidObj && customVidObj.url) || prod.video || '';
    var videoSrc = (st.mediaMode === 'photo') ? '' : rawVideoSrc;

    var showStatic = function() {
      card.classList.remove('mode-video');
      if (vidEl) {
        try { vidEl.pause(); } catch (e) {}
        vidEl.classList.add('hidden');
      }
      inner.classList.remove('hidden');

      var customForItem = (st.customPhotos && st.customPhotos[prod.id]) || {};
      var exactCustom = customForItem[size.key];
      var fallbackCustom = null;
      if (!exactCustom) {
        var cKeys = Object.keys(customForItem);
        if (cKeys.length > 0) fallbackCustom = customForItem[cKeys[0]];
      }

      // В Bento при наличии JPG-обложки отдаём ей предпочтение (как в макете Вид В), иначе прозрачный PNG
      var preferBg = !exactCustom && !fallbackCustom && !!size.imgBg && (st.photoMode === 'jpg');
      card.classList.toggle('mode-jpg', preferBg);

      var steamMode = st.steamMode || 'hot';
      var isHot = window.Kiosk.isHotDish ? window.Kiosk.isHotDish(prod) : true;
      var wantSteam = !preferBg && steamMode !== 'off' && (steamMode === 'all' || isHot);
      if (steamCanvas) steamCanvas.classList.toggle('hidden', !wantSteam);
      if (wantSteam) self.startSteamLoop();

      var scaleVal = size.scale || 1.0;
      var userScale = (typeof st.photoScale === 'number' ? st.photoScale : 100) / 100;
      var userY = typeof st.photoOffsetY === 'number' ? st.photoOffsetY : 0;

      if (exactCustom) {
        inner.style.transform = 'translateY(' + userY + 'px) scale(' + userScale.toFixed(3) + ')';
        imgEl.onload = null;
        imgEl.onerror = null;
        imgEl.src = exactCustom.dataUrl;
        imgEl.classList.remove('hidden');
        svgEl.classList.add('hidden');
      } else if (fallbackCustom) {
        var fScaleFb = scaleVal * userScale;
        inner.style.transform = 'translateY(' + userY + 'px) scale(' + fScaleFb.toFixed(3) + ')';
        imgEl.onload = null;
        imgEl.onerror = null;
        imgEl.src = fallbackCustom.dataUrl;
        imgEl.classList.remove('hidden');
        svgEl.classList.add('hidden');
      } else {
        var rawSrc = preferBg ? size.imgBg : (size.img || size.imgBg);
        var activeSrc = preferBg ? rawSrc : self.resolveInlineAsset(rawSrc);
        var fScaleDef = (preferBg ? 1.0 : scaleVal) * userScale;
        inner.style.transform = 'translateY(' + userY + 'px) scale(' + fScaleDef.toFixed(3) + ')';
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
    };

    if (videoSrc && vidEl) {
      showStatic();
      var onVidReady = function() {
        card.classList.remove('mode-jpg');
        card.classList.add('mode-video');
        vidEl.classList.remove('hidden');
        inner.classList.add('hidden');
        if (steamCanvas) steamCanvas.classList.add('hidden');
        vidEl.play().catch(function() {});
      };
      vidEl.onloadeddata = onVidReady;
      vidEl.oncanplay = onVidReady;
      vidEl.onerror = showStatic;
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
      showStatic();
    }
  },

  render: function(prod, size) {
    var self = this;
    var st = window.Kiosk.state || {};
    var cardApi = window.Kiosk.card;
    var container = document.getElementById('card-view-bento');
    if (!container) return;

    if (!container.querySelector('.bento-top')) {
      this.buildDOM(container);
    }

    if (this._lastItemId !== prod.id) {
      this._lastItemId = prod.id;
      st.bentoActiveGroup = 'all';
    }

    var isEditing = (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0 && st.cart && st.cart[st.editingCartIndex]);

    var backBtn = document.getElementById('bento-back-btn');
    if (backBtn) backBtn.textContent = isEditing ? '← В корзину' : '← В меню';

    var segBtns = container.querySelectorAll('[data-tpl-switch]');
    for (var s = 0; s < segBtns.length; s++) {
      segBtns[s].classList.toggle('active', segBtns[s].getAttribute('data-tpl-switch') === 'bento');
    }

    var customVids = st.customCardVideos || {};
    var hasVidForProd = !!((customVids[prod.id] && customVids[prod.id].url) || (prod.featured && customVids['*'] && customVids['*'].url) || prod.video);
    var isVideoActive = hasVidForProd && (st.mediaMode !== 'photo');
    var mediaBtn = document.getElementById('bento-media-btn');
    if (mediaBtn) {
      mediaBtn.classList.toggle('hidden', !hasVidForProd);
      mediaBtn.classList.toggle('media-video-on', isVideoActive);
      mediaBtn.textContent = isVideoActive ? '🎬 Видео' : '🎬 Вернуть видео';
    }

    var kcalPill = document.getElementById('bento-kcal-pill');
    if (kcalPill) {
      if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.formatTopPillText) {
        kcalPill.textContent = window.Kiosk.kbzhu.formatTopPillText(prod, size, 'bento');
      } else {
        kcalPill.textContent = st.demoHideWeight ? 'КБЖУ ▾' : (size.weight + ' · КБЖУ ▾');
      }
      kcalPill.title = 'Нажмите, чтобы открыть таблицу КБЖУ (100 г / на всё блюдо)';
    }
    var bKbzhuSlot = document.getElementById('bento-kbzhu-slot');
    if (bKbzhuSlot && window.Kiosk.kbzhu && window.Kiosk.kbzhu.renderInlineStripHtml) {
      bKbzhuSlot.innerHTML = window.Kiosk.kbzhu.renderInlineStripHtml(prod, size, 'bento');
      var bStripBtn = bKbzhuSlot.querySelector('#bento-kbzhu-strip');
      if (bStripBtn) {
        bStripBtn.addEventListener('click', function() {
          window.Kiosk.kbzhu.togglePopover();
        });
      }
    }

    this.renderHeroMedia(prod, size);

    var badgesWrap = document.getElementById('bento-hero-badges');
    if (badgesWrap) {
      var bh = '';
      if (isEditing) bh += '<span class="bento-badge edit">✏️ Правка</span>';
      (prod.badges || []).forEach(function(b) {
        bh += '<span class="bento-badge' + (b.type === 'new' ? ' new' : '') + '">' + self.esc(b.text) + '</span>';
      });
      badgesWrap.innerHTML = bh;
    }

    var titleEl = document.getElementById('bento-title');
    if (titleEl) titleEl.textContent = prod.name;
    var descEl = document.getElementById('bento-desc');
    if (descEl) descEl.textContent = prod.desc || '';
    var priceBox = document.getElementById('bento-price-box');
    if (priceBox) {
      priceBox.innerHTML =
        '<strong>' + size.price + ' ₽</strong>' +
        (size.oldPrice ? ('<span>' + size.oldPrice + ' ₽</span>') : '');
    }

    // Размеры
    var sizeRow = document.getElementById('bento-size-row');
    var showSizes = !st.demoHideSizes && prod.sizes && prod.sizes.length > 1;
    if (sizeRow) {
      sizeRow.classList.toggle('hidden', !showSizes);
      if (showSizes) {
        sizeRow.innerHTML = prod.sizes.map(function(sz) {
          var active = sz.key === st.currentSizeKey;
          return (
            '<button type="button" class="bento-size-pill' + (active ? ' active' : '') + '" data-bento-size="' + self.esc(sz.key) + '">' +
              '<div>' +
                '<div class="bento-sz-l">' + self.esc(sz.label) + '</div>' +
                (st.demoHideWeight ? '' : ('<div class="bento-sz-w">' + self.esc(sz.weight) + '</div>')) +
              '</div>' +
              '<div class="bento-sz-p">' + sz.price + ' ₽</div>' +
            '</button>'
          );
        }).join('');

        var sBtns = sizeRow.querySelectorAll('[data-bento-size]');
        for (var sb = 0; sb < sBtns.length; sb++) {
          sBtns[sb].addEventListener('click', function() {
            st.currentSizeKey = this.getAttribute('data-bento-size');
            cardApi.render();
          });
        }
      }
    }

    // Убрать из состава (1-тап чипы)
    var remSec = document.getElementById('bento-rem-section');
    var hasRem = !st.demoHideRemovable && prod.removable && prod.removable.length > 0;
    if (remSec) {
      if (!hasRem) {
        remSec.innerHTML = '';
      } else {
        var remChips = prod.removable.map(function(ing) {
          var isOff = !!(st.removedIngs && st.removedIngs[ing]);
          return (
            '<button type="button" class="bento-rem-chip' + (isOff ? ' off' : '') + '" data-bento-rem="' + self.esc(ing) + '">' +
              '<span>' + self.esc(ing) + '</span>' +
              '<span>' + (isOff ? '✕' : '✓') + '</span>' +
            '</button>'
          );
        }).join('');
        remSec.innerHTML =
          '<div class="bento-sec-head">' +
            '<div class="bento-sec-title">Убрать из состава</div>' +
            '<div class="bento-sec-sub">1 нажатие</div>' +
          '</div>' +
          '<div class="bento-rem-row" style="margin-top:8px;">' + remChips + '</div>';

        var rBtns = remSec.querySelectorAll('[data-bento-rem]');
        for (var rb = 0; rb < rBtns.length; rb++) {
          rBtns[rb].addEventListener('click', function() {
            var ingName = this.getAttribute('data-bento-rem');
            st.removedIngs[ingName] = !st.removedIngs[ingName];
            self.render(prod, size);
          });
        }
      }
    }

    // Добавки (Bento-сетка 2×N, с компактным фильтром групп если групп > 1)
    var modsSec = document.getElementById('bento-mods-section');
    var hasMods = !st.demoHideModifiers && !!prod.modGroupKey;
    var modsSum = 0;
    var modsCount = 0;

    if (modsSec) {
      if (!hasMods) {
        modsSec.innerHTML = hasRem ? '' : '<div class="bento-empty">Фирменная подача без доп. настроек — добавьте нужное количество внизу.</div>';
      } else {
        var groups = (window.KioskData && window.KioskData.MODIFIER_GROUPS && window.KioskData.MODIFIER_GROUPS[prod.modGroupKey]) || [];
        var allItems = [];
        groups.forEach(function(g) {
          (g.items || []).forEach(function(m) {
            allItems.push({ group: g, item: m });
            var q = (st.selectedMods && st.selectedMods[m.id]) || 0;
            if (q > 0) {
              modsCount += q;
              modsSum += m.price * q;
            }
          });
        });

        var activeGrp = st.bentoActiveGroup || 'all';
        var pillsHtml = '';
        if (groups.length > 1) {
          pillsHtml = '<div class="bento-grp-pills">' +
            '<button type="button" class="bento-grp-pill' + (activeGrp === 'all' ? ' active' : '') + '" data-bento-grp="all">Все (' + allItems.length + ')</button>' +
            groups.map(function(g) {
              return '<button type="button" class="bento-grp-pill' + (activeGrp === g.id ? ' active' : '') + '" data-bento-grp="' + self.esc(g.id) + '">' + self.esc(g.name) + ' (' + (g.items || []).length + ')</button>';
            }).join('') +
          '</div>';
        }

        var visible = allItems.filter(function(entry) {
          return activeGrp === 'all' || entry.group.id === activeGrp;
        });

        var inlineMap = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
        var cardsHtml = visible.map(function(entry) {
          var m = entry.item;
          var qty = (st.selectedMods && st.selectedMods[m.id]) || 0;
          var customMod = st.customModPhotos && st.customModPhotos[m.id];
          var modImgSrc = (customMod && customMod.dataUrl) || inlineMap[m.id] || m.img || '';
          var fbSvg = cardApi.getModAlphaSVG ? cardApi.getModAlphaSVG(m) : m.icon;
          var artHtml = modImgSrc
            ? ('<img src="' + modImgSrc + '" alt="' + self.esc(m.name) + '" onerror="this.classList.add(\'hidden\');if(this.nextElementSibling)this.nextElementSibling.classList.remove(\'hidden\');" /><span class="hidden">' + fbSvg + '</span>')
            : fbSvg;

          var rightCtrl = qty > 0
            ? ('<div class="bento-card-stepper">' +
                 '<button type="button" class="bc-dec" data-mod-id="' + self.esc(m.id) + '">−</button>' +
                 '<span>' + qty + '</span>' +
                 '<button type="button" class="bc-inc" data-mod-id="' + self.esc(m.id) + '">+</button>' +
               '</div>')
            : '<div class="bento-card-check">+</div>';

          return (
            '<div class="bento-mod-card' + (qty > 0 ? ' active' : '') + '" data-bento-mod="' + self.esc(m.id) + '">' +
              '<div class="bento-card-top">' +
                '<div class="bento-card-well">' + artHtml + '</div>' +
                rightCtrl +
              '</div>' +
              '<div>' +
                '<div class="bento-card-name">' + self.esc(m.name) + '</div>' +
                '<div class="bento-card-price">+' + m.price + ' ₽' + (qty > 0 ? (' · ×' + qty) : '') + '</div>' +
              '</div>' +
            '</div>'
          );
        }).join('');

        modsSec.innerHTML =
          '<div class="bento-sec-head" style="margin-top:4px;">' +
            '<div class="bento-sec-title">Популярные добавки</div>' +
            '<div class="bento-sec-sub">' + (modsCount > 0 ? ('Выбрано: ' + modsCount + ' · +' + modsSum + ' ₽') : 'Выберите в 1 касание') + '</div>' +
          '</div>' +
          pillsHtml +
          '<div class="bento-grid-2" style="margin-top:6px;">' + cardsHtml + '</div>';

        var gBtns = modsSec.querySelectorAll('[data-bento-grp]');
        for (var gb = 0; gb < gBtns.length; gb++) {
          gBtns[gb].addEventListener('click', function() {
            st.bentoActiveGroup = this.getAttribute('data-bento-grp');
            self.render(prod, size);
          });
        }

        var mCards = modsSec.querySelectorAll('[data-bento-mod]');
        for (var mc = 0; mc < mCards.length; mc++) {
          mCards[mc].addEventListener('click', function(ev) {
            var target = ev.target;
            var mid = this.getAttribute('data-bento-mod');
            var cur = (st.selectedMods && st.selectedMods[mid]) || 0;
            if (target && target.classList.contains('bc-dec')) {
              ev.stopPropagation();
              cardApi.setModQty(mid, cur - 1);
              return;
            }
            if (target && target.classList.contains('bc-inc')) {
              ev.stopPropagation();
              cardApi.setModQty(mid, cur + 1);
              return;
            }
            cardApi.setModQty(mid, cur > 0 ? cur + 1 : 1);
          });
        }
      }
    }

    // Нижний белый бар
    this.renderBottomBar(prod, size, isEditing);
  },

  renderBottomBar: function(prod, size, isEditing) {
    var st = window.Kiosk.state || {};
    var cardApi = window.Kiosk.card;
    var modsSum = 0;
    if (!st.demoHideModifiers) {
      Object.keys(st.selectedMods || {}).forEach(function(id) {
        var m = cardApi.findModifierById(prod, id);
        if (m) modsSum += m.price * (st.selectedMods[id] || 0);
      });
    }
    var qtyWrap = document.getElementById('bento-qty-wrap');
    if (qtyWrap) qtyWrap.classList.toggle('hidden', !!st.demoHideQty);
    if (st.demoHideQty) st.cardQty = 1;
    var qtyVal = document.getElementById('bento-qty-val');
    if (qtyVal) qtyVal.textContent = st.cardQty;

    var total = (size.price + modsSum) * st.cardQty;
    var labelEl = document.getElementById('bento-add-label');
    if (labelEl) labelEl.textContent = isEditing ? 'Сохранить изменения' : 'В корзину';
    var totalEl = document.getElementById('bento-add-total');
    if (totalEl) totalEl.textContent = total + ' ₽ →';
  },

  bindEvents: function(container) {
    var st = window.Kiosk.state || {};
    var cardApi = window.Kiosk.card;

    var backBtn = container.querySelector('#bento-back-btn');
    if (backBtn) {
      backBtn.addEventListener('click', function() {
        if (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0) {
          st.editingCartIndex = null;
          window.Kiosk.router.go('cart');
        } else {
          window.Kiosk.router.go('catalog');
        }
      });
    }

    var segBtns = container.querySelectorAll('[data-tpl-switch]');
    for (var i = 0; i < segBtns.length; i++) {
      segBtns[i].addEventListener('click', function() {
        cardApi.setCardLayout(this.getAttribute('data-tpl-switch'));
      });
    }

    var bKcalBtn = container.querySelector('#bento-kcal-pill');
    if (bKcalBtn) {
      bKcalBtn.addEventListener('click', function() {
        if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.togglePopover) {
          window.Kiosk.kbzhu.togglePopover();
        }
      });
    }

    var mediaBtn = container.querySelector('#bento-media-btn');
    if (mediaBtn) {
      mediaBtn.addEventListener('click', function() {
        st.mediaMode = (st.mediaMode === 'photo') ? 'video' : 'photo';
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        cardApi.syncMediaModeButtons();
        cardApi.render();
        if (window.Kiosk.catalog) {
          window.Kiosk.catalog.syncMediaBtn();
          window.Kiosk.catalog.renderCatalogContent();
        }
        if (window.Kiosk.showToast) {
          window.Kiosk.showToast(st.mediaMode === 'photo' ? '🖼 Режим: Фото блюда' : '🎬 Режим: Видеолуп блюда');
        }
      });
    }

    var qm = container.querySelector('#bento-qty-minus');
    var qp = container.querySelector('#bento-qty-plus');
    if (qm) {
      qm.addEventListener('click', function() {
        if (st.cardQty > 1) {
          st.cardQty--;
          var prod = window.Kiosk.getProduct(st.currentItemId);
          window.Kiosk.cardBento.renderBottomBar(prod, cardApi.getCurrentSize(prod), typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0);
        }
      });
    }
    if (qp) {
      qp.addEventListener('click', function() {
        if (st.cardQty < 20) {
          st.cardQty++;
          var prod = window.Kiosk.getProduct(st.currentItemId);
          window.Kiosk.cardBento.renderBottomBar(prod, cardApi.getCurrentSize(prod), typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0);
        }
      });
    }

    var addBtn = container.querySelector('#bento-add-btn');
    if (addBtn) {
      addBtn.addEventListener('click', function() {
        var hero = document.getElementById('bento-hero-card') || addBtn;
        cardApi.addCurrentItemToCart(hero);
      });
    }

    var heroEl = container.querySelector('#bento-hero-card');
    if (heroEl) {
      heroEl.addEventListener('dragover', function(e) { e.preventDefault(); heroEl.classList.add('drag-over'); });
      heroEl.addEventListener('dragleave', function() { heroEl.classList.remove('drag-over'); });
      heroEl.addEventListener('drop', function(e) {
        e.preventDefault();
        heroEl.classList.remove('drag-over');
        var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
        if (!file) return;
        if (file.type.indexOf('video/') === 0) {
          cardApi.loadCardVideoFile(st.currentItemId, file);
        } else if (file.type.indexOf('image/') === 0) {
          cardApi.loadPhotoFile(st.currentItemId, st.currentSizeKey, file);
        }
      });
    }
  }
};
