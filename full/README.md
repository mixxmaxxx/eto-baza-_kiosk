# Киоск самообслуживания «это база — здесь еда» (Полная сборка v5)

## Состав архива (папка `full/`)
- `index.html` — оболочка киоска (подключает все 6 экранов, Студию, Вики и Эталон с `?v=5`).
- `wiki.html` — интерактивный справочник ТЗ.
- `css/` — `base.css`, `idle.css`, `catalog.css`, `card.css`, `combo.css`, `modals.css`, `wiki.css`.
- `data/` — `menu.js` (12 категорий + зачёркнутые цены), `promos.js`, `wiki-articles.js`.
- `js/` — `state.js`, `router.js`, `app.js`, `screen-idle.js` (с усиленным инеем), `screen-catalog.js`, `screen-card.js`, `screen-combo.js`, `screen-cart.js`, `screen-queue.js`.
- `assets/img/` и `assets/video/` — папки для реальных фото блюд и видео `promo.mp4`.

## Как обновить проект на GitHub + Vercel
Распакуйте архив и замените папку `full/` в корне репозитория (ветка `codex/kiosk-prototype-copy`).
Если используете отдельный эталон `kiosk-card-blueprint.html`, оставьте его рядом с `index.html` и `wiki.html` внутри `full/`.
