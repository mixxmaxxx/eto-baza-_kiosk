window.Kiosk = window.Kiosk || {};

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
    if (target) target.classList.add('active');

    var navBtns = document.querySelectorAll('.dev-btn[data-nav]');
    for (var j = 0; j < navBtns.length; j++) {
      navBtns[j].classList.toggle('active', navBtns[j].getAttribute('data-nav') === screenName);
    }

    // Ставим видео на паузу на неактивных экранах, чтобы не нагружать киоск
    var cardVid = document.getElementById('card-photo-video');
    if (cardVid && screenName !== 'card') {
      try { cardVid.pause(); } catch (e) {}
    }
    var featVids = document.querySelectorAll('.feat-card-video');
    for (var fv = 0; fv < featVids.length; fv++) {
      try {
        if (screenName === 'catalog') featVids[fv].play().catch(function() {});
        else featVids[fv].pause();
      } catch (e) {}
    }

    if (screenName === 'card' && window.Kiosk.card) {
      if (opts.itemId) window.Kiosk.card.open(opts.itemId);
      else window.Kiosk.card.render();
    } else if (screenName === 'catalog' && window.Kiosk.catalog) {
      window.Kiosk.catalog.updateCartBar();
    } else if (screenName === 'combo' && window.Kiosk.combo) {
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
