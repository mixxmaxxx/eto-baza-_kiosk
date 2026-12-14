window.Kiosk = window.Kiosk || {};
window.Kiosk.queue = {
  init: function () {
    const self = this;
    document.getElementById('btn-queue-back').addEventListener('click', function () { window.Kiosk.router.go('cart'); });
    document.querySelectorAll('.pay-method-btn').forEach(function (b) { b.addEventListener('click', function () { self.open('done'); }); });
    document.getElementById('btn-open-tracker').addEventListener('click', function () { self.open('mobile'); });
    document.getElementById('btn-new-order').addEventListener('click', function () { window.Kiosk.state.cart = []; window.Kiosk.router.go('idle'); });
    document.getElementById('btn-tracker-exit').addEventListener('click', function () { window.Kiosk.router.go('catalog'); });
    document.querySelectorAll('.sim-btn[data-st]').forEach(function (b) {
      b.addEventListener('click', function () { window.Kiosk.state.queueStage = b.dataset.st; self.renderTracker(); });
    });
  },
  buildQR: function () {
    const p = ['111111101011001111111','100000100100101000001','101110101110101011101','101110100011001011101','101110101010101011101','100000100101001000001','111111101010101111111','000000001100100000000','101101110011011010110','010010001100100101001','110110110111011011010','001001001000100100101','101110110101110110110','000000001010001001001','111111100110110110101','100000101001001001010','101110101110110111011','101110100011001000100','101110101100110110111','100000100110001010001','111111101001110101101'];
    let r = ''; for (let i = 0; i < p.length; i++) for (let j = 0; j < p[i].length; j++) if (p[i][j] === '1') r += '<rect x="' + (j * 10) + '" y="' + (i * 10) + '" width="10" height="10" rx="1.8" fill="#1A1A1E"/>';
    return '<svg viewBox="0 0 210 210" fill="none">' + r + '<rect x="82" y="82" width="46" height="46" rx="10" fill="#fff"/><circle cx="105" cy="105" r="14" fill="#EB7A67"/></svg>';
  },
  open: function (step) {
    const s = step || 'pay';
    document.getElementById('queue-pay-step').classList.toggle('active', s === 'pay');
    document.getElementById('queue-done-step').classList.toggle('active', s === 'done');
    document.getElementById('queue-mobile-step').classList.toggle('active', s === 'mobile');
    document.getElementById('queue-pay-sum').textContent = 'К оплате: ' + window.Kiosk.getCartStats().total + ' ₽';
    document.getElementById('queue-big-num').textContent = window.Kiosk.state.queueNum;
    document.getElementById('qr-svg-box').innerHTML = this.buildQR();
    if (s === 'mobile') this.renderTracker();
  },
  renderTracker: function () {
    const st = window.Kiosk.state.queueStage, num = window.Kiosk.state.queueNum;
    const hero = document.getElementById('pm-hero'); hero.classList.toggle('ready', st === 'ready');
    document.getElementById('pm-num').textContent = num;
    document.getElementById('pm-pill').textContent = st === 'accepted' ? 'Заказ принят кухней' : (st === 'cooking' ? 'Готовится на кухне' : 'Готов к выдаче!');
    document.getElementById('pm-eta').textContent = st === 'ready' ? ('Подойдите к выдаче и назовите ' + num) : (st === 'cooking' ? 'Осталось ~2–3 мин' : 'Примерное время: ~5–7 мин');
    const map = { accepted: 0, cooking: 1, ready: 2 }, cur = map[st] || 0;
    document.querySelectorAll('#pm-steps .pm-step').forEach(function (el) {
      const idx = map[el.dataset.step]; el.classList.toggle('done', idx < cur); el.classList.toggle('active', idx === cur);
    });
    document.querySelectorAll('.sim-btn[data-st]').forEach(function (b) { b.classList.toggle('active', b.dataset.st === st); });
    const list = ['A44', 'A45', 'A46']; if (st === 'ready') list.push(num);
    document.getElementById('pm-chips').innerHTML = list.map(function (x) { return '<span class="pm-chip' + (x === num ? ' mine' : '') + '">' + x + '</span>'; }).join('');
  }
};
