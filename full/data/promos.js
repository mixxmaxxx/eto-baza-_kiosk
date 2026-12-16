window.KioskData = window.KioskData || {};

window.KioskData.IDLE_SLIDES = [
  {
    bg: 'radial-gradient(circle at 75% 25%, #3B1C19 0%, #141416 68%)',
    tag: 'НОВИНКА СЕЗОНА',
    title: 'Грибная Шаурма XXL',
    sub: 'Жареные шампиньоны, нежный сливочно-грибной соус и курица гриль в хрустящем лаваше',
    price: '399 ₽',
    oldPrice: '459 ₽',
    svgType: 'shaurma',
    img: 'assets/img/shaurma-mushroom-alpha.png',
    targetScreen: 'card',
    targetItemId: 'shaurma-mushroom'
  },
  {
    bg: 'radial-gradient(circle at 25% 30%, #3A2512 0%, #141416 68%)',
    tag: 'СВИНИНА В ИГРЕ',
    title: 'Сочная свинина на гриле',
    sub: 'Свиная шея на углях, дымный соус BBQ, маринованный лук и свежие томаты',
    price: '369 ₽',
    oldPrice: '419 ₽',
    svgType: 'shaurma',
    targetScreen: 'card',
    targetItemId: 'shaurma-pork'
  },
  {
    bg: 'radial-gradient(circle at 70% 35%, #122E21 0%, #141416 68%)',
    tag: 'ВЫГОДА ДО −25%',
    title: 'Собери Комбо «Это База»',
    sub: 'Шаурма или Smash-бургер + хрустящий картофель фри + любимый напиток 0.4 л',
    price: '499 ₽',
    oldPrice: '660 ₽',
    svgType: 'combo',
    targetScreen: 'combo'
  }
];

window.KioskData.VIDEO_STRIP = {
  videoUrl: 'assets/video/promo.mp4',
  scenes: [
    { tag: 'ХИТ СЕЗОНА', title: 'Грибная Шаурма XXL', sub: 'Жареные шампиньоны и сливочно-грибной соус', cta: 'Выбрать · 399 ₽', targetScreen: 'card', targetItemId: 'shaurma-mushroom', accent: '#EB7A67' },
    { tag: 'СВИНИНА В ИГРЕ', title: 'Шаурма со свининой гриль', sub: 'Сочная свиная шея на углях и фирменный BBQ', cta: 'Попробовать · 369 ₽', targetScreen: 'card', targetItemId: 'shaurma-pork', accent: '#F59E0B' },
    { tag: 'ВЫГОДА −25%', title: 'Комбо «Это База»', sub: 'Основное + картофель фри + напиток 0.4 л', cta: 'Собрать · 499 ₽', targetScreen: 'combo', accent: '#16A34A' }
  ]
};

window.KioskData.COMBO_SLOTS = [
  {
    id: 'main',
    title: '1. Основное блюдо',
    catalogCategories: ['shaurma', 'burgers', 'hits'],
    options: [
      { id: 'c-sh-classic', productId: 'shaurma-classic', sizeKey: 'XL', name: 'Шаурма Классик XL', icon: '🌯', extra: 0 },
      { id: 'c-sh-mush', productId: 'shaurma-mushroom', sizeKey: 'XL', name: 'Грибная Шаурма XL', icon: '🍄', extra: 49 },
      { id: 'c-bg-smash', productId: 'burger-smash-mush', sizeKey: 'M', name: 'Smash Бургер Грибной', icon: '🍔', extra: 69 }
    ]
  },
  {
    id: 'snack',
    title: '2. Закуска',
    catalogCategories: ['snacks', 'rolls'],
    options: [
      { id: 'c-fries', productId: 'snacks-fries', sizeKey: 'M', name: 'Картофель Фри M', icon: '🍟', extra: 0 },
      { id: 'c-nuggets', productId: 'snacks-nuggets', sizeKey: '6', name: 'Наггетсы 6 шт', icon: '🍗', extra: 39 },
      { id: 'c-cheese-sticks', productId: 'snacks-cheese', sizeKey: '5', name: 'Сырные палочки 5 шт', icon: '🧀', extra: 59 }
    ]
  },
  {
    id: 'drink',
    title: '3. Напиток 0.4 л',
    catalogCategories: ['bubble', 'coffee'],
    options: [
      { id: 'c-cola', productId: 'coffee-cappuccino', sizeKey: '0.4', name: 'Капучино 0.4 л', icon: '☕', extra: 0 },
      { id: 'c-latte', productId: 'coffee-latte', sizeKey: '0.4', name: 'Латте на зерне 0.4', icon: '🥛', extra: 39 },
      { id: 'c-bubble', productId: 'bubble-mango', sizeKey: '0.4', name: 'Bubble Juice Манго', icon: '🧋', extra: 69 }
    ]
  }
];

