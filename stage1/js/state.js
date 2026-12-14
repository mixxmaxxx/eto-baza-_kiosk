window.Kiosk = window.Kiosk || {};

window.Kiosk.state = {
  screen: 'card',
  activeCat: 'shaurma',
  filter: 'all',
  search: '',
  currentItemId: 'shaurma-mushroom',
  cardSize: 'XL',
  cardQty: 1,
  cardModTab: 'sauces',
  selectedMods: new Map(),
  removedIngs: new Set(),
  drawerOpen: false,
  photoMode: 'png',
  uploadedPhotos: { L: null, XL: null, XXL: null },
  cart: []
};

window.Kiosk.getProduct = function (id) {
  return window.KioskData.PRODUCTS.find(function (p) { return p.id === id; }) || window.KioskData.PRODUCTS[0];
};

window.Kiosk.getCartStats = function () {
  let count = 0, total = 0;
  window.Kiosk.state.cart.forEach(function (it) {
    count += it.qty;
    total += it.unitPrice * it.qty;
  });
  return { count: count, total: total };
};

window.Kiosk.showToast = function (msg) {
  const el = document.getElementById('kiosk-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.Kiosk._toastTimer);
  window.Kiosk._toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
};
