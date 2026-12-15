window.KioskData = window.KioskData || {};

window.KioskData.FILTERS = [
  { id: 'all', label: 'Все меню' },
  { id: 'hit', label: '🔥 Хит' },
  { id: 'new', label: '✨ Новинки' },
  { id: 'deal', label: '💰 Выгодно' },
  { id: 'nopork', label: '🍗 Без свинины' },
  { id: 'spicy', label: '🌶 Острое' }
];

window.KioskData.MODIFIER_GROUPS = {
  shaurma: [
    {
      id: 'veg',
      name: 'Овощи и зелень',
      items: [
        { id: 'm-jalapeno', name: 'Халапеньо', price: 45, icon: '🌶', img: 'assets/img/mods/m-jalapeno.png' },
        { id: 'm-pickles', name: 'Огурчики марин.', price: 35, icon: '🥒', img: 'assets/img/mods/m-pickles.png' },
        { id: 'm-red-onion', name: 'Красный лук', price: 35, icon: '🧅', img: 'assets/img/mods/m-red-onion.png' },
        { id: 'm-herbs', name: 'Свежая зелень', price: 39, icon: '🌿', img: 'assets/img/mods/m-herbs.png' },
        { id: 'm-fries-in', name: 'Фри внутрь', price: 59, icon: '🍟', img: 'assets/img/mods/m-fries-in.png' },
        { id: 'm-fried-onion', name: 'Лук фри хрустящий', price: 39, icon: '🧅', img: 'assets/img/mods/m-fried-onion.png' }
      ]
    },
    {
      id: 'cheese',
      name: 'Сыры',
      items: [
        { id: 'm-mozz', name: 'Моцарелла тягучая', price: 69, icon: '🥛', img: 'assets/img/mods/m-mozz.png' },
        { id: 'm-feta', name: 'Сыр фета', price: 59, icon: '⬜', img: 'assets/img/mods/m-feta.png' },
        { id: 'm-cheddar', name: 'Двойной чеддер', price: 69, icon: '🧀', img: 'assets/img/mods/m-cheddar.png' },
        { id: 'm-parmesan', name: 'Пармезан тёртый', price: 69, icon: '🧀', img: 'assets/img/mods/m-parmesan.png' }
      ]
    },
    {
      id: 'meat',
      name: 'Мясо и грибы',
      items: [
        { id: 'm-mushrooms', name: 'Жареные шампиньоны', price: 69, icon: '🍄', img: 'assets/img/mods/m-mushrooms.png' },
        { id: 'm-chicken-extra', name: 'Курица гриль +80 г', price: 99, icon: '🍗', img: 'assets/img/mods/m-chicken-extra.png' },
        { id: 'm-bacon', name: 'Хрустящий бекон', price: 79, icon: '🥓', img: 'assets/img/mods/m-bacon.png' },
        { id: 'm-extra-meat', name: 'Двойное мясо', price: 119, icon: '🥩', img: 'assets/img/mods/m-extra-meat.png' },
        { id: 'm-pepperoni', name: 'Пепперони гриль', price: 79, icon: '🍕', img: 'assets/img/mods/m-pepperoni.png' }
      ]
    },
    {
      id: 'sauces',
      name: 'Соусы',
      items: [
        { id: 'm-sriracha', name: 'Шрирача острая', price: 45, icon: '🌶', img: 'assets/img/mods/m-sriracha.png' },
        { id: 'm-mush-sauce', name: 'Сливочно-грибной', price: 49, icon: '🍄', img: 'assets/img/mods/m-mush-sauce.png' },
        { id: 'm-garlic', name: 'Чесночный фирменный', price: 39, icon: '🧄', img: 'assets/img/mods/m-garlic.png' },
        { id: 'm-cheese-sauce', name: 'Сырный соус', price: 45, icon: '🧀', img: 'assets/img/mods/m-cheese-sauce.png' },
        { id: 'm-bbq', name: 'Барбекю дымный', price: 45, icon: '🔥', img: 'assets/img/mods/m-bbq.png' },
        { id: 'm-adjika', name: 'Аджика домашняя', price: 39, icon: '🥫', img: 'assets/img/mods/m-adjika.png' }
      ]
    }
  ],
  burger: [
    {
      id: 'patty',
      name: 'Котлета и бекон',
      items: [
        { id: 'b-patty', name: 'Доп. котлета говядина', price: 139, icon: '🥩' , img: 'assets/img/mods/b-patty.png' },
        { id: 'b-bacon', name: 'Бекон гриль', price: 79, icon: '🥓' , img: 'assets/img/mods/b-bacon.png' },
        { id: 'b-mush', name: 'Жареные шампиньоны', price: 69, icon: '🍄' , img: 'assets/img/mods/b-mush.png' }
      ]
    },
    {
      id: 'cheese',
      name: 'Сыр и соусы',
      items: [
        { id: 'b-cheddar', name: 'Ломтик чеддера', price: 59, icon: '🧀' , img: 'assets/img/mods/b-cheddar.png' },
        { id: 'b-mush-s', name: 'Сливочно-грибной', price: 49, icon: '🍄' , img: 'assets/img/mods/b-mush-s.png' },
        { id: 'b-jalapeno', name: 'Халапеньо', price: 45, icon: '🌶' , img: 'assets/img/mods/b-jalapeno.png' },
        { id: 'b-onion-fry', name: 'Лук фри', price: 39, icon: '🧅' , img: 'assets/img/mods/b-onion-fry.png' }
      ]
    }
  ],
  pizza: [
    {
      id: 'top',
      name: 'Топпинги',
      items: [
        { id: 'p-cheese-rim', name: 'Сырный борт', price: 149, icon: '🧀' , img: 'assets/img/mods/p-cheese-rim.png' },
        { id: 'p-pepp', name: 'Доп. пепперони', price: 99, icon: '🍕' , img: 'assets/img/mods/p-pepp.png' },
        { id: 'p-mush', name: 'Шампиньоны', price: 79, icon: '🍄' , img: 'assets/img/mods/p-mush.png' },
        { id: 'p-bacon', name: 'Бекон гриль', price: 89, icon: '🥓' , img: 'assets/img/mods/p-bacon.png' },
        { id: 'p-jal', name: 'Халапеньо', price: 59, icon: '🌶' , img: 'assets/img/mods/p-jal.png' }
      ]
    }
  ],
  snacks: [
    {
      id: 'dip',
      name: 'Соус к снекам',
      items: [
        { id: 's-cheese', name: 'Сырный соус', price: 45, icon: '🧀' , img: 'assets/img/mods/s-cheese.png' },
        { id: 's-mush', name: 'Сливочно-грибной', price: 49, icon: '🍄' , img: 'assets/img/mods/s-mush.png' },
        { id: 's-bbq', name: 'Барбекю', price: 45, icon: '🔥' , img: 'assets/img/mods/s-bbq.png' },
        { id: 's-garlic', name: 'Чесночный', price: 39, icon: '🧄' , img: 'assets/img/mods/s-garlic.png' }
      ]
    }
  ],
  drinks: [
    {
      id: 'ice',
      name: 'Добавки к напитку',
      items: [
        { id: 'd-tapioca', name: 'Шарики тапиоки', price: 59, icon: '🧋' , img: 'assets/img/mods/d-tapioca.png' },
        { id: 'd-balls', name: 'Джус-боллы манго', price: 59, icon: '🥭' , img: 'assets/img/mods/d-balls.png' },
        { id: 'd-syrup-van', name: 'Сироп ваниль', price: 39, icon: '🍯' , img: 'assets/img/mods/d-syrup-van.png' },
        { id: 'd-syrup-car', name: 'Солёная карамель', price: 39, icon: '🍮' , img: 'assets/img/mods/d-syrup-car.png' },
        { id: 'd-alt-milk', name: 'Кокосовое молоко', price: 59, icon: '🥥' , img: 'assets/img/mods/d-alt-milk.png' }
      ]
    }
  ]
};

