window.Kiosk = window.Kiosk || {};

window.Kiosk.state = {
  screen: 'idle',
  orderType: 'dine-in', // 'dine-in' | 'takeaway'
  activeCategory: 'hits',
  activeFilter: 'all',
  searchQuery: '',
  bannerPos: 'top',     // 'top' | 'bottom' | 'off'

  // Карточка товара
  currentItemId: 'shaurma-mushroom',
  currentSizeKey: 'XL',
  currentModTab: 'sauces',
  selectedMods: {},
  selectedModsOrder: [],
  removedIngs: {},
  cardQty: 1,
  drawerOpen: false,

  // Дизайн и Студия
  glassTheme: 'dark',   // 'dark' | 'light'
  photoMode: 'png',     // 'png' | 'jpg'
  sheetBlur: 26,
  sheetAlpha: 0.58,
  photoScale: 100,
  photoOffsetY: 0,
  sheetTop: 610,
  xray: false,
  customPhotos: {},

  // Корзина, Айко и оплата
  cart: [],
  loyalty: { connected: false, phone: '', name: 'Гость', balance: 240, useBonuses: false },
  promoCode: '',
  lastOrderTotal: 0
};

window.Kiosk.getProduct = function(id) {
  var list = (window.KioskData && window.KioskData.PRODUCTS) || [];
  for (var i = 0; i < list.length; i++) {
    if (list[i].id === id) return list[i];
  }
  return list[0];
};

window.Kiosk.showToast = function(text) {
  var el = document.getElementById('kiosk-toast');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(window.Kiosk._toastTimer);
  window.Kiosk._toastTimer = setTimeout(function() {
    el.classList.remove('show');
  }, 2200);
};
