window.Kiosk = window.Kiosk || {};

window.Kiosk.hints = {
  _activeId: null,
  _repositionTimer: null,

  ITEMS: [
    // 1. ЭКРАН ЗАСТАВКИ (idle)
    {
      id: 'idle-season',
      screen: 'idle',
      selector: '#season-switcher',
      ax: 0.15, ay: 0.5,
      badge: '1. Заставка · Сезонность',
      title: 'Сезонное оформление и гирлянда',
      desc: 'Рамка («Игрушки», «Иней», «Осень») работает только на экране ожидания. При касании экрана эффект мягко тает на 4 секунды, а при переходе в каталог полностью исчезает.',
      wikiId: 'idle-frost'
    },
    {
      id: 'idle-slider',
      screen: 'idle',
      selector: '.idle-open-dish-btn',
      ax: 0.85, ay: 0.5,
      badge: '1. Заставка · Промо-слайдер',
      title: 'Интерактивный промо-баннер',
      desc: 'Слайды листаются автоматически по таймеру или вручную свайпом/стрелками. Кнопка «Подробнее →» открывает сразу карточку акционного блюда или комбо-конструктор.',
      wikiId: 'idle-frost'
    },
    {
      id: 'idle-ordertype',
      screen: 'idle',
      selector: '.idle-order-type',
      ax: 0.5, ay: 0.15,
      badge: '1. Заставка · Тип заказа',
      title: 'Выбор «В зале» или «С собой»',
      desc: 'Фиксирует способ подачи на старте заказа и прокидывает его в корзину, чек и кухонный экран iikoKDS (с возможностью поменять в каталоге и корзине).',
      wikiId: 'idle-frost'
    },
    {
      id: 'idle-cta',
      screen: 'idle',
      selector: '#idle-start-btn',
      ax: 0.5, ay: 0.2,
      badge: '1. Заставка · Вход в меню',
      title: 'Плавающая 3D-кнопка «Сделать заказ»',
      desc: 'Главный призыв к действию (CTA) на весь нижний блок экрана с объёмной тенью, лёгким покачиванием и периодическим световым бликом.',
      wikiId: 'idle-frost'
    },

    // 2. ЭКРАН КАТАЛОГА (catalog)
    {
      id: 'cat-videostrip',
      screen: 'catalog',
      selector: '#video-strip',
      ax: 0.82, ay: 0.5,
      badge: '2. Каталог · Видеополоска',
      title: 'Кликабельная видеополоска (1080 × 168 px)',
      desc: 'Закреплена в самом верху каталога (y = 0). Крутит беззвучные видеоролики акций; нижние полоски переключают сцены вручную, а клик по баннеру ведёт в блюдо или комбо.',
      wikiId: 'video-strip'
    },
    {
      id: 'cat-filters',
      screen: 'catalog',
      selector: '#cat-filters',
      ax: 0.45, ay: 0.5,
      badge: '2. Каталог · Фильтры',
      title: 'Переключатель «Видео / Фото», поиск и фильтры',
      desc: 'Кнопка «🎬 Видео / 🖼 Фото» в шапке позволяет сравнить живые видеолупы карточек с обычными фото, а теги и поиск мгновенно отбирают блюда по составу.',
      wikiId: 'catalog-nav'
    },
    {
      id: 'cat-sidebar',
      screen: 'catalog',
      selector: '#cat-sidebar',
      ax: 0.5, ay: 0.14,
      badge: '2. Каталог · Навигация',
      title: 'Визуальные карточки категорий',
      desc: 'Левая колонка с картинками категорий. При прокрутке правой витрины активная категория подсвечивается автоматически, а тап плавно скроллит к нужному разделу.',
      wikiId: 'catalog-nav'
    },
    {
      id: 'cat-featured',
      screen: 'catalog',
      selector: '.prod-card.featured',
      ax: 0.72, ay: 0.28,
      badge: '2. Каталог · Витрина',
      title: 'Акцентная карточка 2×2 и зачёркнутая цена',
      desc: 'Флагманское блюдо сезона выделяется широкой карточкой на 2 колонки. Рядом с актуальной ценой выводится зачёркнутая старая цена.',
      wikiId: 'catalog-nav'
    },
    {
      id: 'cat-cartbar',
      screen: 'catalog',
      selector: '#cat-cart-bar',
      ax: 0.5, ay: 0.2,
      badge: '2. Каталог · Корзина',
      title: 'Нижняя плашка текущего заказа',
      desc: 'Всегда закреплена снизу: показывает счётчик добавленных блюд, общую сумму чека и в одно касание переводит гостя в корзину.',
      wikiId: 'cart-iiko-upsell'
    },

    // 3. ЭКРАН КАРТОЧКИ ТОВАРА (card)
    {
      id: 'card-theme',
      screen: 'card',
      selector: '#card-media-btn',
      ax: 0.5, ay: 0.85,
      badge: '3. Карточка · Видео / Фото и Стекло',
      title: 'Переключатель «🎬 Видео / 🖼 Фото» и тема стекла',
      desc: 'Кнопка в шапке позволяет в одно касание сравнить зацикленный видеолуп блюда со статичным фото в альфа-канале (+ живой пар на горячих блюдах), а соседняя кнопка переключает тёмное и светлое стекло.',
      wikiId: 'card-layers'
    },
    {
      id: 'card-sheet',
      screen: 'card',
      selector: '#sheet-grabber-hit',
      ax: 0.5, ay: 0.5,
      badge: '3. Карточка · Слой 2 (Шторка)',
      title: 'Матовая шторка с автоподстройкой',
      desc: 'Слой 2 (backdrop-filter: blur) перекрывает фото. При выборе добавок или скролле шторка плавно наезжает вверх на фото, а кнопкой «Опустить модификаторы» возвращается вниз.',
      wikiId: 'card-layers'
    },
    {
      id: 'card-sizes',
      screen: 'card',
      selector: '#card-size-switcher',
      ax: 0.5, ay: 0.5,
      badge: '3. Карточка · Размеры (sizeId)',
      title: 'Парящие карточки размеров (L / XL / XXL)',
      desc: 'Визуальный выбор порции (productSizeId в Айко). При переключении меняется вес, калорийность, базовая цена и пересчитываются цены модификаторов под выбранный sizeId.',
      wikiId: 'iiko-modifiers'
    },
    {
      id: 'card-removable-iiko',
      screen: 'card',
      selector: '#card-removable-block',
      ax: 0.85, ay: 0.35,
      badge: '3. Карточка · В составе (Айко)',
      title: 'Базовый состав и исключения в Айко без дублей',
      desc: 'Одна альфа-картинка на ингредиент: при нажатии перечёркивается («Без этого») и уходит в iiko как модификатор-исключение 0 ₽ (isExclusion) либо как defaultAmount: 0 по схеме ТТК.',
      wikiId: 'iiko-modifiers'
    },
    {
      id: 'card-hybrid-bar',
      screen: 'card',
      selector: '.selected-mods-bar',
      ax: 0.72, ay: 0.5,
      badge: '3. Карточка · Гибрид допов',
      title: 'Гибридная панель выбранных добавок',
      desc: 'В sticky-шапке всегда одна строка: 3 последних добавленных чипса и кнопка «Все (N) ⌄», раскрывающая полный список с +/- и кнопкой «Очистить все».',
      wikiId: 'hybrid-mods'
    },
    {
      id: 'card-mods-landing',
      screen: 'card',
      selector: '#btn-toggle-mods-landing',
      ax: 0.5, ay: 0.5,
      badge: '3. Карточка · Группы модификаторов Айко',
      title: 'Группы модификаторов и передача productGroupId',
      desc: 'Группы из схемы iiko (groupModifiers) закреплены сверху и разворачиваются в длинный список. При отправке в /api/1/order/create каждый групповой модификатор передаётся с обязательным productGroupId.',
      wikiId: 'iiko-modifiers'
    },
    {
      id: 'card-dock',
      screen: 'card',
      selector: '.card-bottom-dock',
      ax: 0.5, ay: 0.25,
      badge: '3. Карточка · Слой 3 (Док)',
      title: '2-этажный нижний док и допродажа',
      desc: 'Фиксированный док (184 px) показывает разбивку «База + допы», счётчик порций и кнопку добавления, после которой открывается окно допродаж.',
      wikiId: 'card-layers'
    },

    // 4. ЭКРАН КОМБО (combo)
    {
      id: 'combo-head',
      screen: 'combo',
      selector: '.combo-header',
      ax: 0.35, ay: 0.75,
      badge: '4. Комбо · Выгода −25%',
      title: 'Фиксированная базовая цена набора',
      desc: 'Показывает базовую стоимость комбо (499 ₽ вместо зачёркнутых 660 ₽) и автоматически прибавляет доплату только при выборе премиум-позиций.',
      wikiId: 'combo-builder'
    },
    {
      id: 'combo-slots',
      screen: 'combo',
      selector: '#screen-combo .combo-body',
      ax: 0.5, ay: 0.22,
      badge: '4. Комбо · Конструктор',
      title: '3 слота сборки комбо в одно касание',
      desc: 'Гость выбирает по 1 позиции в слотах «Основное блюдо», «Закуска» и «Напиток 0.4 л», а итоговая цена в нижнем доке пересчитывается мгновенно.',
      wikiId: 'combo-builder'
    },

    // 5. ЭКРАН КОРЗИНЫ (cart)
    {
      id: 'cart-items',
      screen: 'cart',
      selector: '.cart-items-wrap',
      ax: 0.5, ay: 0.45,
      badge: '5. Корзина · Состав чека',
      title: 'Переход из корзины обратно в блюдо для правки',
      desc: 'Каждая позиция в корзине кликабельна: нажатие на блюдо или комбо открывает его карточку с сохранённым размером, добавками и исключениями, чтобы добавить или убрать ингредиенты и сохранить изменения.',
      wikiId: 'cart-iiko-upsell'
    },
    {
      id: 'cart-upsell',
      screen: 'cart',
      selector: '.cart-upsell-grid',
      ax: 0.5, ay: 0.35,
      badge: '5. Корзина · Допродажи',
      title: 'Быстрые допродажи внутри корзины',
      desc: 'Сначала показывает краткий список из 4 популярных дополнений, а по кнопке «➕ Ещё · Показать весь список (12)» разворачивается до полного каталога допродаж с категориями (работает и в корзине, и при добавлении блюда).',
      wikiId: 'cart-iiko-upsell'
    },
    {
      id: 'cart-iiko',
      screen: 'cart',
      selector: '#iiko-phone-input',
      ax: 0.5, ay: 0.5,
      badge: '5. Корзина · Айко и промокоды',
      title: 'Бонусы Айко (iikoCard) и купоны',
      desc: 'Вход по номеру телефона: показ баланса бонусов, списание до 50% стоимости заказа, расчёт 5% кэшбэка и применение промокодов (ST30, ЯК-26).',
      wikiId: 'cart-iiko-upsell'
    },

    // 6. ЭКРАН ОПЛАТЫ И ОЧЕРЕДИ (queue)
    {
      id: 'queue-number',
      screen: 'queue',
      selector: '#screen-queue .pay-card',
      ax: 0.5, ay: 0.22,
      badge: '6. Оплата / Очередь · iiko',
      title: 'Оплата и НОМЕР ОЧЕРЕДИ (не номер заказа)',
      desc: 'После оплаты картой/СБП/на кассе на экране киоска и электронном табло крупно выводится именно НОМЕР ОЧЕРЕДИ (например, A47), а не внутренний ID заказа iiko.',
      wikiId: 'queue-qr'
    },
    {
      id: 'queue-qr',
      screen: 'queue',
      selector: '.qr-box',
      ax: 0.5, ay: 0.5,
      badge: '6. Оплата / Очередь · QR-трекер',
      title: 'Мобильный статус-трекер по QR-коду',
      desc: 'Гость сканирует QR-код камерой телефона и отслеживает статус приготовления («Принят → Готовится → Готов к выдаче») без ожидания у стойки.',
      wikiId: 'queue-qr'
    }
  ],

  init: function() {
    var self = this;
    var scaler = document.getElementById('kiosk-scaler');
    if (!scaler) return;

    if (!document.getElementById('kiosk-hints-layer')) {
      var layer = document.createElement('div');
      layer.id = 'kiosk-hints-layer';
      layer.className = 'kiosk-hints-layer hidden';
      scaler.appendChild(layer);
    }

    var toggleBtn = document.getElementById('btn-toggle-hints');
    if (toggleBtn && !toggleBtn._boundHints) {
      toggleBtn._boundHints = true;
      toggleBtn.addEventListener('click', function() {
        var next = !(window.Kiosk.state && window.Kiosk.state.hintsMode);
        self.setEnabled(next);
      });
    }

    // Перерисовываем позиции точек при прокрутке внутренних списков
    ['cat-main', 'cat-sidebar', 'sheet-scroll-body'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) {
        el.addEventListener('scroll', function() {
          if (window.Kiosk.state && window.Kiosk.state.hintsMode) {
            self.render();
          }
        }, { passive: true });
      }
    });

    window.addEventListener('resize', function() {
      if (window.Kiosk.state && window.Kiosk.state.hintsMode) {
        self.render();
      }
    });
  },

  setEnabled: function(on, openHintId) {
    window.Kiosk.state = window.Kiosk.state || {};
    window.Kiosk.state.hintsMode = !!on;
    this._activeId = openHintId || null;

    var toggleBtn = document.getElementById('btn-toggle-hints');
    if (toggleBtn) toggleBtn.classList.toggle('hints-on', !!on);

    var layer = document.getElementById('kiosk-hints-layer');
    if (layer) layer.classList.toggle('hidden', !on);

    clearInterval(this._repositionTimer);
    if (on) {
      var self = this;
      this.render();
      // Периодически синхронизируем координаты точек (на случай анимации шторки или смены режима очереди)
      this._repositionTimer = setInterval(function() {
        if (!window.Kiosk.state.hintsMode) {
          clearInterval(self._repositionTimer);
          return;
        }
        self.render();
      }, 450);

      if (window.Kiosk.showToast && !openHintId) {
        window.Kiosk.showToast('💡 Режим описания ТЗ: нажмите на любую синюю точку');
      }
    }
  },

  getScreenItems: function(screenName) {
    return this.ITEMS.filter(function(it) { return it.screen === screenName; });
  },

  render: function() {
    var self = this;
    var st = window.Kiosk.state || {};
    var layer = document.getElementById('kiosk-hints-layer');
    var scaler = document.getElementById('kiosk-scaler');
    if (!layer || !scaler || !st.hintsMode) return;

    var currentScreen = st.screen || 'idle';
    var screenEl = document.getElementById('screen-' + currentScreen);
    var items = this.getScreenItems(currentScreen);

    var toggleBtn = document.getElementById('btn-toggle-hints');
    if (toggleBtn) {
      toggleBtn.textContent = '💡 Описание ТЗ (' + items.length + ')';
    }

    var scalerRect = scaler.getBoundingClientRect();
    var scale = scalerRect.width ? (scalerRect.width / 1080) : 0.5;
    if (!scale || scale < 0.05) scale = 0.5;

    var visibleDots = [];
    items.forEach(function(item, idx) {
      var target = screenEl ? screenEl.querySelector(item.selector) : document.querySelector(item.selector);
      if (!target) return;
      var r = target.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) return;

      var x = ((r.left - scalerRect.left) / scale) + (r.width / scale) * (item.ax !== undefined ? item.ax : 0.5);
      var y = ((r.top - scalerRect.top) / scale) + (r.height / scale) * (item.ay !== undefined ? item.ay : 0.5);

      // Держим точку строго внутри холста 1080x1920
      x = Math.max(44, Math.min(1036, Math.round(x)));
      y = Math.max(96, Math.min(1870, Math.round(y)));
      visibleDots.push({ item: item, num: idx + 1, x: x, y: y });
    });

    var html =
      '<div class="kiosk-hints-banner">' +
        '<span>💡 Режим описания ТЗ · Нажмите на точку (1–' + visibleDots.length + ')</span>' +
        '<button id="hints-banner-close">Выключить</button>' +
      '</div>';

    var activeDot = null;
    visibleDots.forEach(function(d) {
      var isAct = d.item.id === self._activeId;
      if (isAct) activeDot = d;
      html +=
        '<button class="spec-hotspot-dot' + (isAct ? ' active' : '') + '" ' +
          'data-hint-id="' + d.item.id + '" ' +
          'style="left:' + d.x + 'px; top:' + d.y + 'px;" ' +
          'title="' + d.item.title + '">' +
          d.num +
        '</button>';
    });

    if (activeDot) {
      var popW = 560;
      var popX = Math.max(28, Math.min(1080 - popW - 28, activeDot.x - popW / 2));
      var popY = activeDot.y + 42;
      if (popY > 1420) {
        popY = Math.max(96, activeDot.y - 360);
      }

      var wikiHref = 'wiki.html?article=' + encodeURIComponent(activeDot.item.wikiId || '');
      html +=
        '<div class="spec-popover" style="left:' + Math.round(popX) + 'px; top:' + Math.round(popY) + 'px;">' +
          '<div class="spec-pop-top">' +
            '<span class="spec-pop-badge">Точка ' + activeDot.num + ' · ' + activeDot.item.badge + '</span>' +
            '<button class="spec-pop-close" id="spec-pop-close" title="Закрыть подсказку">×</button>' +
          '</div>' +
          '<h4 class="spec-pop-title">' + activeDot.item.title + '</h4>' +
          '<p class="spec-pop-desc">' + activeDot.item.desc + '</p>' +
          '<div class="spec-pop-actions">' +
            '<a class="spec-pop-wiki-btn" href="' + wikiHref + '">📖 Открыть в Вики ТЗ →</a>' +
            '<button class="spec-pop-next-btn" id="spec-pop-next">Следующая →</button>' +
          '</div>' +
        '</div>';
    }

    layer.innerHTML = html;

    var closeBanner = document.getElementById('hints-banner-close');
    if (closeBanner) {
      closeBanner.addEventListener('click', function() {
        self.setEnabled(false);
      });
    }

    var dotEls = layer.querySelectorAll('.spec-hotspot-dot');
    for (var i = 0; i < dotEls.length; i++) {
      dotEls[i].addEventListener('click', function(e) {
        e.stopPropagation();
        var id = this.getAttribute('data-hint-id');
        self._activeId = (self._activeId === id) ? null : id;
        self.render();
      });
    }

    var popClose = document.getElementById('spec-pop-close');
    if (popClose) {
      popClose.addEventListener('click', function(e) {
        e.stopPropagation();
        self._activeId = null;
        self.render();
      });
    }

    var popNext = document.getElementById('spec-pop-next');
    if (popNext && visibleDots.length > 0) {
      popNext.addEventListener('click', function(e) {
        e.stopPropagation();
        var curIdx = 0;
        for (var k = 0; k < visibleDots.length; k++) {
          if (visibleDots[k].item.id === self._activeId) {
            curIdx = k;
            break;
          }
        }
        var nextDot = visibleDots[(curIdx + 1) % visibleDots.length];
        self._activeId = nextDot.item.id;
        self.render();
      });
    }
  }
};
