window.Kiosk = window.Kiosk || {};

window.Kiosk.animateFlyToCart = function(sourceEl, opts) {
  opts = opts || {};
  var scaler = document.getElementById('kiosk-scaler');
  if (!scaler) return;

  var startX = window.innerWidth * 0.5;
  var startY = window.innerHeight * 0.45;
  if (sourceEl && sourceEl.getBoundingClientRect) {
    var sr = sourceEl.getBoundingClientRect();
    if (sr.width > 0 && sr.height > 0) {
      startX = sr.left + sr.width / 2;
      startY = sr.top + sr.height / 2;
    }
  }

  var targetEl =
    document.getElementById('card-upsell-cart-btn') ||
    document.getElementById('cat-cart-bar') ||
    document.querySelector('.dev-btn[data-nav="cart"]') ||
    scaler;

  var tr = targetEl.getBoundingClientRect();
  var endX = tr.width > 0 ? (tr.left + tr.width * 0.25) : (window.innerWidth * 0.5);
  var endY = tr.height > 0 ? (tr.top + tr.height * 0.5) : (window.innerHeight * 0.88);

  var badge = document.createElement('div');
  badge.className = 'fly-cart-badge';
  badge.style.left = startX + 'px';
  badge.style.top = startY + 'px';

  if (opts.imgSrc) {
    badge.innerHTML = '<img src="' + opts.imgSrc + '" alt="" onerror="this.parentElement.textContent=\'' + (opts.icon || '🛍') + '\';" />';
  } else {
    badge.textContent = opts.icon || '🛍';
  }
  document.body.appendChild(badge);

  requestAnimationFrame(function() {
    requestAnimationFrame(function() {
      badge.style.left = endX + 'px';
      badge.style.top = endY + 'px';
      badge.style.transform = 'translate(-50%, -50%) scale(0.32) rotate(14deg)';
      badge.style.opacity = '0.2';
    });
  });

  setTimeout(function() {
    if (badge.parentNode) badge.parentNode.removeChild(badge);
    var dockTarget = document.getElementById('cat-cart-bar') || document.getElementById('card-upsell-cart-btn');
    if (dockTarget) {
      dockTarget.classList.remove('cart-dock-bounce');
      void dockTarget.offsetWidth;
      dockTarget.classList.add('cart-dock-bounce');
    }
  }, 610);
};


