window.Kiosk = window.Kiosk || {};

window.Kiosk.DEFAULT_PREFS = {
  cardLayout: 'glass',
  kbzhuMode: 'dish',
  glassTheme: 'dark',
  mediaMode: 'video',
  photoMode: 'png',
  sheetBlur: 26,
  sheetAlpha: 0.58,
  glassTintHex: '#12161F',
  glassTintStrength: 12,
  glassSat: 135,
  photoScale: 100,
  photoOffsetY: 0,
  baseSheetTop: 600,
  autoFitSheet: true,
  upsellOnAdd: true,
  demoHideSizes: false,
  demoHideWeight: false,
  demoHideRemovable: false,
  demoHideModifiers: false,
  demoHideQty: false,
  dealAnimMode: 'pulse',
  steamMode: 'hot',
  bannerPos: 'top'
};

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
  modsLandingOpen: false,

  // Дизайн и Студия
  cardLayout: 'glass',
  kbzhuMode: 'dish',  // 'glass' (Вид А, базовый v55) | 'split' (Вид Б) | 'bento' (Вид В) | 'auto'
  splitActiveTab: null,
  bentoActiveGroup: 'all',
  glassTheme: 'dark',   // 'dark' | 'light'
  mediaMode: 'video',   // 'video' | 'photo'
  photoMode: 'png',     // 'png' | 'jpg'
  sheetBlur: 26,
  sheetAlpha: 0.58,
  glassTintHex: '#12161F',
  glassTintStrength: 12,
  glassSat: 135,
  photoScale: 100,
  photoOffsetY: 0,
  baseSheetTop: 600,
  sheetTop: 600,
  autoFitSheet: true,
  upsellOnAdd: true,
  demoHideSizes: false,
  demoHideWeight: false,
  demoHideRemovable: false,
  demoHideModifiers: false,
  demoHideQty: false,
  dealAnimMode: 'pulse',
  steamMode: 'hot',
  studioOpen: false,
  hintsMode: false,
  xray: false,
  customPhotos: {},
  customModPhotos: {},
  customCardVideos: {},

  // Корзина, Айко и оплата
  cart: [],
  editingCartIndex: null,
  loyalty: {
    connected: false,
    phone: '',
    name: 'Влад',
    tier: 'Свой человек',
    cashbackPercent: 7,
    totalSpent: 4400,
    nextTierTarget: 5000,
    nextTierName: 'Легенда 10%',
    coffeeStamps: 4,
    coffeeStampsGoal: 5,
    balance: 240,
    useBonuses: false,
    doubleCashbackCombo: false,
    history: [
      {
        id: 'chk-418',
        date: '14 дек, 13:42',
        checkNum: '#418',
        itemsSummary: 'Комбо «Это База», Капучино 0.4 л',
        reorderItems: [
          { productId: 'shaurma-mushroom', sizeKey: 'XL', qty: 1 },
          { productId: 'coffee-cappuccino', sizeKey: '0.4', qty: 1 }
        ],
        total: 668,
        earned: 47,
        spent: 0
      },
      {
        id: 'chk-392',
        date: '09 дек, 19:15',
        checkNum: '#392',
        itemsSummary: 'Грибная Шаурма XXL, Картофель Фри M',
        reorderItems: [
          { productId: 'shaurma-mushroom', sizeKey: 'XXL', qty: 1 },
          { productId: 'snacks-fries', sizeKey: 'M', qty: 1 }
        ],
        total: 558,
        earned: 31,
        spent: 120
      },
      {
        id: 'chk-361',
        date: '02 дек, 14:08',
        checkNum: '#361',
        itemsSummary: 'Smash Бургер Грибной, Bubble Juice Манго 0.4',
        reorderItems: [
          { productId: 'burger-smash-mush', sizeKey: 'M', qty: 1 },
          { productId: 'bubble-mango', sizeKey: '0.4', qty: 1 }
        ],
        total: 638,
        earned: 45,
        spent: 0
      },
      {
        id: 'chk-welcome',
        date: '25 ноя, 12:00',
        checkNum: 'Бонус',
        itemsSummary: 'Приветственные баллы за регистрацию в iikoCard',
        reorderItems: [],
        total: 0,
        earned: 50,
        spent: 0
      }
    ]
  },
  promoCode: '',
  lastOrderTotal: 0
};

window.Kiosk.CUSTOM_MEDIA_KEY = 'eto_baza_kiosk_custom_media_v1';

