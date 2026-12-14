document.addEventListener('DOMContentLoaded', function () {
  const frame = document.getElementById('kiosk-frame'), wrap = document.getElementById('stage-wrap');
  const studio = document.getElementById('studio-panel');
  window.Kiosk.fitStage = function () {
    const scale = Math.min((wrap.clientWidth - 20) / 1080, (wrap.clientHeight - 20) / 1920);
    frame.style.transform = 'scale(' + Math.max(0.15, scale) + ')';
  };
  window.addEventListener('resize', window.Kiosk.fitStage);
  document.querySelectorAll('.proto-nav [data-go]').forEach(function (b) { b.addEventListener('click', function () { window.Kiosk.router.go(b.dataset.go); }); });
  document.getElementById('btn-xray').addEventListener('click', function () { this.classList.toggle('active'); frame.classList.toggle('xray-active'); });
  document.getElementById('btn-studio-toggle').addEventListener('click', function () { studio.classList.toggle('open'); this.classList.toggle('active'); window.Kiosk.fitStage(); });
  document.getElementById('btn-studio-close').addEventListener('click', function () { studio.classList.remove('open'); document.getElementById('btn-studio-toggle').classList.remove('active'); window.Kiosk.fitStage(); });

  window.Kiosk.idle.init();
  window.Kiosk.catalog.init();
  window.Kiosk.card.init();
  window.Kiosk.combo.init();
  window.Kiosk.cart.init();
  window.Kiosk.queue.init();
  window.Kiosk.router.initFromUrl();
  window.Kiosk.fitStage();
});
