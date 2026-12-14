# Киоск самообслуживания «это база — здесь еда» (Полная сборка v6)

## Состав архива (папка `full/`)
- `index.html` — главная страница киоска (все 6 экранов, Студия, Вики и Эталон, кэш `?v=6`).
- `wiki.html` — интерактивный справочник ТЗ.
- `css/` — `base.css`, `idle.css`, `catalog.css`, `card.css`, `combo.css`, `modals.css`, `wiki.css`.
- `data/` — `menu.js` (12 категорий + зачёркнутые цены), `promos.js`, `wiki-articles.js`.
- `js/` — `state.js`, `router.js`, `app.js`, `screen-idle.js` (усиленный иней), `screen-catalog.js`, `screen-card.js`, `screen-combo.js`, `screen-cart.js`, `screen-queue.js`.
- `assets/img/` и `assets/video/` — папки для реальных фото блюд и `promo.mp4`.

## Как обновить проект
Распакуйте архив и замените целиком папку `full/` в репозитории (ветка `codex/kiosk-prototype-copy`).