window.KioskData.CATEGORIES = [
  { id: 'hits', name: 'Хиты и акции', icon: '🔥', svgType: 'shaurma', img: 'assets/img/cat-hits.png' },
  { id: 'shaurma', name: 'Шаурма', icon: '🌯', svgType: 'shaurma', img: 'assets/img/cat-shaurma.png' },
  { id: 'burgers', name: 'Бургеры', icon: '🍔', svgType: 'burger', img: 'assets/img/cat-burgers.png' },
  { id: 'pizza', name: 'Пицца', icon: '🍕', svgType: 'pizza', img: 'assets/img/cat-pizza.png' },
  { id: 'combo', name: 'Комбо-наборы', icon: '🎁', svgType: 'combo', img: 'assets/img/cat-combo.png' },
  { id: 'bento', name: 'Бенто-ланчи', icon: '🍱', svgType: 'bento', img: 'assets/img/cat-bento.png' },
  { id: 'rolls', name: 'Хот-доги и роллы', icon: '🌭', svgType: 'shaurma', img: 'assets/img/cat-rolls.png' },
  { id: 'snacks', name: 'Фри и снеки', icon: '🍟', svgType: 'snacks', img: 'assets/img/cat-snacks.png' },
  { id: 'sauces', name: 'Соусы', icon: '🥫', svgType: 'sauce', img: 'assets/img/cat-sauces.png' },
  { id: 'bubble', name: 'Bubble Tea', icon: '🧋', svgType: 'drink', img: 'assets/img/cat-bubble.png' },
  { id: 'coffee', name: 'Кофе и чай', icon: '☕', svgType: 'drink', img: 'assets/img/cat-coffee.png' },
  { id: 'desserts', name: 'Десерты', icon: '🍩', svgType: 'dessert', img: 'assets/img/cat-desserts.png' }
];

