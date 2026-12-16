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

  document.addEventListener('DOMContentLoaded', function() {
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
        window.Kiosk.router.go(this.getAttribute('data-nav'));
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
    var quickCupsBtn = document.getElementById('btn-quick-cups');
    if (quickCupsBtn) {
      quickCupsBtn.addEventListener('click', function() {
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
