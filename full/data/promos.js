window.KioskData = window.KioskData || {};
window.KioskData.IDLE_SLIDES = [
  { cls: 's0', kicker: '🔥 Сочная новинка', title: 'СВИНИНА<br/>В ИГРЕ', desc: 'Сочная шаурма со свининой на углях, хрустящими овощами и соусом барбекю.', price: '299 ₽', sub: 'Уже в меню', type: 'shaurma' },
  { cls: 's1', kicker: '⭐ Хит продаж', title: 'ГРИБНАЯ<br/>ШАУРМА XXL', desc: 'Сливочно-грибной соус, обжаренные шампиньоны, курочка гриль и моцарелла.', price: '399 ₽', sub: '520 г сочности', type: 'shaurma' },
  { cls: 's2', kicker: '💸 Выгода 140 ₽', title: 'КОМБО<br/>ЭТО БАЗА', desc: 'Любимая шаурма + хрустящий картофель фри + освежающий напиток.', price: '499 ₽', sub: 'вместо 639 ₽', type: 'combo' }
];
window.KioskData.VIDEO_STRIP = {
  videoUrl: 'assets/video/promo.mp4',
  durationMs: 5000,
  scenes: [
    { title: 'ГРИБНАЯ ШАУРМА XXL', sub: 'Сливочно-грибной соус и шампиньоны · 399 ₽', glow: '#EB7A67', itemId: 'shaurma-mushroom' },
    { title: 'СВИНИНА В ИГРЕ', sub: 'Новая сочная шаурма на углях · 299 ₽', glow: '#F59E0B', itemId: 'shaurma-pork' },
    { title: 'КОМБО «ЭТО БАЗА»', sub: 'Шаурма + Фри + Напиток за 499 ₽ (выгода 140 ₽)', glow: '#1D9A52', screen: 'combo' }
  ]
};
window.KioskData.COMBO_SLOTS = [
  { id: 'main', label: '1. Основное', title: '1. Выберите основное блюдо', opts: [{ id: 'cm-sh', name: 'Грибная Шаурма XL', extra: 0, ico: '🌯' }, { id: 'cm-bg', name: 'Бургер Гриб Мой', extra: 0, ico: '🍔' }, { id: 'cm-xxl', name: 'Грибная Шаурма XXL', extra: 50, ico: '🌯' }] },
  { id: 'snack', label: '2. Закуска', title: '2. Выберите закуску', opts: [{ id: 'cs-fries', name: 'Картофель фри M', extra: 0, ico: '🍟' }, { id: 'cs-nug', name: 'Наггетсы 6 шт', extra: 40, ico: '🍗' }] },
  { id: 'drink', label: '3. Напиток', title: '3. Выберите напиток', opts: [{ id: 'cd-cola', name: 'Кола 0.4 л', extra: 0, ico: '🥤' }, { id: 'cd-bt', name: 'Bubble Tea Манго', extra: 70, ico: '🧋' }] }
];
window.KioskData.UPSELLS = [
  { id: 'up-sauce', name: 'Сырный соус', price: 49, ico: '🧀' },
  { id: 'up-fries', name: 'Картофель фри M', price: 149, ico: '🍟' },
  { id: 'up-cola', name: 'Кола 0.4 л', price: 129, ico: '🥤' }
];