window.KioskData.PRODUCTS = [
  // 1. ХИТЫ И АКЦИИ (Акцентная карточка 2x2)
  {
    id: 'shaurma-mushroom', category: 'hits', name: 'Грибная Шаурма', featured: true, video: 'assets/video/video_1.mp4',
    desc: 'Курица гриль, жареные шампиньоны, сливочно-грибной соус, сыр чеддер и хрустящие овощи в тонком лаваше',
    tags: ['hit', 'new', 'nopork'], badges: [{ text: 'ХИТ', type: 'hit' }, { text: 'НОВИНКА', type: 'new' }],
    modGroupKey: 'shaurma', removable: ['Свежий лук', 'Помидоры', 'Огурцы марин.', 'Капуста пекинская', 'Укроп'],
    sizes: [
      { key: 'L', label: 'L · Овал', weight: '380 г', kcal: '510 ккал', price: 299, oldPrice: 349, scale: 0.82, img: 'assets/img/shaurma-mushroom-alpha.png', imgBg: 'assets/img/shaurma-mushroom-bg.jpg', sizeImg: 'assets/img/shaurma-mushroom-alpha.png' },
      { key: 'XL', label: 'XL · База', weight: '490 г', kcal: '680 ккал', price: 349, oldPrice: 399, scale: 1.00, img: 'assets/img/shaurma-mushroom-alpha.png', imgBg: 'assets/img/shaurma-mushroom-bg.jpg', sizeImg: 'assets/img/shaurma-mushroom-alpha.png' },
      { key: 'XXL', label: 'XXL · Гигант', weight: '550 г', kcal: '790 ккал', price: 399, oldPrice: 459, scale: 1.18, img: 'assets/img/shaurma-mushroom-alpha.png', imgBg: 'assets/img/shaurma-mushroom-bg.jpg', sizeImg: 'assets/img/shaurma-mushroom-alpha.png' }
    ], defaultSize: 'XL', svgType: 'shaurma'
  },

  // 2. ШАУРМА
  {
    id: 'shaurma-pork', category: 'shaurma', name: 'Свинина в игре',
    desc: 'Сочная свиная шея на гриле, дымный соус BBQ, свежие томаты, маринованный лук',
    tags: ['new', 'hit'], badges: [{ text: 'НОВИНКА', type: 'new' }],
    modGroupKey: 'shaurma', removable: ['Маринованный лук', 'Помидоры', 'Капуста', 'Зелень'],
    sizes: [
      { key: 'L', label: 'L · Овал', weight: '370 г', kcal: '560 ккал', price: 319, oldPrice: 359, scale: 0.84, img: 'assets/img/shaurma-pork-l.png' },
      { key: 'XL', label: 'XL · База', weight: '480 г', kcal: '720 ккал', price: 369, oldPrice: 419, scale: 1.00, img: 'assets/img/shaurma-pork-xl.png' },
      { key: 'XXL', label: 'XXL · Гигант', weight: '550 г', kcal: '840 ккал', price: 429, oldPrice: 479, scale: 1.15, img: 'assets/img/shaurma-pork-xxl.png' }
    ], defaultSize: 'XL', svgType: 'shaurma'
  },
  {
    id: 'shaurma-classic', category: 'shaurma', name: 'Шаурма Классик',
    desc: 'Куриное филе гриль, фирменный чесночный соус, томатный соус и хрустящие овощи',
    tags: ['hit', 'nopork'], badges: [{ text: 'ХИТ', type: 'hit' }],
    modGroupKey: 'shaurma', removable: ['Лук', 'Помидоры', 'Огурцы', 'Капуста'],
    sizes: [
      { key: 'L', label: 'L · Овал', weight: '360 г', kcal: '490 ккал', price: 249, scale: 0.84, img: 'assets/img/shaurma-classic-l.png' },
      { key: 'XL', label: 'XL · База', weight: '470 г', kcal: '640 ккал', price: 299, scale: 1.00, img: 'assets/img/shaurma-classic-xl.png' },
      { key: 'XXL', label: 'XXL · Гигант', weight: '540 г', kcal: '760 ккал', price: 359, scale: 1.15, img: 'assets/img/shaurma-classic-xxl.png' }
    ], defaultSize: 'XL', svgType: 'shaurma'
  },
  {
    id: 'shaurma-cheese', category: 'shaurma', name: 'Шаурма Сырная',
    desc: 'Курица гриль, двойной сырный соус, тёртый чеддер, моцарелла и овощи в сырном лаваше',
    tags: ['hit', 'nopork'], badges: [{ text: 'ХИТ', type: 'hit' }],
    modGroupKey: 'shaurma', removable: ['Лук', 'Помидоры', 'Капуста'],
    sizes: [
      { key: 'L', label: 'L · Овал', weight: '370 г', kcal: '540 ккал', price: 279, scale: 0.84, img: '' },
      { key: 'XL', label: 'XL · База', weight: '480 г', kcal: '700 ккал', price: 329, scale: 1.00, img: '' },
      { key: 'XXL', label: 'XXL · Гигант', weight: '550 г', kcal: '820 ккал', price: 389, scale: 1.15, img: '' }
    ], defaultSize: 'XL', svgType: 'shaurma'
  },
  {
    id: 'shaurma-spicy', category: 'shaurma', name: 'Шаурма Острая Мексика',
    desc: 'Курица гриль, перец халапеньо, соус шрирача, кукуруза, томаты и сыр',
    tags: ['spicy', 'nopork'], badges: [{ text: 'ОСТРОЕ', type: 'hit' }],
    modGroupKey: 'shaurma', removable: ['Халапеньо', 'Лук', 'Кукуруза'],
    sizes: [
      { key: 'L', label: 'L · Овал', weight: '370 г', kcal: '510 ккал', price: 279, scale: 0.84, img: '' },
      { key: 'XL', label: 'XL · База', weight: '480 г', kcal: '660 ккал', price: 329, scale: 1.00, img: '' }
    ], defaultSize: 'XL', svgType: 'shaurma'
  },

  // 3. БУРГЕРЫ
  {
    id: 'burger-smash-mush', category: 'burgers', name: 'Smash Бургер Грибной',
    desc: 'Смэш-котлета из мраморной говядины, жареные шампиньоны, сливочно-грибной соус и чеддер',
    tags: ['hit', 'new', 'nopork'], badges: [{ text: 'ХИТ', type: 'hit' }],
    modGroupKey: 'burger', removable: ['Огурцы марин.', 'Красный лук', 'Лист салата'],
    sizes: [
      { key: 'SINGLE', label: '1 котлета', weight: '260 г', kcal: '540 ккал', price: 319, scale: 0.88, img: '' },
      { key: 'DOUBLE', label: '2 котлеты', weight: '350 г', kcal: '740 ккал', price: 419, scale: 1.06, img: '' }
    ], defaultSize: 'DOUBLE', svgType: 'burger'
  },
  {
    id: 'burger-deluxe', category: 'burgers', name: 'Smash DeLuxe с беконом',
    desc: 'Говяжья котлета на гриле, хрустящий бекон, двойной чеддер, фирменный бургер-соус',
    tags: ['hit'], badges: [{ text: 'DELUXE', type: 'new' }],
    modGroupKey: 'burger', removable: ['Лук', 'Томат', 'Огурцы'],
    sizes: [
      { key: 'SINGLE', label: '1 котлета', weight: '270 г', kcal: '580 ккал', price: 349, scale: 0.90, img: '' },
      { key: 'DOUBLE', label: '2 котлеты', weight: '360 г', kcal: '790 ккал', price: 449, scale: 1.08, img: '' }
    ], defaultSize: 'SINGLE', svgType: 'burger'
  },
  {
    id: 'burger-chicken', category: 'burgers', name: 'Чикен Криспи Бургер',
    desc: 'Хрустящее куриное филе в панировке, салат айсберг, томат и чесночный соус',
    tags: ['deal', 'nopork'], badges: [{ text: 'ВЫГОДНО', type: 'deal' }],
    modGroupKey: 'burger', removable: ['Томат', 'Салат айсберг'],
    sizes: [
      { key: 'STD', label: 'Стандарт', weight: '230 г', kcal: '480 ккал', price: 249, oldPrice: 299, scale: 1.00, img: '' }
    ], defaultSize: 'STD', svgType: 'burger'
  },

  // 4. ПИЦЦА
  {
    id: 'pizza-pepperoni', category: 'pizza', name: 'Пицца Пепперони',
    desc: 'Томатный соус, моцарелла, пикантная пепперони и орегано на тонком тесте',
    tags: ['hit'], badges: [{ text: 'ХИТ', type: 'hit' }],
    modGroupKey: 'pizza', removable: ['Орегано'],
    sizes: [
      { key: '25', label: '25 см', weight: '410 г', kcal: '890 ккал', price: 399, scale: 0.82, img: '' },
      { key: '30', label: '30 см', weight: '580 г', kcal: '1240 ккал', price: 549, scale: 1.00, img: '' },
      { key: '35', label: '35 см', weight: '760 г', kcal: '1620 ккал', price: 699, scale: 1.16, img: '' }
    ], defaultSize: '30', svgType: 'pizza'
  },
  {
    id: 'pizza-4cheese', category: 'pizza', name: 'Пицца 4 Сыра',
    desc: 'Моцарелла, чеддер, пармезан и дор-блю на нежной сливочной основе',
    tags: ['nopork'], badges: [],
    modGroupKey: 'pizza', removable: ['Дор-блю'],
    sizes: [
      { key: '25', label: '25 см', weight: '390 г', kcal: '920 ккал', price: 429, scale: 0.82, img: '' },
      { key: '30', label: '30 см', weight: '560 г', kcal: '1290 ккал', price: 579, scale: 1.00, img: '' }
    ], defaultSize: '30', svgType: 'pizza'
  },
  {
    id: 'pizza-mushroom', category: 'pizza', name: 'Пицца Курица и Грибы',
    desc: 'Сливочно-грибной соус, курица гриль, жареные шампиньоны, моцарелла и красный лук',
    tags: ['new', 'nopork'], badges: [{ text: 'НОВИНКА', type: 'new' }],
    modGroupKey: 'pizza', removable: ['Красный лук'],
    sizes: [
      { key: '25', label: '25 см', weight: '420 г', kcal: '870 ккал', price: 419, scale: 0.82, img: '' },
      { key: '30', label: '30 см', weight: '590 г', kcal: '1210 ккал', price: 569, scale: 1.00, img: '' }
    ], defaultSize: '30', svgType: 'pizza'
  },

  // 5. КОМБО-НАБОРЫ
  {
    id: 'combo-baza', category: 'combo', name: 'Комбо «Это База»', isCombo: true,
    desc: 'Шаурма или Smash-бургер + Картофель фри + Напиток 0.4 л со скидкой 25%',
    tags: ['deal', 'hit', 'nopork'], badges: [{ text: 'КОНСТРУКТОР', type: 'deal' }],
    sizes: [{ key: 'STD', label: 'Набор', weight: '780 г', kcal: '1050 ккал', price: 499, oldPrice: 660, scale: 1.0 }],
    defaultSize: 'STD', svgType: 'combo'
  },
  {
    id: 'combo-duo', category: 'combo', name: 'Комбо на двоих', isCombo: true,
    desc: 'Две шаурмы XL на выбор + большой картофель фри + два напитка 0.4 л',
    tags: ['deal', 'nopork'], badges: [{ text: 'ВЫГОДА −30%', type: 'deal' }],
    sizes: [{ key: 'STD', label: 'Набор ×2', weight: '1350 г', kcal: '1890 ккал', price: 899, oldPrice: 1280, scale: 1.0 }],
    defaultSize: 'STD', svgType: 'combo'
  },

  // 6. БЕНТО-ЛАНЧИ
  {
    id: 'bento-mushroom', category: 'bento', name: 'Бенто-ланч Грибной',
    desc: 'Курица гриль с жареными шампиньонами, рис, сливочно-грибной соус и свежий салат',
    tags: ['new', 'deal', 'nopork'], badges: [{ text: 'ЛАНЧ', type: 'deal' }],
    modGroupKey: 'shaurma', removable: ['Кунжут', 'Зелёный лук'],
    sizes: [{ key: 'STD', label: '420 г', weight: '420 г', kcal: '590 ккал', price: 349, oldPrice: 419, scale: 1.0 }],
    defaultSize: 'STD', svgType: 'bento'
  },
  {
    id: 'bento-teriyaki', category: 'bento', name: 'Бенто Курица Терияки',
    desc: 'Сочное филе в соусе терияки, отварной рис, огурцы, кунжут и фирменный соус',
    tags: ['deal', 'nopork'], badges: [{ text: 'ЛАНЧ', type: 'deal' }],
    modGroupKey: 'shaurma', removable: ['Кунжут', 'Огурцы'],
    sizes: [{ key: 'STD', label: '410 г', weight: '410 г', kcal: '560 ккал', price: 329, oldPrice: 389, scale: 1.0 }],
    defaultSize: 'STD', svgType: 'bento'
  },

  // 7. ХОТ-ДОГИ И РОЛЛЫ
  {
    id: 'rolls-baked', category: 'rolls', name: 'Запечённые роллы с сырной шапкой', video: 'assets/video/video_2.mp4',
    desc: 'Тёплые роллы под нежной сливочно-сырной шапкой с зелёным луком, кунжутом, соусом унаги, имбирём и васаби',
    tags: ['hit', 'new', 'nopork'], badges: [{ text: 'ХИТ', type: 'hit' }, { text: 'НОВИНКА', type: 'new' }],
    modGroupKey: 'snacks', removable: ['Зелёный лук', 'Имбирь', 'Васаби'],
    sizes: [
      { key: '8', label: '8 шт', weight: '260 г', kcal: '490 ккал', price: 379, oldPrice: 439, scale: 0.94 },
      { key: '16', label: '16 шт · Сет', weight: '520 г', kcal: '980 ккал', price: 699, oldPrice: 829, scale: 1.08 }
    ], defaultSize: '8', svgType: 'bento'
  },
  {
    id: 'hotdog-french', category: 'rolls', name: 'Французский хот-дог',
    desc: 'Хрустящая булочка, сочная сосиска гриль, горчица и кетчуп',
    tags: ['deal'], badges: [], modGroupKey: 'shaurma', removable: ['Горчица', 'Кетчуп'],
    sizes: [{ key: 'STD', label: 'Стандарт', weight: '190 г', kcal: '410 ккал', price: 199, oldPrice: 239, scale: 1.0 }],
    defaultSize: 'STD', svgType: 'shaurma'
  },
  {
    id: 'hotdog-danish', category: 'rolls', name: 'Датский хот-дог',
    desc: 'Булочка бриошь, сосиска гриль, маринованные огурчики, лук фри и два соуса',
    tags: ['hit'], badges: [], modGroupKey: 'shaurma', removable: ['Лук фри', 'Огурчики'],
    sizes: [{ key: 'STD', label: 'Стандарт', weight: '220 г', kcal: '460 ккал', price: 249, scale: 1.0 }],
    defaultSize: 'STD', svgType: 'shaurma'
  },

  // 8. ФРИ И СНЕКИ
  {
    id: 'snacks-fries', category: 'snacks', name: 'Картофель Фри',
    desc: 'Золотистый хрустящий картофель с морской солью',
    tags: ['hit', 'nopork'], badges: [], modGroupKey: 'snacks', removable: ['Без соли'],
    sizes: [
      { key: 'S', label: 'Малый', weight: '100 г', kcal: '290 ккал', price: 129, scale: 0.84 },
      { key: 'M', label: 'Стандарт', weight: '140 г', kcal: '410 ккал', price: 159, scale: 1.00 },
      { key: 'L', label: 'Большой', weight: '190 г', kcal: '540 ккал', price: 199, scale: 1.15 }
    ], defaultSize: 'M', svgType: 'snacks'
  },
  {
    id: 'snacks-nuggets', category: 'snacks', name: 'Куриные наггетсы',
    desc: 'Нежное филе в хрустящей золотистой панировке',
    tags: ['nopork'], badges: [], modGroupKey: 'snacks', removable: [],
    sizes: [
      { key: '6', label: '6 шт', weight: '120 г', kcal: '310 ккал', price: 169, scale: 0.88 },
      { key: '9', label: '9 шт', weight: '180 г', kcal: '465 ккал', price: 229, scale: 1.08 }
    ], defaultSize: '6', svgType: 'snacks'
  },
  {
    id: 'snacks-cheese', category: 'snacks', name: 'Сырные палочки',
    desc: 'Тягучая моцарелла в хрустящей панировке с травами',
    tags: ['hit', 'nopork'], badges: [], modGroupKey: 'snacks', removable: [],
    sizes: [
      { key: '5', label: '5 шт', weight: '130 г', kcal: '380 ккал', price: 219, scale: 1.00 }
    ], defaultSize: '5', svgType: 'snacks'
  },

  // 9. СОУСЫ
  {
    id: 'sauce-mush-cup', category: 'sauces', name: 'Соус Сливочно-грибной',
    desc: 'Фирменный соус с кусочками шампиньонов, 40 г',
    tags: ['new', 'nopork'], badges: [{ text: 'ХИТ', type: 'hit' }], modGroupKey: null, removable: [],
    sizes: [{ key: '40', label: '40 г', weight: '40 г', kcal: '110 ккал', price: 49, scale: 1.0 }],
    defaultSize: '40', svgType: 'sauce'
  },
  {
    id: 'sauce-garlic-cup', category: 'sauces', name: 'Соус Чесночный фирменный',
    desc: 'Нежный белый соус со свежим чесноком и зеленью, 40 г',
    tags: ['nopork'], badges: [], modGroupKey: null, removable: [],
    sizes: [{ key: '40', label: '40 г', weight: '40 г', kcal: '120 ккал', price: 39, scale: 1.0 }],
    defaultSize: '40', svgType: 'sauce'
  },
  {
    id: 'sauce-cheese-cup', category: 'sauces', name: 'Соус Сырный Heinz',
    desc: 'Классический густой сырный соус, 40 г',
    tags: ['nopork'], badges: [], modGroupKey: null, removable: [],
    sizes: [{ key: '40', label: '40 г', weight: '40 г', kcal: '135 ккал', price: 45, scale: 1.0 }],
    defaultSize: '40', svgType: 'sauce'
  },

  // 10. BUBBLE TEA
  {
    id: 'bubble-berry', category: 'bubble', name: 'Bubble Tea Ягодный микс', video: 'assets/video/video_3.mp4',
    desc: 'Охлаждённый ягодно-виноградный чай с желейными кубиками тапиоки и джус-боллами',
    tags: ['hit', 'new', 'nopork'], badges: [{ text: 'НОВИНКА', type: 'new' }],
    modGroupKey: 'drinks', removable: ['Лёд'],
    sizes: [
      { key: '0.4', label: '0.4 л', weight: '400 мл', kcal: '220 ккал', price: 259, scale: 0.92 },
      { key: '0.5', label: '0.5 л', weight: '500 мл', kcal: '275 ккал', price: 309, scale: 1.10 }
    ], defaultSize: '0.4', svgType: 'drink'
  },
  {
    id: 'bubble-mango', category: 'bubble', name: 'Bubble Juice Манго-Маракуйя',
    desc: 'Освежающий фруктовый напиток с лопающимися джус-боллами',
    tags: ['hit', 'new', 'nopork'], badges: [{ text: 'ХИТ', type: 'hit' }],
    modGroupKey: 'drinks', removable: ['Лёд'],
    sizes: [
      { key: '0.4', label: '0.4 л', weight: '400 мл', kcal: '210 ккал', price: 249, scale: 0.90 },
      { key: '0.5', label: '0.5 л', weight: '500 мл', kcal: '260 ккал', price: 299, scale: 1.10 }
    ], defaultSize: '0.4', svgType: 'drink'
  },
  {
    id: 'bubble-brownsugar', category: 'bubble', name: 'Bubble Tea Браун Шугар',
    desc: 'Молочный чай с карамельной тапиокой и тростниковым сиропом',
    tags: ['hit', 'nopork'], badges: [],
    modGroupKey: 'drinks', removable: ['Лёд'],
    sizes: [
      { key: '0.4', label: '0.4 л', weight: '400 мл', kcal: '280 ккал', price: 269, scale: 0.90 },
      { key: '0.5', label: '0.5 л', weight: '500 мл', kcal: '340 ккал', price: 319, scale: 1.10 }
    ], defaultSize: '0.4', svgType: 'drink'
  },

  // 11. КОФЕ И ЧАЙ
  {
    id: 'coffee-latte', category: 'coffee', name: 'Латте на зерне',
    desc: '100% арабика и нежная молочная пенка',
    tags: ['nopork'], badges: [], modGroupKey: 'drinks', removable: ['Сахар'],
    sizes: [
      { key: '0.3', label: '0.3 л', weight: '300 мл', kcal: '140 ккал', price: 179, scale: 0.85 },
      { key: '0.4', label: '0.4 л', weight: '400 мл', kcal: '190 ккал', price: 219, scale: 1.00 },
      { key: '0.5', label: '0.5 л', weight: '500 мл', kcal: '240 ккал', price: 249, scale: 1.15 }
    ], defaultSize: '0.4', svgType: 'drink'
  },
  {
    id: 'coffee-cappuccino', category: 'coffee', name: 'Капучино',
    desc: 'Насыщенный эспрессо с плотной бархатной молочной пеной',
    tags: ['hit', 'nopork'], badges: [], modGroupKey: 'drinks', removable: ['Сахар'],
    sizes: [
      { key: '0.3', label: '0.3 л', weight: '300 мл', kcal: '130 ккал', price: 169, scale: 0.85 },
      { key: '0.4', label: '0.4 л', weight: '400 мл', kcal: '180 ккал', price: 209, scale: 1.00 }
    ], defaultSize: '0.3', svgType: 'drink'
  },

  // 12. ДЕСЕРТЫ
  {
    id: 'dessert-donut', category: 'desserts', name: 'Донат Шоколадный',
    desc: 'Мягкий пончик в бельгийской шоколадной глазури',
    tags: ['nopork'], badges: [], modGroupKey: null, removable: [],
    sizes: [{ key: 'STD', label: '75 г', weight: '75 г', kcal: '310 ккал', price: 119, scale: 1.0 }],
    defaultSize: 'STD', svgType: 'dessert'
  },
  {
    id: 'dessert-cheesecake', category: 'desserts', name: 'Чизкейк Нью-Йорк',
    desc: 'Классический сливочный чизкейк на песочной основе',
    tags: ['hit', 'nopork'], badges: [], modGroupKey: null, removable: [],
    sizes: [{ key: 'STD', label: '110 г', weight: '110 г', kcal: '360 ккал', price: 199, scale: 1.0 }],
    defaultSize: 'STD', svgType: 'dessert'
  }
];

