window.Kiosk = window.Kiosk || {};
window.Kiosk.state = {
  screen: 'idle',
  dineMode: 'in',
  frostEnabled: true,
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
  comboSlot: 'main',
  comboSel: { main: 'cm-sh', snack: 'cs-fries', drink: 'cd-cola' },
  cart: [{ id: 'init-1', name: 'Грибная Шаурма (XL)', qty: 1, unitPrice: 349, mods: 'Чесночный соус', excl: '' }],
  loyaltyLogged: false,
  loyaltyBalance: 180,
  spendBonuses: false,
  promoCode: '',
  phoneDraft: '',
  queueNum: 'A47',
  queueStage: 'accepted'
};
window.Kiosk.getProduct = function (id) {
  return window.KioskData.PRODUCTS.find(function (p) { return p.id === id; }) || window.KioskData.PRODUCTS[0];
};
window.Kiosk.getCartStats = function () {
  const st = window.Kiosk.state;
  let count = 0, sub = 0;
  st.cart.forEach(function (it) { count += it.qty; sub += it.unitPrice * it.qty; });
  let promoDisc = 0;
  if (st.promoCode === 'ST30') promoDisc = Math.round(sub * 0.3);
  else if (st.promoCode === 'ЯК-26') promoDisc = Math.min(sub, 150);
  const afterPromo = Math.max(0, sub - promoDisc);
  const bonusDisc = (st.loyaltyLogged && st.spendBonuses) ? Math.min(st.loyaltyBalance, Math.floor(afterPromo * 0.5)) : 0;
  return { count: count, sub: sub, total: Math.max(0, afterPromo - bonusDisc), saved: promoDisc + bonusDisc };
};
window.Kiosk.showToast = function (msg) {
  const el = document.getElementById('kiosk-toast');
  if (!el) return;
  el.textContent = msg; el.classList.add('show');
  clearTimeout(window.Kiosk._tt);
  window.Kiosk._tt = setTimeout(function () { el.classList.remove('show'); }, 2200);
};