window.Kiosk.loadCustomMedia = function() {
  var st = window.Kiosk.state;
  st.customPhotos = st.customPhotos || {};
  st.customModPhotos = st.customModPhotos || {};

  // 1. Сначала подхватываем фото из файла data/my-custom-assets.js (если пользователь сохранял файл)
  try {
    if (window.KioskSavedCustomPhotos && typeof window.KioskSavedCustomPhotos === 'object') {
      Object.keys(window.KioskSavedCustomPhotos).forEach(function(itemId) {
        st.customPhotos[itemId] = Object.assign({}, window.KioskSavedCustomPhotos[itemId], st.customPhotos[itemId] || {});
      });
    }
    if (window.KioskSavedCustomModPhotos && typeof window.KioskSavedCustomModPhotos === 'object') {
      st.customModPhotos = Object.assign({}, window.KioskSavedCustomModPhotos, st.customModPhotos);
    }
  } catch (e) {}

  // 2. Затем накладываем фото из постоянного хранилища браузера (localStorage), чтобы они не стирались при F5 и обновлении сборки
  try {
    var rawMedia = localStorage.getItem(window.Kiosk.CUSTOM_MEDIA_KEY);
    if (rawMedia) {
      var parsed = JSON.parse(rawMedia);
      if (parsed && parsed.customPhotos && typeof parsed.customPhotos === 'object') {
        Object.keys(parsed.customPhotos).forEach(function(itemId) {
          st.customPhotos[itemId] = Object.assign({}, st.customPhotos[itemId] || {}, parsed.customPhotos[itemId]);
        });
      }
      if (parsed && parsed.customModPhotos && typeof parsed.customModPhotos === 'object') {
        st.customModPhotos = Object.assign({}, st.customModPhotos, parsed.customModPhotos);
      }
    }
  } catch (e) {}
};

window.Kiosk.saveCustomMedia = function() {
  try {
    var st = window.Kiosk.state || {};
    var payload = {
      customPhotos: st.customPhotos || {},
      customModPhotos: st.customModPhotos || {}
    };
    localStorage.setItem(window.Kiosk.CUSTOM_MEDIA_KEY, JSON.stringify(payload));
    return true;
  } catch (e) {
    if (window.Kiosk.showToast) {
      window.Kiosk.showToast('⚠️ Память браузера заполнена — нажмите «Скачать мои фото» в Настройке');
    }
    return false;
  }
};

window.Kiosk.exportCustomMediaFile = function() {
  var st = window.Kiosk.state || {};
  var photos = st.customPhotos || {};
  var modPhotos = st.customModPhotos || {};
  var code =
    '// Автосохранённые фото киоска «Это база» (положите в папку full/data/my-custom-assets.js)\n' +
    'window.KioskSavedCustomPhotos = ' + JSON.stringify(photos, null, 2) + ';\n' +
    'window.KioskSavedCustomModPhotos = ' + JSON.stringify(modPhotos, null, 2) + ';\n';
  var blob = new Blob([code], { type: 'application/javascript;charset=utf-8' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url;
  a.download = 'my-custom-assets.js';
  document.body.appendChild(a);
  a.click();
  setTimeout(function() {
    if (a.parentNode) a.parentNode.removeChild(a);
    URL.revokeObjectURL(url);
  }, 200);
  if (window.Kiosk.showToast) {
    window.Kiosk.showToast('💾 Файл my-custom-assets.js скачан (положите его в full/data/)');
  }
};

window.Kiosk.loadPrefs = function() {
  try {
    var raw = localStorage.getItem('eto_baza_kiosk_prefs_v13');
    if (raw) {
      var saved = JSON.parse(raw);
      Object.keys(window.Kiosk.DEFAULT_PREFS).forEach(function(k) {
        if (saved[k] !== undefined) window.Kiosk.state[k] = saved[k];
      });
      window.Kiosk.state.sheetTop = window.Kiosk.state.baseSheetTop;
    }
  } catch (e) {}
  window.Kiosk.loadCustomMedia();
};

window.Kiosk.savePrefs = function() {
  try {
    var payload = {};
    Object.keys(window.Kiosk.DEFAULT_PREFS).forEach(function(k) {
      payload[k] = window.Kiosk.state[k];
    });
    localStorage.setItem('eto_baza_kiosk_prefs_v13', JSON.stringify(payload));
  } catch (e) {}
  window.Kiosk.saveCustomMedia();
};

window.Kiosk.resetPrefs = function() {
  Object.keys(window.Kiosk.DEFAULT_PREFS).forEach(function(k) {
    window.Kiosk.state[k] = window.Kiosk.DEFAULT_PREFS[k];
  });
  window.Kiosk.state.sheetTop = window.Kiosk.state.baseSheetTop;
  // Загруженные пользователем фото (стаканчики капучино и др.) НЕ стираем при сбросе настроек макета
  window.Kiosk.state.customCardVideos = {};
  try { localStorage.removeItem('eto_baza_kiosk_prefs_v13'); } catch (e) {}
};

window.Kiosk.loadPrefs();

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

window.Kiosk.isHotDish = function(prod) {
  if (!prod) return true;
  var hotCats = ['hits', 'shaurma', 'burgers', 'pizza', 'combo', 'bento', 'rolls', 'snacks', 'coffee'];
  return hotCats.indexOf(prod.category) !== -1;
};
