window.KioskData = window.KioskData || {};

window.KioskData.IDLE_SLIDES = [
  {
    type: 'video',
    video: 'assets/video/idle-promo-1.mp4',
    poster: 'assets/img/shaurma-mushroom-bg.jpg',
    durationMs: 10000,
    ctaText: 'Перейти в каталог'
  },
  {
    type: 'product',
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
    type: 'product',
    bg: 'radial-gradient(circle at 25% 30%, #3A2512 0%, #141416 68%)',
    tag: 'СВИНИНА В ИГРЕ',
    title: 'Сочная свинина на гриле',
    sub: 'Свиная шея на углях, дымный соус BBQ, маринованный лук и свежие томаты',
    price: '369 ₽',
    oldPrice: '419 ₽',
    svgType: 'shaurma',
    img: 'assets/img/shaurma-pork-alpha.png',
    targetScreen: 'card',
    targetItemId: 'shaurma-pork'
  },
  {
    type: 'product',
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
    options: [
      { id: 'c-noodle-cream', productId: 'bento-mushroom', name: 'Лапша сливочная с яйцом и лаймом', img: 'assets/img/combo-icons/noodle-cream-1.png', icon: '🍜', extra: 0, desc: 'Сытная лапша в сливочном бульоне с яйцом, зеленью, перцем и лаймом' },
      { id: 'c-noodle-spicy', productId: 'bento-teriyaki', name: 'Лапша пряная с бульоном и лаймом', img: 'assets/img/combo-icons/noodle-spicy-2.png', icon: '🍲', extra: 39, desc: 'Ароматная лапша в пряном бульоне с яйцом, лаймом и зеленью' },
      { id: 'c-noodle-miso', productId: 'shaurma-mushroom', name: 'Лапша с грибами, кунжутом и лаймом', img: 'assets/img/combo-icons/noodle-miso-3.png', icon: '🍄', extra: 49, desc: 'Лапша с грибами, яйцом, кунжутом, перцем чили и лаймом' },
      { id: 'c-burger-smash', productId: 'burger-smash-mush', name: 'Smash Бургер с сыром и огурцами', img: 'assets/img/combo-icons/burger-smash-classic.png', icon: '🍔', extra: 69, desc: 'Сочный бургер на булочке с кунжутом, котлетой, сыром, маринованными огурцами и красным луком' }
    ]
  },
  {
    id: 'snack',
    title: '2. Закуска',
    options: [
      { id: 'c-fries-sauce', productId: 'snacks-fries', name: 'Картофель фри с соусом', img: 'assets/img/combo-icons/fries-sauce.png', icon: '🍟', extra: 0, desc: 'Золотистый картофель фри со специями и соус в креманке' },
      { id: 'c-strips-chili', productId: 'snacks-nuggets', name: 'Стрипсы с соусом свит-чили', img: 'assets/img/combo-icons/strips-sweet-chili.png', icon: '🍗', extra: 39, desc: 'Хрустящие куриные стрипсы в панировке с кисло-сладким соусом' },
      { id: 'c-pickles-sesame', productId: 'snacks-cheese', name: 'Огурчики с кунжутом и чили', img: 'assets/img/combo-icons/pickles-sesame.png', icon: '🥒', extra: 19, desc: 'Хрустящие маринованные огурчики в пряной заправке с кунжутом' }
    ]
  },
  {
    id: 'sweet',
    title: '3. Выпечка и десерт',
    options: [
      { id: 'c-muffin-choco', productId: 'dessert-donut', name: 'Маффин шоколадный', img: 'assets/img/combo-icons/muffin-choco.png', icon: '🧁', extra: 0, desc: 'Пышный шоколадный маффин в бумажной капсуле' },
      { id: 'c-rondel-choco', productId: 'dessert-cheesecake', name: 'Рондель ассорти (шоколад)', img: 'assets/img/combo-icons/rondel-choco.png', icon: '🥐', extra: 29, desc: 'Слоёный рондель с шоколадной глазурью и начинкой' },
      { id: 'c-tartlet-nut', productId: 'dessert-donut', name: 'Тарталетка карамельно-ореховая', img: 'assets/img/combo-icons/tartlet-caramel-nut.png', icon: '🥧', extra: 39, desc: 'Песочная тарталетка с карамелью, орехами и шоколадной сеточкой' }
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