window.Kiosk.router = {
  go: function(screenName, opts) {
    opts = opts || {};
    var st = window.Kiosk.state;
    st.screen = screenName;

    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) {
      screens[i].classList.remove('active');
    }
    var target = document.getElementById('screen-' + screenName);
    if (target) {
      target.classList.remove('screen-enter-cart');
      target.classList.add('active');
      if (screenName === 'cart') {
        void target.offsetWidth;
        target.classList.add('screen-enter-cart');
      }
    }

    if (screenName === 'card' && window.Kiosk.card) {
      if (opts.itemId) {
        if (opts.itemId !== 'coffee-cappuccino') {
          st.lastDishItemId = opts.itemId;
        } else if (st.currentItemId && st.currentItemId !== 'coffee-cappuccino') {
          st.lastDishItemId = st.currentItemId;
        }
        window.Kiosk.card.open(opts.itemId);
      } else {
        window.Kiosk.card.render();
      }
    }

    var isCupsCard = (screenName === 'card' && st.currentItemId === 'coffee-cappuccino');
    var navBtns = document.querySelectorAll('.dev-btn[data-nav]');
    for (var j = 0; j < navBtns.length; j++) {
      var navAttr = navBtns[j].getAttribute('data-nav');
      var isAct = (navAttr === screenName) && !(navAttr === 'card' && isCupsCard);
      navBtns[j].classList.toggle('active', isAct);
    }
    var cupsBtn = document.getElementById('btn-quick-cups');
    if (cupsBtn) {
      cupsBtn.classList.toggle('active', isCupsCard);
    }

    // Ставим видео на паузу на неактивных экранах, чтобы не нагружать киоск
    if (window.Kiosk.idle && typeof window.Kiosk.idle.syncVideosPlayback === 'function') {
      window.Kiosk.idle.syncVideosPlayback();
    }
    var cardVid = document.getElementById('card-photo-video');
    if (cardVid && screenName !== 'card') {
      try { cardVid.pause(); } catch (e) {}
    }
    if (screenName !== 'card') {
      if (window.Kiosk.kbzhu && typeof window.Kiosk.kbzhu.close === 'function') {
        window.Kiosk.kbzhu.close();
      }
      if (window.Kiosk.cardSplit && typeof window.Kiosk.cardSplit.pauseVideo === 'function') {
        window.Kiosk.cardSplit.pauseVideo();
      }
      if (window.Kiosk.cardBento && typeof window.Kiosk.cardBento.pauseVideo === 'function') {
        window.Kiosk.cardBento.pauseVideo();
      }
    }
    var featVids = document.querySelectorAll('.feat-card-video');
    for (var fv = 0; fv < featVids.length; fv++) {
      try {
        if (screenName === 'catalog') featVids[fv].play().catch(function() {});
        else featVids[fv].pause();
      } catch (e) {}
    }

    if (screenName === 'card' && window.Kiosk.card) {
      // card already opened/rendered above
    } else if (screenName === 'catalog' && window.Kiosk.catalog) {
      window.Kiosk.catalog.updateCartBar();
    } else if (screenName === 'combo' && window.Kiosk.combo) {
      if (typeof window.Kiosk.combo.ensureScreenElement === 'function') window.Kiosk.combo.ensureScreenElement();
      window.Kiosk.combo.render();
    } else if (screenName === 'cart' && window.Kiosk.cart) {
      window.Kiosk.cart.render();
    } else if (screenName === 'queue' && window.Kiosk.queue) {
      window.Kiosk.queue.render();
    }

    if (window.Kiosk.hints && window.Kiosk.state.hintsMode) {
      window.Kiosk.hints._activeId = opts.hintId || null;
      setTimeout(function() { window.Kiosk.hints.render(); }, 80);
    }
  },

  focusElement: function(id) {
    if (!id) return;
    setTimeout(function() {
      var el = document.getElementById(id);
      if (!el) return;
      el.classList.add('wiki-focus-pulse');
      setTimeout(function() { el.classList.remove('wiki-focus-pulse'); }, 2600);
    }, 200);
  },

  readUrlParams: function() {
    var params = new URLSearchParams(window.location.search);
    var screen = params.get('screen');
    var item = params.get('item');
    var xray = params.get('xray');
    var preset = params.get('preset');
    var queue = params.get('queue');
    var focus = params.get('focus');
    var hints = params.get('hints');
    var hintId = params.get('hint');
    var reqLayout = params.get('layout') || params.get('cardLayout');

    if (reqLayout === 'glass' || reqLayout === 'split' || reqLayout === 'bento' || reqLayout === 'auto') {
      window.Kiosk.state.cardLayout = reqLayout;
    }

    if (hints === '1' && window.Kiosk.hints) {
      window.Kiosk.state.hintsMode = true;
    }

    if (xray === '1' && window.Kiosk.card) {
      window.Kiosk.card.setXray(true);
    }

    if (queue) {
      if (window.Kiosk.queue) window.Kiosk.queue.openTracker(queue.toUpperCase());
      this.go('queue');
      return;
    }

    if (preset === '20mods' && window.Kiosk.card) {
      window.Kiosk.card.open(item || 'shaurma-mushroom');
      this.go('card');
      window.Kiosk.card.setModsLanding(true);
      return;
    }

    if (preset === '6mods' && window.Kiosk.card) {
      window.Kiosk.card.open(item || 'shaurma-mushroom');
      var list = ['m-mush-sauce', 'm-cheddar', 'm-mushrooms', 'm-bacon', 'm-jalapeno', 'm-fried-onion'];
      list.forEach(function(id) { window.Kiosk.state.selectedMods[id] = 1; });
      window.Kiosk.state.selectedModsOrder = list.slice().reverse();
      this.go('card');
      return;
    }

    if (item && window.Kiosk.card) {
      window.Kiosk.card.open(item);
      this.go('card');
      this.focusElement(focus);
      return;
    }

    var allowed = ['idle', 'catalog', 'card', 'combo', 'cart', 'queue'];
    if (screen && allowed.indexOf(screen) !== -1) {
      this.go(screen, { hintId: hintId });
      this.focusElement(focus);
    } else {
      this.go('idle', { hintId: hintId });
    }

    if (hints === '1' && window.Kiosk.hints) {
      setTimeout(function() { window.Kiosk.hints.setEnabled(true, hintId); }, 140);
    }
  }
};
