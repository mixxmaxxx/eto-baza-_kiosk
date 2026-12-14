window.Kiosk = window.Kiosk || {};
window.Kiosk.idle = {
  idx: 0, start: performance.now(), meltTimer: null,
  init: function () {
    const self = this;
    const track = document.getElementById('idle-track');
    track.innerHTML = window.KioskData.IDLE_SLIDES.map(function (s) {
      return '<div class="idle-slide ' + s.cls + '"><div><div class="idle-kicker">' + s.kicker + '</div><h1 class="idle-h1">' + s.title + '</h1><p class="idle-desc">' + s.desc + '</p></div><div class="idle-vis">' + window.KioskData.getFallbackSVG(s.type) + '</div><div class="idle-price"><strong>' + s.price + '</strong><span>' + s.sub + '</span></div></div>';
    }).join('');

    function go(i) {
      self.idx = (i + 3) % 3; self.start = performance.now();
      track.style.transform = 'translateX(' + (-self.idx * 1080) + 'px)';
    }
    function melt() {
      const fc = document.getElementById('frost-canvas');
      fc.classList.add('melted');
      clearTimeout(self.meltTimer);
      self.meltTimer = setTimeout(function () { if (window.Kiosk.state.frostEnabled) fc.classList.remove('melted'); }, 4000);
    }

    document.getElementById('idle-prev').addEventListener('click', function () { melt(); go(self.idx - 1); });
    document.getElementById('idle-next').addEventListener('click', function () { melt(); go(self.idx + 1); });
    document.querySelectorAll('#idle-progress .idle-pseg').forEach(function (s) {
      s.addEventListener('click', function () { melt(); go(parseInt(s.dataset.idx, 10)); });
    });

    let sx = null;
    const vp = document.getElementById('idle-viewport');
    vp.addEventListener('mousedown', function (e) { sx = e.clientX; melt(); });
    window.addEventListener('mouseup', function (e) { if (sx === null) return; if (e.clientX - sx < -60) go(self.idx + 1); else if (e.clientX - sx > 60) go(self.idx - 1); sx = null; });
    vp.addEventListener('touchstart', function (e) { if (e.touches[0]) { sx = e.touches[0].clientX; melt(); } }, { passive: true });
    vp.addEventListener('touchend', function (e) { if (sx === null || !e.changedTouches[0]) return; const dx = e.changedTouches[0].clientX - sx; if (dx < -60) go(self.idx + 1); else if (dx > 60) go(self.idx - 1); sx = null; });

    document.getElementById('btn-frost-toggle').addEventListener('click', function () {
      window.Kiosk.state.frostEnabled = !window.Kiosk.state.frostEnabled;
      this.classList.toggle('active', window.Kiosk.state.frostEnabled);
      this.textContent = window.Kiosk.state.frostEnabled ? '❄️ Иней: Вкл' : '❄️ Иней: Выкл';
      document.getElementById('frost-canvas').classList.toggle('melted', !window.Kiosk.state.frostEnabled);
    });

    document.getElementById('idle-dine-switch').addEventListener('click', function (e) {
      const b = e.target.closest('.dine-pill');
      if (!b) return;
      window.Kiosk.state.dineMode = b.dataset.dine;
      document.querySelectorAll('#idle-dine-switch .dine-pill').forEach(function (x) { x.classList.toggle('active', x === b); });
      document.getElementById('cat-dine-badge').textContent = (b.dataset.dine === 'in' ? '🍽 В зале' : '🛍 С собой') + ' · ул. Ленина, 72';
    });

    document.getElementById('btn-idle-start').addEventListener('click', function () { window.Kiosk.router.go('catalog'); });

    const fc = document.getElementById('frost-canvas'), fctx = fc.getContext('2d');
    function tick(now) {
      if (window.Kiosk.state.screen === 'idle') {
        if (now - self.start >= 6000) go(self.idx + 1);
        const pct = Math.min(100, ((now - self.start) / 6000) * 100);
        for (let i = 0; i < 3; i++) document.getElementById('ip-' + i).style.width = i < self.idx ? '100%' : (i === self.idx ? pct.toFixed(1) + '%' : '0%');
        if (window.Kiosk.state.frostEnabled) {
          fctx.clearRect(0, 0, 1080, 1920);
          const b = 0.45 + 0.35 * Math.sin(now * 0.0016);
          const gL = fctx.createLinearGradient(0, 0, 120, 0); gL.addColorStop(0, 'rgba(210,238,255,' + (0.48 * b) + ')'); gL.addColorStop(1, 'rgba(210,238,255,0)');
          fctx.fillStyle = gL; fctx.fillRect(0, 0, 120, 1920);
          const gR = fctx.createLinearGradient(1080, 0, 960, 0); gR.addColorStop(0, 'rgba(210,238,255,' + (0.48 * b) + ')'); gR.addColorStop(1, 'rgba(210,238,255,0)');
          fctx.fillStyle = gR; fctx.fillRect(960, 0, 120, 1920);
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
};
