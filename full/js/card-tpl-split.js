window.Kiosk = window.Kiosk || {};

window.Kiosk.cardSplit = {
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

  getCategoryLabel: function(catId) {
    var cats = (window.KioskData && window.KioskData.CATEGORIES) || [];
    for (var i = 0; i < cats.length; i++) {
      if (cats[i].id === catId) return cats[i].name;
    }
    return 'Меню';
  },

  getGroupIcon: function(groupId) {
    var map = {
      veg: '🌶',
      cheese: '🧀',
      meat: '🥩',
      sauces: '🥫',
      patty: '🍔',
      top: '🍕',
      dip: '🥣',
      ice: '🧊'
    };
    return map[groupId] || '➕';
  },

  getShortGroupName: function(name) {
    if (!name) return 'Добавки';
    var parts = name.split(' и ');
    return parts[0].length <= 13 ? parts[0] : name;
  },

  getTagLabel: function(tag) {
    var map = {
      hit: '🔥 Хит',
      new: '✨ Новинка',
      nopork: '🍗 Без свинины',
      spicy: '🌶 Острое',
      deal: '💰 Выгодно'
    };
    return map[tag] || tag;
  },

  buildDOM: function(container) {
    if (!container) return;
    container.innerHTML =
      '<div class="split-topbar">' +
        '<button type="button" class="split-pill-btn" id="split-back-btn">← В меню</button>' +
        '<div class="tpl-layout-seg" title="Переключить шаблон карточки товара">' +
          '<button type="button" class="tpl-seg-btn" data-tpl-switch="glass">🪟 Стекло</button>' +
          '<button type="button" class="tpl-seg-btn active" data-tpl-switch="split">📰 Сплит</button>' +
          '<button type="button" class="tpl-seg-btn" data-tpl-switch="bento">🧩 Bento</button>' +
        '</div>' +
        '<div class="split-topbar-right">' +
          '<button type="button" class="split-pill-btn media-video-on" id="split-media-btn">🎬 Видео</button>' +
          '<div class="split-info-pill" id="split-kcal-pill">490 г · 680 ккал</div>' +
        '</div>' +
      '</div>' +

      '<div class="split-hero">' +
        '<div class="split-podium" id="split-podium">' +
          '<span class="xray-tag" style="top:16px; right:16px; background:#2563EB;">ПОДИУМ МЕДИА (без шторки)</span>' +
          '<video id="split-photo-video" class="split-podium-video hidden" autoplay muted loop playsinline preload="auto"></video>' +
          '<div class="split-podium-shadow"></div>' +
          '<div class="split-podium-inner" id="split-podium-inner">' +
            '<img id="split-photo-img" class="hidden" alt="Фото блюда" />' +
            '<div class="split-podium-svg" id="split-photo-svg"></div>' +
          '</div>' +
          '<canvas id="split-steam-canvas" class="split-steam-canvas hidden" width="604" height="540"></canvas>' +
          '<div class="split-podium-badges" id="split-podium-badges"></div>' +
          '<div class="split-podium-foot">' +
            '<div class="split-scale-chip" id="split-scale-chip">Размер XL</div>' +
            '<div class="split-video-chip hidden" id="split-video-chip">▶ Видеолуп</div>' +
          '</div>' +
        '</div>' +

        '<div class="split-info-col">' +
          '<div class="split-info-head">' +
            '<div class="split-eyebrow" id="split-eyebrow">ХИТЫ И АКЦИИ</div>' +
            '<h1 class="split-title" id="split-title">Грибная Шаурма</h1>' +
            '<p class="split-desc" id="split-desc"></p>' +
            '<div class="split-price-row" id="split-price-row"></div>' +
            '<div id="split-kbzhu-slot"></div>' +
          '</div>' +
          '<div class="split-size-tower" id="split-size-tower"></div>' +
          '<div class="split-no-size-card hidden" id="split-no-size-card"></div>' +
        '</div>' +
      '</div>' +

      '<div class="split-workspace" id="split-workspace">' +
        '<span class="xray-tag" style="top:12px; right:16px; background:#10B981;">СПЛИТ: Рельса категорий + Строки</span>' +
        '<aside class="split-rail" id="split-rail"></aside>' +
        '<div class="split-pane" id="split-pane"></div>' +
      '</div>' +

      '<div class="split-island-dock" id="split-island-dock">' +
        '<span class="xray-tag" style="top:-18px; left:24px; background:#EC4899;">ПАРЯЩИЙ ОСТРОВ ЗАКАЗА</span>' +
        '<div class="split-island-chips" id="split-island-chips"></div>' +
        '<div class="split-island-actions">' +
          '<div class="split-qty-stepper" id="split-qty-stepper">' +
            '<button type="button" id="split-qty-minus">−</button>' +
            '<span id="split-qty-val">1</span>' +
            '<button type="button" id="split-qty-plus">+</button>' +
          '</div>' +
          '<button type="button" class="split-cta-btn" id="split-add-btn">' +
            '<span id="split-add-label">Добавить в заказ</span>' +
            '<span id="split-add-total">349 ₽</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    this.bindEvents(container);
  },

  pauseVideo: function() {
    var vidEl = document.getElementById('split-photo-video');
    if (vidEl) {
      try { vidEl.pause(); } catch (e) {}
    }
    if (this._steamRafId) {
      cancelAnimationFrame(this._steamRafId);
      this._steamRafId = null;
    }
  },

  getAvailableTabs: function(prod) {
    var st = window.Kiosk.state || {};
    var tabs = [];
    var hasRem = !st.demoHideRemovable && prod.removable && prod.removable.length > 0;
    var hasMods = !st.demoHideModifiers && !!prod.modGroupKey;

    if (hasRem) {
      var remCount = 0;
      prod.removable.forEach(function(ing) {
        if (st.removedIngs && st.removedIngs[ing]) remCount++;
      });
      tabs.push({
        id: '__removable__',
        type: 'removable',
        icon: '🥗',
        label: 'В составе',
        fullTitle: 'В составе блюда',
        badge: remCount > 0 ? ('−' + remCount) : '',
        badgeType: 'minus'
      });
    }

    if (hasMods) {
      var groups = (window.KioskData && window.KioskData.MODIFIER_GROUPS && window.KioskData.MODIFIER_GROUPS[prod.modGroupKey]) || [];
      for (var g = 0; g < groups.length; g++) {
        var grp = groups[g];
        var cnt = 0;
        (grp.items || []).forEach(function(m) {
          cnt += (st.selectedMods && st.selectedMods[m.id]) || 0;
        });
        tabs.push({
          id: grp.id,
          type: 'group',
          icon: this.getGroupIcon(grp.id),
          label: this.getShortGroupName(grp.name),
          fullTitle: grp.name,
          badge: cnt > 0 ? ('+' + cnt) : '',
          badgeType: 'plus',
          group: grp
        });
      }
    }

    if (hasRem || hasMods) {
      var totalChanges = 0;
      if (hasRem) {
        prod.removable.forEach(function(ing) {
          if (st.removedIngs && st.removedIngs[ing]) totalChanges++;
        });
      }
      if (hasMods) {
        Object.keys(st.selectedMods || {}).forEach(function(mid) {
          totalChanges += st.selectedMods[mid] || 0;
        });
      }
      tabs.push({
        id: '__summary__',
        type: 'summary',
        icon: '📋',
        label: 'Сводка',
        fullTitle: 'Ваш выбор по блюду',
        badge: totalChanges > 0 ? String(totalChanges) : '',
        badgeType: 'summary'
      });
    }

    return tabs;
  },

  startSteamLoop: function() {
    var self = this;
    var canvas = document.getElementById('split-steam-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!self._steamPuffs) {
      self._steamPuffs = [];
      for (var i = 0; i < 20; i++) {
        self._steamPuffs.push({
          x: 190 + Math.random() * 230,
          y: 230 + Math.random() * 170,
          r: 18 + Math.random() * 34,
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
      if (canvas.classList.contains('hidden') || !cardEl || !cardEl.classList.contains('layout-split')) {
        self._steamRafId = null;
        return;
      }
      if (st.screen && st.screen !== 'card') {
        self._steamRafId = requestAnimationFrame(tick);
        return;
      }
      ctx.clearRect(0, 0, 604, 540);
      for (var i = 0; i < self._steamPuffs.length; i++) {
        var p = self._steamPuffs[i];
        p.life += 0.0055;
        p.phase += 0.022;
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.phase) * 0.35;
        if (p.life >= 1 || p.y < 40) {
          p.x = 195 + Math.random() * 220;
          p.y = 330 + Math.random() * 90;
          p.r = 18 + Math.random() * 32;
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

  renderPodiumMedia: function(prod, size) {
    var self = this;
    var st = window.Kiosk.state || {};
    var podium = document.getElementById('split-podium');
    var vidEl = document.getElementById('split-photo-video');
    var inner = document.getElementById('split-podium-inner');
    var imgEl = document.getElementById('split-photo-img');
    var svgEl = document.getElementById('split-photo-svg');
    var steamCanvas = document.getElementById('split-steam-canvas');
    var scaleChip = document.getElementById('split-scale-chip');
    var vidChip = document.getElementById('split-video-chip');
    if (!podium || !inner || !imgEl || !svgEl) return;

    var customVids = st.customCardVideos || {};
    var customVidObj = customVids[prod.id] || (prod.featured ? customVids['*'] : null);
    var rawVideoSrc = (customVidObj && customVidObj.url) || prod.video || '';
    var videoSrc = (st.mediaMode === 'photo') ? '' : rawVideoSrc;

    var showStatic = function() {
      podium.classList.remove('mode-video');
      if (vidChip) vidChip.classList.add('hidden');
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

      var useBg = !exactCustom && !fallbackCustom && (st.photoMode === 'jpg') && !!size.imgBg;
      podium.classList.toggle('mode-jpg', useBg);

      // Пар только на тёмном PNG-подиуме и только для горячих блюд (без тумана поверх JPG/видео)
      var steamMode = st.steamMode || 'hot';
      var isHot = window.Kiosk.isHotDish ? window.Kiosk.isHotDish(prod) : true;
      var wantSteam = !useBg && steamMode !== 'off' && (steamMode === 'all' || isHot);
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
        if (scaleChip) scaleChip.textContent = 'Размер ' + size.key + ' · Фото';
      } else if (fallbackCustom) {
        var fScaleFb = scaleVal * userScale;
        inner.style.transform = 'translateY(' + userY + 'px) scale(' + fScaleFb.toFixed(3) + ')';
        imgEl.onload = null;
        imgEl.onerror = null;
        imgEl.src = fallbackCustom.dataUrl;
        imgEl.classList.remove('hidden');
        svgEl.classList.add('hidden');
        if (scaleChip) scaleChip.textContent = 'Размер ' + size.key + ' · ×' + fScaleFb.toFixed(2);
      } else {
        var rawSrc = useBg ? size.imgBg : size.img;
        var activeSrc = useBg ? rawSrc : self.resolveInlineAsset(rawSrc);
        var fScaleDef = (useBg ? 1.0 : scaleVal) * userScale;
        inner.style.transform = 'translateY(' + userY + 'px) scale(' + fScaleDef.toFixed(3) + ')';
        if (scaleChip) {
          scaleChip.textContent = useBg
            ? ('Размер ' + size.key + ' · JPG')
            : ('Размер ' + size.key + ' · Подиум без шторки');
        }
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
        podium.classList.remove('mode-jpg');
        podium.classList.add('mode-video');
        vidEl.classList.remove('hidden');
        inner.classList.add('hidden');
        if (steamCanvas) steamCanvas.classList.add('hidden');
        if (vidChip) vidChip.classList.remove('hidden');
        if (scaleChip) scaleChip.textContent = 'Размер ' + size.key + ' · 🎬 Видео';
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
    var container = document.getElementById('card-view-split');
    if (!container) return;

    if (!container.querySelector('.split-topbar')) {
      this.buildDOM(container);
    }

    if (this._lastItemId !== prod.id) {
      this._lastItemId = prod.id;
      st.splitActiveTab = null;
    }

    var isEditing = (typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0 && st.cart && st.cart[st.editingCartIndex]);

    var backBtn = document.getElementById('split-back-btn');
    if (backBtn) backBtn.textContent = isEditing ? '← В корзину' : '← В меню';

    var segBtns = container.querySelectorAll('[data-tpl-switch]');
    for (var s = 0; s < segBtns.length; s++) {
      segBtns[s].classList.toggle('active', segBtns[s].getAttribute('data-tpl-switch') === 'split');
    }

    var customVids = st.customCardVideos || {};
    var hasVidForProd = !!((customVids[prod.id] && customVids[prod.id].url) || (prod.featured && customVids['*'] && customVids['*'].url) || prod.video);
    var isVideoActive = hasVidForProd && (st.mediaMode !== 'photo');
    var mediaBtn = document.getElementById('split-media-btn');
    if (mediaBtn) {
      mediaBtn.classList.toggle('hidden', !hasVidForProd);
      mediaBtn.classList.toggle('media-video-on', isVideoActive);
      mediaBtn.textContent = isVideoActive ? '🎬 Видео' : '🎬 Вернуть видео';
    }

    var kcalPill = document.getElementById('split-kcal-pill');
    if (kcalPill) {
      if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.formatTopPillText) {
        kcalPill.textContent = window.Kiosk.kbzhu.formatTopPillText(prod, size, 'split');
      } else {
        kcalPill.textContent = 'КБЖУ ▾';
      }
      kcalPill.title = 'Нажмите, чтобы открыть таблицу КБЖУ (100 г / на всё блюдо)';
    }

    this.renderPodiumMedia(prod, size);

    var badgesWrap = document.getElementById('split-podium-badges');
    if (badgesWrap) {
      var bHtml = '';
      if (isEditing) bHtml += '<span class="split-badge-tag edit">✏️ Правка</span>';
      (prod.badges || []).forEach(function(b) {
        bHtml += '<span class="split-badge-tag' + (b.type === 'new' ? ' new' : '') + '">' + self.esc(b.text) + '</span>';
      });
      badgesWrap.innerHTML = bHtml;
    }

    var eyebrow = document.getElementById('split-eyebrow');
    if (eyebrow) eyebrow.textContent = this.getCategoryLabel(prod.category);

    var titleEl = document.getElementById('split-title');
    if (titleEl) titleEl.textContent = prod.name;

    var descEl = document.getElementById('split-desc');
    if (descEl) descEl.textContent = prod.desc || '';

    var priceRow = document.getElementById('split-price-row');
    if (priceRow) {
      var disc = (size.oldPrice && size.oldPrice > size.price) ? Math.round((1 - size.price / size.oldPrice) * 100) : 0;
      priceRow.innerHTML =
        '<span class="split-price-now">' + size.price + ' ₽</span>' +
        (size.oldPrice ? ('<span class="split-price-old">' + size.oldPrice + ' ₽</span>') : '') +
        (disc > 0 ? ('<span class="split-disc-pill">−' + disc + '%</span>') : '');
    }

    var kbzhuSlot = document.getElementById('split-kbzhu-slot');
    if (kbzhuSlot && window.Kiosk.kbzhu && window.Kiosk.kbzhu.renderInlineStripHtml) {
      kbzhuSlot.innerHTML = window.Kiosk.kbzhu.renderInlineStripHtml(prod, size, 'split');
      var stripBtn = kbzhuSlot.querySelector('#split-kbzhu-strip');
      if (stripBtn) {
        stripBtn.addEventListener('click', function() {
          window.Kiosk.kbzhu.togglePopover();
        });
      }
    }

    var sizeTower = document.getElementById('split-size-tower');
    var noSizeCard = document.getElementById('split-no-size-card');
    var showSizes = !st.demoHideSizes && prod.sizes && prod.sizes.length > 1;

    if (showSizes && sizeTower) {
      sizeTower.classList.remove('hidden');
      if (noSizeCard) noSizeCard.classList.add('hidden');
      var customForItem = (st.customPhotos && st.customPhotos[prod.id]) || {};
      var towerHtml = '<div class="split-size-tower-label">Выберите размер</div>';
      prod.sizes.forEach(function(sz) {
        var active = sz.key === st.currentSizeKey;
        var inlineSizeSrc = self.resolveInlineAsset(sz.sizeImg || sz.img || '');
        var alphaSrc = (customForItem[sz.key] && customForItem[sz.key].dataUrl) || inlineSizeSrc;
        var fbSvg = cardApi.getSizeArtSVG ? cardApi.getSizeArtSVG(prod.svgType, sz.scale) : '';
        var thumbInner = alphaSrc
          ? ('<img src="' + alphaSrc + '" alt="' + self.esc(sz.label) + '" onerror="this.classList.add(\'hidden\');if(this.nextElementSibling)this.nextElementSibling.classList.remove(\'hidden\');" /><span class="hidden">' + fbSvg + '</span>')
          : fbSvg;

        towerHtml +=
          '<button type="button" class="split-size-item' + (active ? ' active' : '') + '" data-split-size="' + self.esc(sz.key) + '">' +
            '<div class="split-size-thumb">' + thumbInner + '</div>' +
            '<div class="split-size-meta">' +
              '<span class="split-size-name">' + self.esc(sz.label) + '</span>' +
              (st.demoHideWeight ? '' : ('<span class="split-size-weight">' + self.esc(sz.weight) + ' · ' + self.esc(sz.kcal) + '</span>')) +
            '</div>' +
            '<div class="split-size-right">' +
              '<span class="split-size-price">' + sz.price + ' ₽</span>' +
              '<span class="split-size-radio">' + (active ? '✓' : '') + '</span>' +
            '</div>' +
          '</button>';
      });
      sizeTower.innerHTML = towerHtml;

      var sizeBtns = sizeTower.querySelectorAll('[data-split-size]');
      for (var sb = 0; sb < sizeBtns.length; sb++) {
        sizeBtns[sb].addEventListener('click', function() {
          st.currentSizeKey = this.getAttribute('data-split-size');
          cardApi.render();
        });
      }
    } else {
      if (sizeTower) sizeTower.classList.add('hidden');
      if (noSizeCard) {
        noSizeCard.classList.remove('hidden');
        var tagsHtml = (prod.tags || []).map(function(t) {
          return '<span class="split-tag-chip">' + self.getTagLabel(t) + '</span>';
        }).join('');
        noSizeCard.innerHTML =
          '<div class="split-no-size-title">О блюде</div>' +
          '<div class="split-tags-wrap">' +
            (st.demoHideWeight ? '' : ('<span class="split-tag-chip">⚖️ ' + self.esc(size.weight) + '</span>')) +
            '<span class="split-tag-chip">🔥 ' + self.esc(size.kcal) + '</span>' +
            tagsHtml +
          '</div>';
      }
    }

    var tabs = this.getAvailableTabs(prod);
    var railEl = document.getElementById('split-rail');
    var paneEl = document.getElementById('split-pane');

    if (!tabs.length) {
      if (railEl) railEl.classList.add('hidden');
      if (paneEl) {
        paneEl.innerHTML =
          '<div class="split-empty-state">' +
            '<div class="split-empty-ico">🍽</div>' +
            '<div class="split-empty-title">Фирменная подача без доп. настроек</div>' +
            '<div class="split-empty-sub">Блюдо готовится строго по рецепту шеф-повара. Выберите количество и добавьте в заказ.</div>' +
          '</div>';
      }
    } else {
      if (railEl) railEl.classList.remove('hidden');
      var activeTabObj = null;
      for (var t = 0; t < tabs.length; t++) {
        if (tabs[t].id === st.splitActiveTab) {
          activeTabObj = tabs[t];
          break;
        }
      }
      if (!activeTabObj) {
        activeTabObj = tabs[0];
        st.splitActiveTab = activeTabObj.id;
      }

      if (railEl) {
        railEl.innerHTML = tabs.map(function(tab) {
          var isAct = tab.id === activeTabObj.id;
          var badgeHtml = tab.badge
            ? ('<span class="split-rail-badge ' + (tab.badgeType || '') + '">' + self.esc(tab.badge) + '</span>')
            : '';
          return (
            '<button type="button" class="split-rail-btn' + (isAct ? ' active' : '') + '" data-split-rail="' + self.esc(tab.id) + '">' +
              badgeHtml +
              '<span class="split-rail-ico">' + tab.icon + '</span>' +
              '<span class="split-rail-name">' + self.esc(tab.label) + '</span>' +
            '</button>'
          );
        }).join('');

        var railBtns = railEl.querySelectorAll('[data-split-rail]');
        for (var rb = 0; rb < railBtns.length; rb++) {
          railBtns[rb].addEventListener('click', function() {
            st.splitActiveTab = this.getAttribute('data-split-rail');
            self.render(prod, cardApi.getCurrentSize(prod));
          });
        }
      }

      this.renderPane(paneEl, prod, size, activeTabObj);
    }

    this.renderIslandDock(prod, size, isEditing);
  },

  renderPane: function(paneEl, prod, size, tab) {
    if (!paneEl || !tab) return;
    var self = this;
    var st = window.Kiosk.state || {};
    var cardApi = window.Kiosk.card;

    if (tab.type === 'removable') {
      var anyRemoved = prod.removable.some(function(ing) { return !!(st.removedIngs && st.removedIngs[ing]); });
      var rowsHtml = prod.removable.map(function(ing) {
        var isRem = !!(st.removedIngs && st.removedIngs[ing]);
        return (
          '<div class="split-row' + (isRem ? ' removed' : '') + '" data-split-rem="' + self.esc(ing) + '">' +
            '<div class="split-row-thumb">' + cardApi.getRemovableArtHTML(ing) + '</div>' +
            '<div class="split-row-body">' +
              '<div class="split-row-name">' + self.esc(ing) + '</div>' +
              '<div class="split-row-meta ' + (isRem ? 'rem' : 'ok') + '">' +
                (isRem ? 'Убрано из рецепта' : 'Включено в блюдо') +
              '</div>' +
            '</div>' +
            '<div class="split-switch">' + (isRem ? '✕ Нет' : '✓ Есть') + '</div>' +
          '</div>'
        );
      }).join('');

      paneEl.innerHTML =
        '<div class="split-pane-head">' +
          '<div>' +
            '<h2 class="split-pane-title">' + tab.icon + ' В составе блюда</h2>' +
            '<div class="split-pane-sub">Нажмите на строку, чтобы убрать или вернуть ингредиент</div>' +
          '</div>' +
          (anyRemoved ? '<button type="button" class="split-pane-action" id="split-restore-all-btn">Вернуть все</button>' : '') +
        '</div>' +
        '<div class="split-pane-list scroll-y">' + rowsHtml + '</div>';

      var restoreBtn = paneEl.querySelector('#split-restore-all-btn');
      if (restoreBtn) {
        restoreBtn.addEventListener('click', function() {
          st.removedIngs = {};
          self.render(prod, size);
        });
      }
      var remRows = paneEl.querySelectorAll('[data-split-rem]');
      for (var r = 0; r < remRows.length; r++) {
        remRows[r].addEventListener('click', function() {
          var ingName = this.getAttribute('data-split-rem');
          st.removedIngs[ingName] = !st.removedIngs[ingName];
          self.render(prod, size);
        });
      }
      return;
    }

    if (tab.type === 'group' && tab.group) {
      var items = tab.group.items || [];
      var hasSelInGrp = items.some(function(m) { return ((st.selectedMods && st.selectedMods[m.id]) || 0) > 0; });
      var inlineMap = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};

      var modRowsHtml = items.map(function(m) {
        var qty = (st.selectedMods && st.selectedMods[m.id]) || 0;
        var customMod = st.customModPhotos && st.customModPhotos[m.id];
        var modImgSrc = (customMod && customMod.dataUrl) || inlineMap[m.id] || m.img || '';
        var fbSvg = cardApi.getModAlphaSVG ? cardApi.getModAlphaSVG(m) : m.icon;
        var artHtml = modImgSrc
          ? ('<img src="' + modImgSrc + '" alt="' + self.esc(m.name) + '" onerror="this.classList.add(\'hidden\');if(this.nextElementSibling)this.nextElementSibling.classList.remove(\'hidden\');" /><span class="hidden">' + fbSvg + '</span>')
          : fbSvg;

        var rightCtrl = qty > 0
          ? ('<div class="split-row-stepper">' +
               '<button type="button" class="sr-dec" data-mod-id="' + self.esc(m.id) + '">−</button>' +
               '<span>' + qty + '</span>' +
               '<button type="button" class="sr-inc" data-mod-id="' + self.esc(m.id) + '">+</button>' +
             '</div>')
          : ('<button type="button" class="split-add-pill" data-mod-add="' + self.esc(m.id) + '">+ Добавить</button>');

        return (
          '<div class="split-row' + (qty > 0 ? ' selected' : '') + '" data-split-mod-row="' + self.esc(m.id) + '">' +
            '<div class="split-row-thumb">' + artHtml + '</div>' +
            '<div class="split-row-body">' +
              '<div class="split-row-name">' + self.esc(m.name) + '</div>' +
              '<div class="split-row-meta">+' + m.price + ' ₽' + (qty > 1 ? (' · всего +' + (m.price * qty) + ' ₽') : '') + '</div>' +
            '</div>' +
            rightCtrl +
          '</div>'
        );
      }).join('');

      var isCoffee = prod.category === 'coffee';
      var tipHtml = isCoffee
        ? ('<div class="split-tip-card coffee-gift" id="split-tip-summary">' +
             '<span style="font-size:17px; font-weight:700; color:#166534;">☕ Кофейный абонемент: <strong>' + ((st.loyalty && st.loyalty.coffeeStamps) || 4) + ' из 5 штампов</strong> — 6-й кофе за 1 ₽</span>' +
             '<span style="padding:5px 12px; border-radius:99px; background:#16A34A; color:#FFF; font-size:15px; font-weight:900;">5+1</span>' +
           '</div>')
        : '';

      paneEl.innerHTML =
        '<div class="split-pane-head">' +
          '<div>' +
            '<h2 class="split-pane-title">' + tab.icon + ' ' + self.esc(tab.fullTitle) + '</h2>' +
            '<div class="split-pane-sub">Касание строки добавляет порцию · до 5 шт.</div>' +
          '</div>' +
          (hasSelInGrp ? '<button type="button" class="split-pane-action" id="split-clear-grp-btn">Очистить группу</button>' : '') +
        '</div>' +
        '<div class="split-pane-list scroll-y">' + modRowsHtml + '</div>' +
        tipHtml;

      var clearGrpBtn = paneEl.querySelector('#split-clear-grp-btn');
      if (clearGrpBtn) {
        clearGrpBtn.addEventListener('click', function() {
          items.forEach(function(m) {
            delete st.selectedMods[m.id];
            st.selectedModsOrder = (st.selectedModsOrder || []).filter(function(id) { return id !== m.id; });
          });
          self.render(prod, size);
        });
      }

      var modRows = paneEl.querySelectorAll('[data-split-mod-row]');
      for (var mr = 0; mr < modRows.length; mr++) {
        modRows[mr].addEventListener('click', function(ev) {
          var target = ev.target;
          var mid = this.getAttribute('data-split-mod-row');
          var cur = (st.selectedMods && st.selectedMods[mid]) || 0;
          if (target && target.classList.contains('sr-dec')) {
            ev.stopPropagation();
            cardApi.setModQty(mid, cur - 1);
            return;
          }
          if (target && target.classList.contains('sr-inc')) {
            ev.stopPropagation();
            cardApi.setModQty(mid, cur + 1);
            return;
          }
          cardApi.setModQty(mid, cur > 0 ? cur + 1 : 1);
        });
      }
      return;
    }

    // СВОДКА
    var removedList = (!st.demoHideRemovable && prod.removable)
      ? prod.removable.filter(function(ing) { return !!(st.removedIngs && st.removedIngs[ing]); })
      : [];
    var activeIds = !st.demoHideModifiers
      ? (st.selectedModsOrder || []).filter(function(id) { return (st.selectedMods && st.selectedMods[id]) > 0; })
      : [];

    var remHtml = '';
    if (removedList.length) {
      remHtml =
        '<div class="split-summary-box">' +
          '<div class="split-summary-label">Исключено из состава (нажмите, чтобы вернуть)</div>' +
          '<div class="split-summary-chips">' +
            removedList.map(function(ing) {
              return '<button type="button" class="split-sum-chip" data-sum-restore="' + self.esc(ing) + '">Без: ' + self.esc(ing) + ' <span>↺</span></button>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    var modsSum = 0;
    var modsListHtml = '';
    if (activeIds.length) {
      var inlineMap2 = (window.KioskData && window.KioskData.INLINE_ASSETS) || {};
      modsListHtml = activeIds.map(function(id) {
        var m = cardApi.findModifierById(prod, id);
        if (!m) return '';
        var qty = st.selectedMods[id];
        modsSum += m.price * qty;
        var customMod = st.customModPhotos && st.customModPhotos[m.id];
        var modImgSrc = (customMod && customMod.dataUrl) || inlineMap2[m.id] || m.img || '';
        var fbSvg = cardApi.getModAlphaSVG ? cardApi.getModAlphaSVG(m) : m.icon;
        var artHtml = modImgSrc
          ? ('<img src="' + modImgSrc + '" alt="' + self.esc(m.name) + '" onerror="this.classList.add(\'hidden\');if(this.nextElementSibling)this.nextElementSibling.classList.remove(\'hidden\');" /><span class="hidden">' + fbSvg + '</span>')
          : fbSvg;

        return (
          '<div class="split-row selected" style="cursor:default;">' +
            '<div class="split-row-thumb">' + artHtml + '</div>' +
            '<div class="split-row-body">' +
              '<div class="split-row-name">' + self.esc(m.name) + '</div>' +
              '<div class="split-row-meta">+' + (m.price * qty) + ' ₽</div>' +
            '</div>' +
            '<div class="split-row-stepper">' +
              '<button type="button" class="sum-dec" data-mod-id="' + self.esc(m.id) + '">−</button>' +
              '<span>' + qty + '</span>' +
              '<button type="button" class="sum-inc" data-mod-id="' + self.esc(m.id) + '">+</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');
    }

    var hasAnyChanges = removedList.length > 0 || activeIds.length > 0;
    paneEl.innerHTML =
      '<div class="split-pane-head">' +
        '<div>' +
          '<h2 class="split-pane-title">📋 Ваш выбор по блюду</h2>' +
          '<div class="split-pane-sub">База ' + size.price + ' ₽' + (modsSum > 0 ? (' + добавки ' + modsSum + ' ₽') : '') + '</div>' +
        '</div>' +
        (hasAnyChanges ? '<button type="button" class="split-pane-action" id="split-reset-all-changes">Сбросить всё</button>' : '') +
      '</div>' +
      '<div class="split-pane-list scroll-y">' +
        remHtml +
        (activeIds.length
          ? modsListHtml
          : (!removedList.length
              ? '<div class="split-empty-state" style="padding:36px 24px;"><div class="split-empty-ico">👌</div><div class="split-empty-title" style="font-size:24px;">Классический рецепт без изменений</div><div class="split-empty-sub" style="font-size:18px;">Выберите раздел слева, чтобы добавить соусы, сыр или убрать лишние ингредиенты.</div></div>'
              : '')) +
      '</div>';

    var resetAll = paneEl.querySelector('#split-reset-all-changes');
    if (resetAll) {
      resetAll.addEventListener('click', function() {
        st.removedIngs = {};
        st.selectedMods = {};
        st.selectedModsOrder = [];
        cardApi.render();
      });
    }
    var restoreChips = paneEl.querySelectorAll('[data-sum-restore]');
    for (var rc = 0; rc < restoreChips.length; rc++) {
      restoreChips[rc].addEventListener('click', function() {
        st.removedIngs[this.getAttribute('data-sum-restore')] = false;
        self.render(prod, size);
      });
    }
    var decs = paneEl.querySelectorAll('.sum-dec');
    for (var di = 0; di < decs.length; di++) {
      decs[di].addEventListener('click', function() {
        var mid = this.getAttribute('data-mod-id');
        cardApi.setModQty(mid, ((st.selectedMods && st.selectedMods[mid]) || 0) - 1);
      });
    }
    var incs = paneEl.querySelectorAll('.sum-inc');
    for (var ii = 0; ii < incs.length; ii++) {
      incs[ii].addEventListener('click', function() {
        var mid = this.getAttribute('data-mod-id');
        cardApi.setModQty(mid, ((st.selectedMods && st.selectedMods[mid]) || 0) + 1);
      });
    }
  },

  renderIslandDock: function(prod, size, isEditing) {
    var self = this;
    var st = window.Kiosk.state || {};
    var cardApi = window.Kiosk.card;

    var chipsEl = document.getElementById('split-island-chips');
    var stepperEl = document.getElementById('split-qty-stepper');
    var qtyValEl = document.getElementById('split-qty-val');
    var labelEl = document.getElementById('split-add-label');
    var totalEl = document.getElementById('split-add-total');

    var modsSum = 0;
    var chips = [];

    if (!st.demoHideModifiers) {
      (st.selectedModsOrder || []).forEach(function(id) {
        var qty = st.selectedMods && st.selectedMods[id];
        var m = qty > 0 ? cardApi.findModifierById(prod, id) : null;
        if (m) {
          modsSum += m.price * qty;
          chips.push({ kind: 'mod', id: m.id, text: m.name + (qty > 1 ? (' ×' + qty) : '') });
        }
      });
    }

    if (!st.demoHideRemovable && prod.removable) {
      prod.removable.forEach(function(ing) {
        if (st.removedIngs && st.removedIngs[ing]) {
          chips.push({ kind: 'rem', id: ing, text: 'Без: ' + ing });
        }
      });
    }

    if (chipsEl) {
      if (!chips.length) {
        chipsEl.innerHTML =
          '<span class="split-island-hint">База ' + size.price + ' ₽' +
          (st.demoHideModifiers ? '' : ' · выберите добавки выше при желании') + '</span>';
      } else {
        chipsEl.innerHTML = chips.map(function(c) {
          return (
            '<button type="button" class="split-island-chip' + (c.kind === 'rem' ? ' rem' : '') + '" data-ichip-kind="' + c.kind + '" data-ichip-id="' + self.esc(c.id) + '" title="Убрать">' +
              '<span>' + self.esc(c.text) + '</span>' +
              '<span class="x-dot">×</span>' +
            '</button>'
          );
        }).join('');

        var chipBtns = chipsEl.querySelectorAll('[data-ichip-id]');
        for (var ci = 0; ci < chipBtns.length; ci++) {
          chipBtns[ci].addEventListener('click', function() {
            var kind = this.getAttribute('data-ichip-kind');
            var id = this.getAttribute('data-ichip-id');
            if (kind === 'mod') {
              cardApi.setModQty(id, 0);
            } else {
              st.removedIngs[id] = false;
              self.render(prod, size);
            }
          });
        }
      }
    }

    if (stepperEl) stepperEl.classList.toggle('hidden', !!st.demoHideQty);
    if (st.demoHideQty) st.cardQty = 1;
    if (qtyValEl) qtyValEl.textContent = st.cardQty;

    var unitPrice = size.price + modsSum;
    var total = unitPrice * st.cardQty;
    if (labelEl) labelEl.textContent = isEditing ? 'Сохранить изменения' : 'Добавить в заказ';
    if (totalEl) totalEl.textContent = total + ' ₽ →';
  },

  bindEvents: function(container) {
    var st = window.Kiosk.state || {};
    var cardApi = window.Kiosk.card;

    var backBtn = container.querySelector('#split-back-btn');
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

    var kcalBtn = container.querySelector('#split-kcal-pill');
    if (kcalBtn) {
      kcalBtn.addEventListener('click', function() {
        if (window.Kiosk.kbzhu && window.Kiosk.kbzhu.togglePopover) {
          window.Kiosk.kbzhu.togglePopover();
        }
      });
    }

    var mediaBtn = container.querySelector('#split-media-btn');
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

    var qtyMinus = container.querySelector('#split-qty-minus');
    var qtyPlus = container.querySelector('#split-qty-plus');
    if (qtyMinus) {
      qtyMinus.addEventListener('click', function() {
        if (st.cardQty > 1) {
          st.cardQty--;
          var prod = window.Kiosk.getProduct(st.currentItemId);
          window.Kiosk.cardSplit.renderIslandDock(prod, cardApi.getCurrentSize(prod), typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0);
        }
      });
    }
    if (qtyPlus) {
      qtyPlus.addEventListener('click', function() {
        if (st.cardQty < 20) {
          st.cardQty++;
          var prod = window.Kiosk.getProduct(st.currentItemId);
          window.Kiosk.cardSplit.renderIslandDock(prod, cardApi.getCurrentSize(prod), typeof st.editingCartIndex === 'number' && st.editingCartIndex >= 0);
        }
      });
    }

    var addBtn = container.querySelector('#split-add-btn');
    if (addBtn) {
      addBtn.addEventListener('click', function() {
        var podium = document.getElementById('split-podium') || addBtn;
        cardApi.addCurrentItemToCart(podium);
      });
    }

    var podiumEl = container.querySelector('#split-podium');
    if (podiumEl) {
      podiumEl.addEventListener('dragover', function(e) { e.preventDefault(); podiumEl.classList.add('drag-over'); });
      podiumEl.addEventListener('dragleave', function() { podiumEl.classList.remove('drag-over'); });
      podiumEl.addEventListener('drop', function(e) {
        e.preventDefault();
        podiumEl.classList.remove('drag-over');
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
