(function() {
  function fitKioskToViewport() {
    var stage = document.getElementById('kiosk-stage');
    var scaler = document.getElementById('kiosk-scaler');
    var studio = document.getElementById('studio-panel');
    if (!stage || !scaler) return;

    var studioOpen = studio && !studio.classList.contains('collapsed') && window.innerWidth > 1100;
    var availH = stage.clientHeight - 8;
    var availW = window.innerWidth - (studioOpen ? 400 : 32);
    var scale = Math.min(availH / 1920, availW / 1080, 0.54);

    scaler.style.transform = 'scale(' + scale + ')';
    stage.style.width = Math.round(1080 * scale) + 'px';
  }

  window.Kiosk = window.Kiosk || {};
  window.Kiosk.setStudioOpen = function(open) {
    var studioPanel = document.getElementById('studio-panel');
    var studioBtn = document.getElementById('btn-toggle-studio');
    var liveBtn = document.getElementById('btn-mode-live');
    window.Kiosk.state.studioOpen = !!open;

    if (studioPanel) studioPanel.classList.toggle('collapsed', !open);
    if (studioBtn) studioBtn.classList.toggle('active', !!open);
    if (liveBtn) liveBtn.classList.toggle('active', !open);
    fitKioskToViewport();
  };

  function initHorizontalMouseScroll() {
    var horizSelectors = '.dev-nav, .filters-row, .mod-tabs, .bento-grp-pills, .combo-slot-pills-row, .combo-tray-carousel, .selected-chips-line';

    // 1. Прокрутка горизонтальных лент обычным колёсиком мыши (vertical wheel -> horizontal scroll)
    document.addEventListener('wheel', function(e) {
      var target = e.target && e.target.closest ? e.target.closest(horizSelectors) : null;
      if (!target) return;
      if (target.scrollWidth > target.clientWidth + 2 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        target.scrollLeft += e.deltaY;
        e.preventDefault();
        if (target.id === 'dev-nav') updateDevNavArrows();
      }
    }, { passive: false });

    // 2. Перетаскивание мышкой влево-вправо ("хватай и тяни туда-сюда")
    var dragEl = null;
    var dragStartX = 0;
    var dragStartScroll = 0;
    var dragMoved = false;

    document.addEventListener('mousedown', function(e) {
      if (e.button !== 0) return;
      var target = e.target && e.target.closest ? e.target.closest(horizSelectors) : null;
      if (!target || target.scrollWidth <= target.clientWidth + 2) return;
      dragEl = target;
      dragStartX = e.clientX;
      dragStartScroll = target.scrollLeft;
      dragMoved = false;
      dragEl.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', function(e) {
      if (!dragEl) return;
      var dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 4) dragMoved = true;
      if (dragMoved) {
        dragEl.scrollLeft = dragStartScroll - dx;
        if (dragEl.id === 'dev-nav') updateDevNavArrows();
      }
    });

    window.addEventListener('mouseup', function() {
      if (!dragEl) return;
      dragEl.classList.remove('is-dragging');
      if (dragMoved) {
        var suppressClick = function(ev) {
          ev.stopPropagation();
          ev.preventDefault();
        };
        document.addEventListener('click', suppressClick, true);
        setTimeout(function() {
          document.removeEventListener('click', suppressClick, true);
        }, 40);
      }
      dragEl = null;
    });

    // 3. Стрелки ‹ / › у верхней панели навигации при узком окне или маленьком мониторе
    function updateDevNavArrows() {
      var wrap = document.getElementById('dev-nav-wrap');
      var nav = document.getElementById('dev-nav');
      var prev = document.getElementById('dev-nav-prev');
      var next = document.getElementById('dev-nav-next');
      if (!wrap || !nav) return;

      var hasOverflow = nav.scrollWidth > nav.clientWidth + 2;
      wrap.classList.toggle('has-overflow', hasOverflow);
      if (prev) prev.disabled = nav.scrollLeft <= 2;
      if (next) next.disabled = (nav.scrollLeft + nav.clientWidth) >= (nav.scrollWidth - 2);
    }

    var navEl = document.getElementById('dev-nav');
    var prevBtn = document.getElementById('dev-nav-prev');
    var nextBtn = document.getElementById('dev-nav-next');
    if (navEl) {
      navEl.addEventListener('scroll', updateDevNavArrows, { passive: true });
    }
    if (prevBtn && navEl) {
      prevBtn.addEventListener('click', function() {
        navEl.scrollBy({ left: -240, behavior: 'smooth' });
        setTimeout(updateDevNavArrows, 280);
      });
    }
    if (nextBtn && navEl) {
      nextBtn.addEventListener('click', function() {
        navEl.scrollBy({ left: 240, behavior: 'smooth' });
        setTimeout(updateDevNavArrows, 280);
      });
    }

    window.addEventListener('resize', updateDevNavArrows);
    setTimeout(updateDevNavArrows, 60);
    setTimeout(updateDevNavArrows, 300);
  }

  document.addEventListener('DOMContentLoaded', function() {
    initHorizontalMouseScroll();
    if (window.Kiosk.idle) window.Kiosk.idle.init();
    if (window.Kiosk.catalog) window.Kiosk.catalog.init();
    if (window.Kiosk.card) window.Kiosk.card.init();
    if (window.Kiosk.combo) window.Kiosk.combo.init();
    if (window.Kiosk.cart) window.Kiosk.cart.init();
    if (window.Kiosk.queue) window.Kiosk.queue.init();
    if (window.Kiosk.hints) window.Kiosk.hints.init();

    // Кнопки верхней панели
    var navBtns = document.querySelectorAll('.dev-btn[data-nav]');
    for (var i = 0; i < navBtns.length; i++) {
      navBtns[i].addEventListener('click', function() {
        var targetNav = this.getAttribute('data-nav');
        var st = window.Kiosk.state || {};
        if (targetNav === 'card') {
          var backDishId = (st.currentItemId && st.currentItemId !== 'coffee-cappuccino')
            ? st.currentItemId
            : (st.lastDishItemId || 'shaurma-mushroom');
          window.Kiosk.router.go('card', { itemId: backDishId });
          return;
        }
        window.Kiosk.router.go(targetNav);
      });
    }

    // Переключение: Боевой режим (чистый киоск с применёнными настройками) vs Настройка (Студия)
    var studioBtn = document.getElementById('btn-toggle-studio');
    var liveBtn = document.getElementById('btn-mode-live');
    var applyLiveBtn = document.getElementById('btn-apply-live');

    if (studioBtn) {
      studioBtn.addEventListener('click', function() {
        var isCurrentlyOpen = !document.getElementById('studio-panel').classList.contains('collapsed');
        window.Kiosk.setStudioOpen(!isCurrentlyOpen);
      });
    }

    if (liveBtn) {
      liveBtn.addEventListener('click', function() {
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        window.Kiosk.setStudioOpen(false);
        if (window.Kiosk.showToast) window.Kiosk.showToast('🚀 Боевой режим: настройки применены');
      });
    }

    if (applyLiveBtn) {
      applyLiveBtn.addEventListener('click', function() {
        if (window.Kiosk.savePrefs) window.Kiosk.savePrefs();
        window.Kiosk.setStudioOpen(false);
        if (window.Kiosk.showToast) window.Kiosk.showToast('🚀 Настройки сохранены — включён боевой режим');
      });
    }

    var params = new URLSearchParams(window.location.search);
    var openStudioOnLoad = params.get('studio') === '1';
    window.Kiosk.setStudioOpen(openStudioOnLoad);

    window.addEventListener('resize', fitKioskToViewport);
    var cycleLayoutBtn = document.getElementById('btn-cycle-card-layout');
    if (cycleLayoutBtn) {
      cycleLayoutBtn.addEventListener('click', function() {
        var st = window.Kiosk.state || {};
        var order = ['glass', 'split', 'bento'];
        var curProd = window.Kiosk.getProduct ? window.Kiosk.getProduct(st.currentItemId) : null;
        var eff = (window.Kiosk.card && window.Kiosk.card.resolveCardLayout)
          ? window.Kiosk.card.resolveCardLayout(curProd)
          : (st.cardLayout || 'glass');
        var nextIdx = (order.indexOf(eff) + 1) % order.length;
        var nextLayout = order[nextIdx];
        if (window.Kiosk.card && window.Kiosk.card.setCardLayout) {
          window.Kiosk.card.setCardLayout(nextLayout);
        } else {
          st.cardLayout = nextLayout;
        }
        if (st.screen !== 'card' && window.Kiosk.router) {
          var targetId = (st.currentItemId && st.currentItemId !== 'coffee-cappuccino')
            ? st.currentItemId
            : (st.lastDishItemId || 'shaurma-mushroom');
          window.Kiosk.router.go('card', { itemId: targetId });
        }
      });
    }

    var quickCupsBtn = document.getElementById('btn-quick-cups');
    if (quickCupsBtn) {
      quickCupsBtn.addEventListener('click', function() {
        var st = window.Kiosk.state || {};
        if (st.currentItemId && st.currentItemId !== 'coffee-cappuccino') {
          st.lastDishItemId = st.currentItemId;
        }
        if (window.Kiosk.router) window.Kiosk.router.go('card', { itemId: 'coffee-cappuccino' });
      });
    }
    var idleVidBtn = document.getElementById('btn-upload-idle-video');
    var idleVidInput = document.getElementById('input-idle-video-file');
    if (idleVidBtn && idleVidInput) {
      idleVidBtn.addEventListener('click', function() { idleVidInput.click(); });
      idleVidInput.addEventListener('change', function() {
        var f = idleVidInput.files && idleVidInput.files[0];
        if (!f) return;
        var url = URL.createObjectURL(f);
        if (window.Kiosk.idle && window.Kiosk.idle.addCustomVideoSlide) {
          window.Kiosk.idle.addCustomVideoSlide(url, f.name);
        }
        window.Kiosk.router.go('idle');
        if (window.Kiosk.showToast) window.Kiosk.showToast('🎬 Видео добавлено на 1-й экран');
      });
    }

    var idleImgBtn = document.getElementById('btn-upload-idle-img');
    var idleImgInput = document.getElementById('input-idle-img-file');
    if (idleImgBtn && idleImgInput) {
      idleImgBtn.addEventListener('click', function() { idleImgInput.click(); });
      idleImgInput.addEventListener('change', function() {
        var f = idleImgInput.files && idleImgInput.files[0];
        if (!f) return;
        var url = URL.createObjectURL(f);
        var cleanName = f.name.replace(/\.[^.]+$/, '');
        if (window.Kiosk.idle && window.Kiosk.idle.addCustomImageSlide) {
          window.Kiosk.idle.addCustomImageSlide(url, cleanName);
        }
        window.Kiosk.router.go('idle');
        if (window.Kiosk.showToast) window.Kiosk.showToast('🖼 Баннер добавлен на 1-й экран');
      });
    }

    window.Kiosk.router.readUrlParams();
  });
})();
