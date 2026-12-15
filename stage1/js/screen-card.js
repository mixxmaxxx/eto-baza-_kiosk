window.Kiosk = window.Kiosk || {};

window.Kiosk.card = {
  init: function () {
    const self = this;

    document.getElementById('card-back-btn').addEventListener('click', function () {
      window.Kiosk.router.go('catalog');
    });

    document.getElementById('card-sizes').addEventListener('click', function (e) {
      const b = e.target.closest('.size-btn');
      if (!b) return;
      window.Kiosk.state.cardSize = b.dataset.sz;
      self.render();
    });

    document.getElementById('card-ing-list').addEventListener('click', function (e) {
      const c = e.target.closest('.ing-chip');
      if (!c) return;
      const ing = c.dataset.ing;
      const rem = window.Kiosk.state.removedIngs;
      if (rem.has(ing)) rem.delete(ing); else rem.add(ing);
      self.render();
    });

    document.getElementById('card-mod-tabs').addEventListener('click', function (e) {
      const t = e.target.closest('.mod-tab');
      if (!t) return;
      window.Kiosk.state.cardModTab = t.dataset.gid;
      self.render();
    });

    document.getElementById('card-mod-grid').addEventListener('click', function (e) {
      const sbtn = e.target.closest('.mod-sbtn');
      const map = window.Kiosk.state.selectedMods;
      if (sbtn) {
        e.stopPropagation();
        const id = sbtn.dataset.mid;
        const next = (map.get(id) || 0) + parseInt(sbtn.dataset.d, 10);
        map.delete(id);
        if (next > 0) map.set(id, next);
        self.render();
        return;
      }
      const card = e.target.closest('.mod-card');
      if (card) {
        const id = card.dataset.mid;
        if (!map.get(id)) { map.set(id, 1); self.render(); }
      }
    });

    document.getElementById('btn-all-mods').addEventListener('click', function () {
      window.Kiosk.state.drawerOpen = !window.Kiosk.state.drawerOpen;
      self.render();
    });

    document.getElementById('btn-clear-mods').addEventListener('click', function () {
      window.Kiosk.state.selectedMods.clear();
      window.Kiosk.state.drawerOpen = false;
      self.render();
    });

    document.getElementById('card-selected-hybrid').addEventListener('click', function (e) {
      const del = e.target.closest('[data-del-mod]');
      if (!del) return;
      window.Kiosk.state.selectedMods.delete(del.dataset.delMod);
      self.render();
    });

    document.getElementById('dock-qty-minus').addEventListener('click', function () {
      if (window.Kiosk.state.cardQty > 1) { window.Kiosk.state.cardQty--; self.render(); }
    });
    document.getElementById('dock-qty-plus').addEventListener('click', function () {
      if (window.Kiosk.state.cardQty < 20) { window.Kiosk.state.cardQty++; self.render(); }
    });

    document.getElementById('btn-add-cart').addEventListener('click', function () {
      self.addToCart();
    });

    document.getElementById('dock-cart-row').addEventListener('click', function () {
      window.Kiosk.router.go('cart');
    });

    // Студийная панель
    document.querySelectorAll('[data-upload-size]').forEach(function (inp) {
      inp.addEventListener('change', function (e) {
        const f = e.target.files && e.target.files[0];
        if (f) self.loadLocalPhoto(inp.dataset.uploadSize, f);
        inp.value = '';
      });
    });

    document.getElementById('btn-reset-photos').addEventListener('click', function () {
      window.Kiosk.state.uploadedPhotos = { L: null, XL: null, XXL: null };
      self.render();
      window.Kiosk.showToast('Фото сброшены');
    });

    const stage = document.getElementById('card-photo-stage');
    stage.addEventListener('dragover', function (e) { e.preventDefault(); stage.classList.add('drag-over'); });
    stage.addEventListener('dragleave', function () { stage.classList.remove('drag-over'); });
    stage.addEventListener('drop', function (e) {
      e.preventDefault();
      stage.classList.remove('drag-over');
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) self.loadLocalPhoto(window.Kiosk.state.cardSize || 'XL', f);
    });

    document.querySelectorAll('[data-photo-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        window.Kiosk.state.photoMode = b.dataset.photoMode;
        document.querySelectorAll('[data-photo-mode]').forEach(function (x) { x.classList.toggle('active', x === b); });
        stage.classList.toggle('mode-png', window.Kiosk.state.photoMode === 'png');
        stage.classList.toggle('mode-jpg', window.Kiosk.state.photoMode === 'jpg');
      });
    });

    const rBlur = document.getElementById('range-blur');
    const rAlpha = document.getElementById('range-alpha');
    function syncGlass() {
      const bl = rBlur.value + 'px';
      const al = (parseInt(rAlpha.value, 10) / 100).toFixed(2);
      document.documentElement.style.setProperty('--sheet-blur', bl);
      document.documentElement.style.setProperty('--sheet-alpha', al);
      document.getElementById('val-blur').textContent = bl;
      document.getElementById('val-alpha').textContent = rAlpha.value + '%';
      document.getElementById('live-css').textContent = 'backdrop-filter: blur(' + bl + ');\nbackground: rgba(255,255,255,' + al + ');';
    }
    rBlur.addEventListener('input', syncGlass);
    rAlpha.addEventListener('input', syncGlass);

    document.getElementById('btn-demo-6mods').addEventListener('click', function () {
      const m = window.Kiosk.state.selectedMods;
      m.clear();
      ['s-garlic', 's-cheese', 'c-cheddar', 'm-bacon', 'm-mush', 'v-jal'].forEach(function (id) { m.set(id, 1); });
      window.Kiosk.state.drawerOpen = false;
      self.render();
      window.Kiosk.showToast('Выбрано 6 добавок');
    });
  },

  loadLocalPhoto: function (sizeKey, file) {
    const self = this;
    const reader = new FileReader();
    reader.onload = function (ev) {
      window.Kiosk.state.uploadedPhotos[sizeKey] = ev.target.result;
      window.Kiosk.state.cardSize = sizeKey;
      self.render();
      window.Kiosk.showToast('✓ Фото для ' + sizeKey + ' загружено');
    };
    reader.readAsDataURL(file);
  },

  openProduct: function (id) {
    const p = window.Kiosk.getProduct(id);
    const st = window.Kiosk.state;
    st.currentItemId = p.id;
    st.cardSize = (p.sizes && p.sizes.length) ? (p.sizes[1] ? p.sizes[1].id : p.sizes[0].id) : null;
    st.cardQty = 1;
    st.selectedMods.clear();
    st.removedIngs.clear();
    st.drawerOpen = false;
    const groups = window.KioskData.MODIFIER_GROUPS[p.modKey] || [];
    st.cardModTab = groups.length ? groups[0].id : null;
  },

  getModById: function (p, id) {
    const groups = window.KioskData.MODIFIER_GROUPS[p.modKey] || [];
    for (let i = 0; i < groups.length; i++) {
      const found = groups[i].items.find(function (x) { return x.id === id; });
      if (found) return found;
    }
    return null;
  },

  render: function () {
    const st = window.Kiosk.state;
    const p = window.Kiosk.getProduct(st.currentItemId);
    const szObj = (p.sizes && p.sizes.length)
      ? (p.sizes.find(function (s) { return s.id === st.cardSize; }) || p.sizes[0])
      : null;

    const basePrice = szObj ? szObj.price : p.price;
    const weight = szObj ? szObj.weight : p.weight;
    const kcal = szObj ? szObj.kcal : p.kcal;

    document.getElementById('card-title').textContent = p.name;
    document.getElementById('card-meta').textContent = weight + ' г · ' + kcal + ' ккал';
    document.getElementById('card-base-price').textContent = basePrice + ' ₽';
    document.getElementById('card-desc').textContent = p.desc;
    document.getElementById('card-top-badges').innerHTML =
      (p.badge ? '<span class="card-pill-badge">' + p.badge + '</span>' : '') +
      '<span class="card-pill-badge">' + weight + ' г</span>';

    // Фото-сцена (загруженное фото или SVG)
    const holder = document.getElementById('card-photo-holder');
    const up = st.uploadedPhotos;
    const specific = szObj ? up[szObj.id] : null;
    const fallbackUp = up.XL || up.L || up.XXL;
    const activeImg = specific || fallbackUp;
    if (activeImg) {
      holder.innerHTML = '<img src="' + activeImg + '" alt="' + p.name + '" />';
    } else {
      holder.innerHTML = window.KioskData.getFallbackSVG(p.type, szObj ? szObj.label : '');
    }
    const scaleVal = (specific && (up.L || up.XXL)) ? 1.0 : (szObj ? szObj.scale : 1.0);
    holder.style.transform = 'scale(' + scaleVal + ')';

    // Размеры
    const sizesEl = document.getElementById('card-sizes');
    if (p.sizes && p.sizes.length) {
      sizesEl.style.display = 'grid';
      sizesEl.innerHTML = p.sizes.map(function (s) {
        return '<button class="size-btn' + (s.id === szObj.id ? ' active' : '') + '" data-sz="' + s.id + '" type="button">' +
          '<span class="size-lbl">' + s.label + ' · ' + s.weight + ' г</span>' +
          '<span class="size-sub">' + s.price + ' ₽</span></button>';
      }).join('');
    } else {
      sizesEl.style.display = 'none';
    }

    // В составе
    const ingSec = document.getElementById('card-ing-section');
    if (p.removable && p.removable.length) {
      ingSec.style.display = 'block';
      document.getElementById('card-ing-list').innerHTML = p.removable.map(function (ing) {
        const rem = st.removedIngs.has(ing);
        return '<button class="ing-chip' + (rem ? ' removed' : '') + '" data-ing="' + ing + '" type="button">' +
          '<span>' + (rem ? 'Без: ' + ing : ing) + '</span><span>' + (rem ? '↺' : '×') + '</span></button>';
      }).join('');
    } else {
      ingSec.style.display = 'none';
    }

    // Гибридная панель выбранных добавок
    let modsCount = 0, modsSum = 0;
    const entries = Array.from(st.selectedMods.entries()).reverse();
    const allChips = [];
    entries.forEach(function (pair) {
      const m = window.Kiosk.card.getModById(p, pair[0]);
      if (!m || pair[1] <= 0) return;
      modsCount += pair[1];
      modsSum += m.price * pair[1];
      allChips.push('<span class="sel-chip">' + (pair[1] > 1 ? '×' + pair[1] + ' ' : '') + m.name +
        ' <button data-del-mod="' + m.id + '" type="button">×</button></span>');
    });

    const hyb = document.getElementById('card-selected-hybrid');
    hyb.classList.toggle('has-items', modsCount > 0);
    document.getElementById('card-selected-chips').innerHTML = allChips.slice(0, 3).join('');
    document.getElementById('drawer-list').innerHTML = allChips.join('');
    document.getElementById('drawer-title').textContent = 'Выбранные добавки (' + modsCount + ') · +' + modsSum + ' ₽';

    const btnAll = document.getElementById('btn-all-mods');
    btnAll.classList.toggle('open', st.drawerOpen);
    btnAll.textContent = st.drawerOpen ? 'Свернуть ⌃' : ('Все (' + modsCount + ') · +' + modsSum + ' ₽ ⌄');
    document.getElementById('card-selected-drawer').classList.toggle('open', st.drawerOpen && modsCount > 0);

    // Табы и сетка модификаторов
    const groups = window.KioskData.MODIFIER_GROUPS[p.modKey] || [];
    if (!groups.find(function (g) { return g.id === st.cardModTab; }) && groups.length) {
      st.cardModTab = groups[0].id;
    }
    document.getElementById('card-mod-tabs').innerHTML = groups.map(function (g) {
      return '<button class="mod-tab' + (g.id === st.cardModTab ? ' active' : '') + '" data-gid="' + g.id + '" type="button">' + g.name + '</button>';
    }).join('');

    const activeGroup = groups.find(function (g) { return g.id === st.cardModTab; });
    document.getElementById('card-mod-grid').innerHTML = activeGroup ? activeGroup.items.map(function (m) {
      const q = st.selectedMods.get(m.id) || 0;
      const ctrl = q > 0
        ? '<div class="mod-step"><button class="mod-sbtn" data-mid="' + m.id + '" data-d="-1" type="button">−</button><span class="mod-sval">' + q + '</span><button class="mod-sbtn" data-mid="' + m.id + '" data-d="1" type="button">+</button></div>'
        : '<div class="mod-price">+' + m.price + ' ₽</div>';
      return '<div class="mod-card' + (q > 0 ? ' selected' : '') + '" data-mid="' + m.id + '">' +
        '<div class="mod-ico">' + m.ico + '</div>' +
        '<div class="mod-name">' + m.name + '</div>' + ctrl + '</div>';
    }).join('') : '';

    // Нижний 2-этажный док
    const unit = basePrice + modsSum;
    const total = unit * st.cardQty;
    document.getElementById('dock-dish-price').textContent = total + ' ₽';
    document.getElementById('dock-qty-val').textContent = st.cardQty;
    document.getElementById('btn-add-cart').textContent = 'Добавить · ' + total + ' ₽';

    const cs = window.Kiosk.getCartStats();
    document.getElementById('dock-cart-count').textContent = cs.count + ' поз.';
    document.getElementById('dock-cart-sum').textContent = cs.total + ' ₽ →';
  },

  addToCart: function () {
    const st = window.Kiosk.state;
    const p = window.Kiosk.getProduct(st.currentItemId);
    const szObj = (p.sizes && p.sizes.length)
      ? (p.sizes.find(function (s) { return s.id === st.cardSize; }) || p.sizes[0])
      : null;
    let modsSum = 0;
    const modNames = [];
    st.selectedMods.forEach(function (q, id) {
      const m = window.Kiosk.card.getModById(p, id);
      if (m && q > 0) {
        modsSum += m.price * q;
        modNames.push(q > 1 ? m.name + ' ×' + q : m.name);
      }
    });
    const unit = (szObj ? szObj.price : p.price) + modsSum;
    st.cart.push({
      id: 'ci-' + Date.now(),
      name: p.name + (szObj ? ' (' + szObj.label + ')' : ''),
      qty: st.cardQty,
      unitPrice: unit,
      mods: modNames.join(', '),
      excl: Array.from(st.removedIngs).join(', ')
    });
    this.render();
    window.Kiosk.catalog.updateCartBar();
    window.Kiosk.showToast('✓ Добавлено в корзину · ' + (unit * st.cardQty) + ' ₽');
  }
};
