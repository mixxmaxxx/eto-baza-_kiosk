window.Kiosk = window.Kiosk || {};

window.Kiosk.router = {
  go: function (screenName, opts) {
    const st = window.Kiosk.state;
    st.screen = screenName;
    if (opts && opts.itemId) {
      st.currentItemId = opts.itemId;
      window.Kiosk.card.openProduct(opts.itemId);
    }
    document.querySelectorAll('.kiosk-screen').forEach(function (s) {
      s.classList.toggle('active', s.id === 'screen-' + screenName);
    });
    document.querySelectorAll('.proto-nav [data-go]').forEach(function (b) {
      b.classList.toggle('active', b.dataset.go === screenName);
    });
    const studio = document.getElementById('studio-panel');
    if (studio) studio.style.display = screenName === 'card' ? 'flex' : 'none';

    if (screenName === 'catalog') window.Kiosk.catalog.updateCartBar();
    if (screenName === 'card') window.Kiosk.card.render();
    if (screenName === 'cart') window.Kiosk.cart.render();
    if (window.Kiosk.fitStage) window.Kiosk.fitStage();
  },

  initFromUrl: function () {
    const params = new URLSearchParams(window.location.search);
    const scr = params.get('screen') || 'card';
    const item = params.get('item') || 'shaurma-mushroom';
    if (params.get('xray') === '1') {
      document.getElementById('kiosk-frame').classList.add('xray-active');
      document.getElementById('btn-xray').classList.add('active');
    }
    this.go(scr, { itemId: item });
  }
};