window.KioskData.UPSELLS = [
  // Топ-4 показаны сразу в кратком списке
  { id: 'u-fries', cat: 'Снеки', productId: 'snacks-fries', sizeKey: 'M', name: 'Картофель Фри M', sub: 'Хрустящий с морской солью', icon: '🍟', price: 159 },
  { id: 'u-sauce', cat: 'Соусы', productId: 'sauce-mush-cup', sizeKey: '40', name: 'Соус Сливочно-грибной', sub: 'Фирменный дип, 40 г', icon: '🥫', price: 49 },
  { id: 'u-bubble', cat: 'Напитки', productId: 'bubble-mango', sizeKey: '0.4', name: 'Bubble Juice Манго 0.4', sub: 'С джус-боллами, 400 мл', icon: '🧋', price: 249 },
  { id: 'u-latte', cat: 'Напитки', productId: 'coffee-latte', sizeKey: '0.4', name: 'Латте на зерне 0.4', sub: '100% арабика, 400 мл', icon: '☕', price: 219 },

  // Полный список (раскрывается по кнопке «Ещё / Весь список»)
  { id: 'u-nuggets', cat: 'Снеки', productId: 'snacks-nuggets', sizeKey: '6', name: 'Куриные наггетсы 6 шт', sub: 'Золотистая панировка', icon: '🍗', price: 169 },
  { id: 'u-cheese-sticks', cat: 'Снеки', productId: 'snacks-cheese', sizeKey: '5', name: 'Сырные палочки 5 шт', sub: 'Тягучая моцарелла', icon: '🧀', price: 219 },
  { id: 'u-sauce-garlic', cat: 'Соусы', productId: 'sauce-garlic-cup', sizeKey: '40', name: 'Соус Чесночный фирменный', sub: 'Свежий чеснок и зелень, 40 г', icon: '🧄', price: 39 },
  { id: 'u-sauce-cheese', cat: 'Соусы', productId: 'sauce-cheese-cup', sizeKey: '40', name: 'Соус Сырный Heinz', sub: 'Густой сырный дип, 40 г', icon: '🧀', price: 45 },
  { id: 'u-bubble-berry', cat: 'Напитки', productId: 'bubble-berry', sizeKey: '0.4', name: 'Bubble Tea Ягодный 0.4', sub: 'С тапиокой и джус-боллами', icon: '🫐', price: 259 },
  { id: 'u-cappuccino', cat: 'Напитки', productId: 'coffee-cappuccino', sizeKey: '0.3', name: 'Капучино 0.3', sub: '100% арабика, плотная пенка', icon: '☕', price: 169 },
  { id: 'u-donut', cat: 'Десерты', productId: 'dessert-donut', sizeKey: 'STD', name: 'Донат Шоколадный', sub: 'Бельгийская шоколадная глазурь', icon: '🍩', price: 119 },
  { id: 'u-cheesecake', cat: 'Десерты', productId: 'dessert-cheesecake', sizeKey: 'STD', name: 'Чизкейк Нью-Йорк', sub: 'Сливочный на песочной основе', icon: '🍰', price: 199 }
];

window.KioskData.PROMOCODES = {
  'ST30': { type: 'percent', value: 30, label: 'Скидка 30% по купону ST30' },
  'ЯК-26': { type: 'fixed', value: 150, label: 'Скидка 150 ₽ по купону ЯК-26' }
};
