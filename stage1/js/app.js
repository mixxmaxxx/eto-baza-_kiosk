document.addEventListener('DOMContentLoaded', function () {
  const frame = document.getElementById('kiosk-frame');
  const wrap = document.getElementById('stage-wrap');

  window.Kiosk.fitStage = function () {
    const scale = Math.min((wrap.clientWidth - 20) / 1080, (wrap.clientHeight - 20) / 1920);
    frame.style.transform = 'scale(' + Math.max(0.15, scale) + ')';
  };
  window.addEventListener('resize', window.Kiosk.fitStage);

  document.querySelectorAll('.proto-nav [data-go]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      window.Kiosk.router.go(btn.dataset.go);
    });
  });

  document.getElementById('btn-xray').addEventListener('click', function () {
    this.classList.toggle('active');
    frame.classList.toggle('xray-active');
  });

  window.Kiosk.catalog.init();
  window.Kiosk.card.init();
  window.Kiosk.cart.init();
  window.Kiosk.router.initFromUrl();
  window.Kiosk.fitStage();
});