window.KioskData.getFallbackSVG = function(type, sizeLabel) {
  var badge = sizeLabel
    ? '<text x="200" y="255" text-anchor="middle" fill="#6B7280" font-size="18" font-weight="800" font-family="sans-serif">' + sizeLabel + '</text>'
    : '';
  var icons = {
    shaurma: '<ellipse cx="200" cy="215" rx="135" ry="26" fill="rgba(0,0,0,0.09)"/><g transform="rotate(-14 200 135)"><rect x="75" y="88" width="250" height="94" rx="46" fill="#F3D299" stroke="#D9A75A" stroke-width="5"/><circle cx="110" cy="135" r="24" fill="#EB7A67"/><circle cx="132" cy="126" r="14" fill="#22C55E"/><rect x="190" y="86" width="136" height="98" rx="18" fill="#18181B"/><text x="258" y="142" text-anchor="middle" fill="#EB7A67" font-size="22" font-weight="900" font-family="sans-serif">ЭТО БАЗА</text></g>',
    burger: '<ellipse cx="200" cy="220" rx="120" ry="22" fill="rgba(0,0,0,0.1)"/><path d="M95 125 C95 65, 305 65, 305 125 Z" fill="#E6A147"/><rect x="88" y="125" width="224" height="16" rx="8" fill="#22C55E"/><rect x="92" y="141" width="216" height="24" rx="10" fill="#6B341D"/><polygon points="95,142 305,142 285,166 200,152 115,168" fill="#FACC15"/><rect x="96" y="166" width="208" height="32" rx="14" fill="#DDA04E"/>',
    pizza: '<ellipse cx="200" cy="222" rx="125" ry="20" fill="rgba(0,0,0,0.09)"/><circle cx="200" cy="130" r="98" fill="#E6A147"/><circle cx="200" cy="130" r="82" fill="#FDE047"/><circle cx="170" cy="105" r="14" fill="#DC2626"/><circle cx="232" cy="112" r="15" fill="#DC2626"/><circle cx="195" cy="158" r="14" fill="#DC2626"/>',
    drink: '<ellipse cx="200" cy="226" rx="76" ry="16" fill="rgba(0,0,0,0.1)"/><rect x="192" y="34" width="16" height="65" rx="6" fill="#EB7A67"/><path d="M138 92 L262 92 L244 218 L156 218 Z" fill="#FDBA74" stroke="#EA580C" stroke-width="4"/><circle cx="182" cy="195" r="9" fill="#18181B"/><circle cx="204" cy="200" r="9" fill="#18181B"/><circle cx="222" cy="192" r="9" fill="#18181B"/>',
    snacks: '<ellipse cx="200" cy="224" rx="95" ry="18" fill="rgba(0,0,0,0.09)"/><rect x="148" y="65" width="18" height="90" rx="6" fill="#FACC15"/><rect x="172" y="52" width="18" height="105" rx="6" fill="#EAB308"/><rect x="196" y="58" width="18" height="98" rx="6" fill="#FACC15"/><path d="M132 118 L268 118 L250 218 L150 218 Z" fill="#EB7A67"/>',
    combo: '<ellipse cx="200" cy="224" rx="135" ry="22" fill="rgba(0,0,0,0.09)"/><rect x="78" y="106" width="150" height="96" rx="22" fill="#18181B"/><text x="153" y="162" text-anchor="middle" fill="#EB7A67" font-size="24" font-weight="900" font-family="sans-serif">КОМБО</text><path d="M242 96 L316 96 L304 202 L254 202 Z" fill="#FDBA74" stroke="#EA580C" stroke-width="4"/>',
    bento: '<ellipse cx="200" cy="222" rx="130" ry="20" fill="rgba(0,0,0,0.09)"/><rect x="84" y="84" width="232" height="124" rx="24" fill="#18181B"/><rect x="98" y="98" width="96" height="96" rx="14" fill="#F9FAFB"/><rect x="206" y="98" width="96" height="44" rx="12" fill="#EB7A67"/><rect x="206" y="150" width="96" height="44" rx="12" fill="#4ADE80"/>',
    sauce: '<ellipse cx="200" cy="216" rx="80" ry="18" fill="rgba(0,0,0,0.09)"/><path d="M132 126 L268 126 L252 204 L148 204 Z" fill="#FFFBEB" stroke="#D97706" stroke-width="4"/>',
    dessert: '<ellipse cx="200" cy="218" rx="95" ry="18" fill="rgba(0,0,0,0.09)"/><circle cx="200" cy="136" r="76" fill="#78350F"/><circle cx="200" cy="136" r="26" fill="#F4F5F7"/>'
  };
  return '<svg viewBox="0 0 400 270" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">' + (icons[type] || icons.shaurma) + badge + '</svg>';
};
