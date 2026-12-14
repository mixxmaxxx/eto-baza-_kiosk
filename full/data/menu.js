window.KioskData = window.KioskData || {};
window.KioskData.FILTERS = [
  { id: 'all', label: 'Все' }, { id: 'hit', label: '🔥 Хит' }, { id: 'new', label: '✨ Новинки' },
  { id: 'profit', label: '💸 Выгодно' }, { id: 'nopork', label: '🍗 Без свинины' }, { id: 'spicy', label: '🌶 Острое' }
];
window.KioskData.MODIFIER_GROUPS = {
  shaurma: [
    { id: 'sauces', name: 'Соусы', items: [{ id: 's-garlic', name: 'Чесночный соус', price: 45, ico: '🧄' }, { id: 's-cheese', name: 'Сырный соус', price: 49, ico: '🧀' }, { id: 's-bbq', name: 'Соус Барбекю', price: 49, ico: '🔥' }] },
    { id: 'cheese', name: 'Сыры', items: [{ id: 'c-cheddar', name: 'Сыр Чеддер', price: 59, ico: '🧀' }, { id: 'c-mozz', name: 'Моцарелла', price: 65, ico: '🧀' }] },
    { id: 'meat', name: 'Мясо и грибы', items: [{ id: 'm-bacon', name: 'Бекон хрустящий', price: 69, ico: '🥓' }, { id: 'm-mush', name: 'Жареные грибы', price: 55, ico: '🍄' }, { id: 'm-chick', name: 'Двойная курочка', price: 99, ico: '🍗' }] },
    { id: 'veg', name: 'Овощи', items: [{ id: 'v-jal', name: 'Халапеньо', price: 39, ico: '🌶' }, { id: 'v-pick', name: 'Огурцы марин.', price: 29, ico: '🥒' }] }
  ],
  burger: [{ id: 'b-add', name: 'К бургеру', items: [{ id: 'b-patty', name: 'Доп. котлета', price: 119, ico: '🥩' }, { id: 'b-cheddar', name: 'Сыр Чеддер', price: 59, ico: '🧀' }, { id: 'b-bacon', name: 'Бекон', price: 69, ico: '🥓' }] }],
  pizza: [{ id: 'p-add', name: 'Бортик и топпинги', items: [{ id: 'p-rim', name: 'Сырный бортик', price: 149, ico: '🧀' }, { id: 'p-pep', name: 'Пепперони', price: 79, ico: '🍕' }] }],
  drinks: [{ id: 'd-add', name: 'Топпинги', items: [{ id: 'd-tap', name: 'Тапиока', price: 49, ico: '🧋' }, { id: 'd-mango', name: 'Джус-боллы', price: 59, ico: '🥭' }] }]
};
window.KioskData.CATEGORIES = [
  { id: 'hits', name: 'Хиты и акции', ico: '🔥' }, { id: 'shaurma', name: 'Шаурма', ico: '🌯' },
  { id: 'burgers', name: 'Бургеры', ico: '🍔' }, { id: 'pizza', name: 'Пицца', ico: '🍕' },
  { id: 'combo', name: 'Комбо-наборы', ico: '🎁' }, { id: 'bento', name: 'Бенто-ланчи', ico: '🍱' },
  { id: 'hotdogs', name: 'Хот-доги', ico: '🌭' }, { id: 'snacks', name: 'Снеки и фри', ico: '🍟' },
  { id: 'sauces', name: 'Соусы', ico: '🥣' }, { id: 'bubble', name: 'Bubble Tea', ico: '🧋' },
  { id: 'coffee', name: 'Кофе и чай', ico: '☕' }, { id: 'desserts', name: 'Десерты', ico: '🍰' }
];
window.KioskData.PRODUCTS = [
  { id: 'shaurma-mushroom', cat: 'shaurma', name: 'Грибная Шаурма', featured: true, price: 349, weight: 410, kcal: 688, badge: 'ХИТ', type: 'shaurma', modKey: 'shaurma', tags: ['hit', 'nopork'], desc: 'Курочка гриль, обжаренные шампиньоны в сливочно-грибном соусе, моцарелла и свежие овощи.', removable: ['Томаты', 'Огурец', 'Красный лук', 'Капуста'], sizes: [{ id: 'L', label: 'L', weight: 320, price: 299, kcal: 538, scale: 0.84, img: 'assets/img/shaurma-mushroom-l.png' }, { id: 'XL', label: 'XL', weight: 410, price: 349, kcal: 688, scale: 1.00, img: 'assets/img/shaurma-mushroom-xl.png' }, { id: 'XXL', label: 'XXL', weight: 520, price: 399, kcal: 874, scale: 1.15, img: 'assets/img/shaurma-mushroom-xxl.png' }] },
  { id: 'shaurma-pork', cat: 'shaurma', name: 'Свинина в игре', price: 299, weight: 390, kcal: 710, badge: 'НОВИНКА', type: 'shaurma', modKey: 'shaurma', tags: ['new', 'hit'], desc: 'Свинина на углях, хрустящие овощи и соус барбекю.', removable: ['Красный лук', 'Огурец'], sizes: [{ id: 'L', label: 'L', weight: 310, price: 249, kcal: 560, scale: 0.84 }, { id: 'XL', label: 'XL', weight: 390, price: 299, kcal: 710, scale: 1.00 }, { id: 'XXL', label: 'XXL', weight: 490, price: 349, kcal: 890, scale: 1.15 }] },
  { id: 'shaurma-spicy', cat: 'shaurma', name: 'BLACK BBQ Острая', price: 349, weight: 400, kcal: 690, badge: 'ОСТРОЕ', type: 'shaurma', modKey: 'shaurma', tags: ['spicy', 'nopork'], desc: 'Чёрный лаваш, курочка гриль, халапеньо и острый барбекю.', removable: ['Халапеньо'] },
  { id: 'burger-grib', cat: 'burgers', name: 'Бургер «Гриб Мой»', price: 349, weight: 310, kcal: 720, badge: 'ХИТ', type: 'burger', modKey: 'burger', tags: ['hit', 'nopork'], desc: 'Говяжья котлета, чеддер и сливочно-грибной соус.', removable: ['Лук', 'Огурцы'] },
  { id: 'pizza-pep', cat: 'pizza', name: 'K-Pizza Пепперони', price: 499, weight: 520, kcal: 1240, badge: 'ХИТ', type: 'pizza', modKey: 'pizza', tags: ['hit', 'spicy'], desc: 'Томатный соус, моцарелла и пепперони.', removable: [] },
  { id: 'combo-baza', cat: 'combo', name: 'Комбо «Это База»', isCombo: true, price: 499, weight: 780, kcal: 1120, badge: 'ВЫГОДНО', type: 'combo', modKey: 'shaurma', tags: ['profit', 'hit', 'nopork'], desc: 'Шаурма XL + Фри M + Напиток 0.4 л.', removable: [] },
  { id: 'bento-1', cat: 'bento', name: 'Бенто-ланч №1', price: 399, weight: 460, kcal: 690, badge: 'ВЫГОДНО', type: 'combo', modKey: 'shaurma', tags: ['profit', 'nopork'], desc: 'Рис с курочкой терияки, омлет и булочка.', removable: ['Кунжут'] },
  { id: 'hotdog-1', cat: 'hotdogs', name: 'Хот-дог Датский', price: 249, weight: 230, kcal: 540, type: 'shaurma', modKey: 'shaurma', tags: ['nopork'], desc: 'Хрустящий лук, сосиска на гриле и горчичный соус.', removable: ['Лук'] },
  { id: 'snack-fries', cat: 'snacks', name: 'Картофель фри M', price: 149, weight: 120, kcal: 340, badge: 'ХИТ', type: 'fries', modKey: 'shaurma', tags: ['hit', 'nopork'], desc: 'Золотистый картофель фри с морской солью.', removable: [] },
  { id: 'sauce-cheese', cat: 'sauces', name: 'Сырный соус', price: 49, weight: 30, kcal: 95, type: 'drink', modKey: 'shaurma', tags: ['nopork'], desc: 'Густой сливочно-сырный соус.', removable: [] },
  { id: 'bubble-mango', cat: 'bubble', name: 'Bubble Tea Манго', price: 249, weight: 400, kcal: 210, badge: 'НОВИНКА', type: 'drink', modKey: 'drinks', tags: ['new', 'nopork'], desc: 'Фруктовый микс с джус-боллами манго.', removable: [] },
  { id: 'coffee-latte', cat: 'coffee', name: 'Латте Карамель', price: 199, weight: 350, kcal: 190, type: 'drink', modKey: 'drinks', tags: ['nopork'], desc: 'Эспрессо с молочной пенкой и карамелью.', removable: [] },
  { id: 'dessert-cheese', cat: 'desserts', name: 'Чизкейк Нью-Йорк', price: 249, weight: 130, kcal: 410, type: 'burger', modKey: 'drinks', tags: ['nopork'], desc: 'Классический сливочный чизкейк.', removable: [] }
];
window.KioskData.getFallbackSVG = function (type) {
  if (type === 'burger') return '<svg viewBox="0 0 640 420" fill="none"><rect x="150" y="275" width="340" height="62" rx="30" fill="#E8A252"/><rect x="135" y="218" width="370" height="62" rx="28" fill="#7D3E21"/><path d="M145 218H495L435 256L320 226L205 256L145 218Z" fill="#FFC83D"/><path d="M150 185C150 92 220 55 320 55C420 55 490 92 490 185H150Z" fill="#EB9F4B"/></svg>';
  if (type === 'pizza') return '<svg viewBox="0 0 640 420" fill="none"><circle cx="320" cy="205" r="165" fill="#E8A95B" stroke="#C98336" stroke-width="10"/><circle cx="320" cy="205" r="136" fill="#FFD15C"/><circle cx="265" cy="155" r="24" fill="#D94436"/><circle cx="375" cy="168" r="24" fill="#D94436"/><circle cx="320" cy="255" r="24" fill="#D94436"/></svg>';
  if (type === 'drink') return '<svg viewBox="0 0 640 420" fill="none"><path d="M210 106H430L400 356H240L210 106Z" fill="#F59E0B" stroke="#D97706" stroke-width="8"/><rect x="196" y="92" width="248" height="24" rx="12" fill="#E5E7EB"/></svg>';
  if (type === 'fries') return '<svg viewBox="0 0 640 420" fill="none"><rect x="235" y="45" width="34" height="175" rx="10" fill="#FFD14D"/><rect x="295" y="35" width="34" height="185" rx="10" fill="#F8C63D"/><rect x="355" y="50" width="34" height="170" rx="10" fill="#FFD14D"/><path d="M195 168H445L412 356H228L195 168Z" fill="#EB7A67"/></svg>';
  return '<svg viewBox="0 0 640 420" fill="none"><g transform="rotate(-10 320 190)"><rect x="74" y="68" width="434" height="150" rx="75" fill="#F4D39B" stroke="#C98D44" stroke-width="5"/><ellipse cx="488" cy="143" rx="46" ry="70" fill="#FFF7E8" stroke="#C98D44" stroke-width="5"/><circle cx="478" cy="116" r="22" fill="#46A854"/><circle cx="498" cy="150" r="24" fill="#9A4E24"/></g><g transform="rotate(6 320 248)"><rect x="62" y="176" width="472" height="164" rx="82" fill="#F7DCAA" stroke="#C5883E" stroke-width="5"/><ellipse cx="514" cy="258" rx="52" ry="78" fill="#FFF6E5" stroke="#C5883E" stroke-width="5"/><circle cx="512" cy="254" r="28" fill="#9A4E24"/><circle cx="492" cy="282" r="21" fill="#E53935"/></g></svg>';
};
