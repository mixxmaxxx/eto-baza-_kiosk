window.Kiosk = window.Kiosk || {};
window.Kiosk.router = {
  go: function (name, opts) {
    window.Kiosk.state.screen = name;
    if (opts && opts.itemId) window.Kiosk.card.openProduct(opts.itemId);
    document.querySelectorAll('.kiosk-screen').forEach(function (s) {
      s.classList.toggle('active', s.id === 'screen-' + name);
    });
    document.querySelectorAll('.proto-nav [data-go]').forEach(function (b) {
      b.classList.toggle('active', b.dataset.go === name);
    });
    if (name === 'catalog') window.Kiosk.catalog.updateCartBar();
    if (name === 'card') window.Kiosk.card.render();
    if (name === 'combo') window.Kiosk.combo.render();
    if (name === 'cart') window.Kiosk.cart.render();
    if (name === 'queue') window.Kiosk.queue.open(opts && opts.step);
    if (window.Kiosk.fitStage) window.Kiosk.fitStage();
  },
  initFromUrl: function () {
    const p = new URLSearchParams(window.location.search);
    if (p.get('xray') === '1') {
      document.getElementById('kiosk-frame').classList.add('xray-active');
      document.getElementById('btn-xray').classList.add('active');
    }
    if (p.get('queue')) {
      window.Kiosk.state.queueNum = p.get('queue');
      this.go('queue', { step: 'mobile' });
      return;
    }
    const scr = p.get('screen') || 'idle';
    const item = p.get('item') || 'shaurma-mushroom';
    this.go(scr, { itemId: item });
  }
};
