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

  document.addEventListener('DOMContentLoaded', function() {
    if (window.Kiosk.idle) window.Kiosk.idle.init();
    if (window.Kiosk.catalog) window.Kiosk.catalog.init();
    if (window.Kiosk.card) window.Kiosk.card.init();
    if (window.Kiosk.combo) window.Kiosk.combo.init();
    if (window.Kiosk.cart) window.Kiosk.cart.init();
    if (window.Kiosk.queue) window.Kiosk.queue.init();

    // Кнопки верхней панели
    var navBtns = document.querySelectorAll('.dev-btn[data-nav]');
    for (var i = 0; i < navBtns.length; i++) {
      navBtns[i].addEventListener('click', function() {
        window.Kiosk.router.go(this.getAttribute('data-nav'));
      });
    }

    // Кнопка скрыть/показать Студию фото
    var studioBtn = document.getElementById('btn-toggle-studio');
    var studioPanel = document.getElementById('studio-panel');
    if (studioBtn && studioPanel) {
      studioBtn.classList.toggle('active', !studioPanel.classList.contains('collapsed'));
      studioBtn.addEventListener('click', function() {
        studioPanel.classList.toggle('collapsed');
        studioBtn.classList.toggle('active', !studioPanel.classList.contains('collapsed'));
        fitKioskToViewport();
      });
    }

    fitKioskToViewport();
    window.addEventListener('resize', fitKioskToViewport);

    window.Kiosk.router.readUrlParams();
  });
})();
