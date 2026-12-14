window.Kiosk = window.Kiosk || {};
window.Kiosk.card = {
  init: function () {
    const self = this;
    document.getElementById('card-back-btn').addEventListener('click', function () { window.Kiosk.router.go('catalog'); });
    document.getElementById('card-sizes').addEventListener('click', function (e) { const b = e.target.closest('.size-btn'); if (b) { window.Kiosk.state.cardSize = b.dataset.sz; self.render(); } });
    document.getElementById('card-ing-list').addEventListener('click', function (e) {
      const c = e.target.closest('.ing-chip'); if (!c) return;
      const r = window.Kiosk.state.removedIngs; if (r.has(c.dataset.ing)) r.delete(c.dataset.ing); else r.add(c.dataset.ing); self.render();
    });
    document.getElementById('card-mod-tabs').addEventListener('click', function (e) { const t = e.target.closest('.mod-tab'); if (t) { window.Kiosk.state.cardModTab = t.dataset.gid; self.render(); } });
    document.getElementById('card-mod-grid').addEventListener('click', function (e) {
      const sbtn = e.target.closest('.mod-sbtn'), map = window.Kiosk.state.selectedMods;
      if (sbtn) { e.stopPropagation(); const n = (map.get(sbtn.dataset.mid) || 0) + parseInt(sbtn.dataset.d, 10); map.delete(sbtn.dataset.mid); if (n > 0) map.set(sbtn.dataset.mid, n); self.render(); return; }
      const c = e.target.closest('.mod-card'); if (c && !map.get(c.dataset.mid)) { map.set(c.dataset.mid, 1); self.render(); }
    });
    document.getElementById('btn-all-mods').addEventListener('click', function () { window.Kiosk.state.drawerOpen = !window.Kiosk.state.drawerOpen; self.render(); });
    document.getElementById('btn-clear-mods').addEventListener('click', function () { window.Kiosk.state.selectedMods.clear(); window.Kiosk.state.drawerOpen = false; self.render(); });
    document.getElementById('card-selected-hybrid').addEventListener('click', function (e) { const d = e.target.closest('[data-del-mod]'); if (d) { window.Kiosk.state.selectedMods.delete(d.dataset.delMod); self.render(); } });
    document.getElementById('dock-qty-minus').addEventListener('click', function () { if (window.Kiosk.state.cardQty > 1) { window.Kiosk.state.cardQty--; self.render(); } });
    document.getElementById('dock-qty-plus').addEventListener('click', function () { if (window.Kiosk.state.cardQty < 20) { window.Kiosk.state.cardQty++; self.render(); } });
    document.getElementById('btn-add-cart').addEventListener('click', function () { self.addToCart(); });
    document.getElementById('dock-cart-row').addEventListener('click', function () { window.Kiosk.router.go('cart'); });

    document.querySelectorAll('[data-upload-size]').forEach(function (inp) {
      inp.addEventListener('change', function (e) { const f = e.target.files && e.target.files[0]; if (f) self.loadPhoto(inp.dataset.uploadSize, f); inp.value = ''; });
    });
    document.getElementById('btn-reset-photos').addEventListener('click', function () { window.Kiosk.state.uploadedPhotos = { L: null, XL: null, XXL: null }; self.render(); });
    const stage = document.getElementById('card-photo-stage');
    stage.addEventListener('dragover', function (e) { e.preventDefault(); stage.classList.add('drag-over'); });
    stage.addEventListener('dragleave', function () { stage.classList.remove('drag-over'); });
    stage.addEventListener('drop', function (e) { e.preventDefault(); stage.classList.remove('drag-over'); const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (f) self.loadPhoto(window.Kiosk.state.cardSize || 'XL', f); });
    document.querySelectorAll('[data-photo-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        window.Kiosk.state.photoMode = b.dataset.photoMode;
        document.querySelectorAll('[data-photo-mode]').forEach(function (x) { x.classList.toggle('active', x === b); });
        stage.classList.toggle('mode-png', window.Kiosk.state.photoMode === 'png');
        stage.classList.toggle('mode-jpg', window.Kiosk.state.photoMode === 'jpg');
      });
    });
    const rB = document.getElementById('range-blur'), rA = document.getElementById('range-alpha');
    function syncGlass() {
      const bl = rB.value + 'px', al = (parseInt(rA.value, 10) / 100).toFixed(2);
      document.documentElement.style.setProperty('--sheet-blur', bl);
      document.documentElement.style.setProperty('--sheet-alpha', al);
      document.getElementById('val-blur').textContent = bl;
      document.getElementById('val-alpha').textContent = rA.value + '%';
      document.getElementById('live-css').textContent = 'backdrop-filter: blur(' + bl + ');\nbackground: rgba(255,255,255,' + al + ');';
    }
    rB.addEventListener('input', syncGlass); rA.addEventListener('input', syncGlass);
    document.getElementById('btn-demo-6mods').addEventListener('click', function () {
      const m = window.Kiosk.state.selectedMods; m.clear();
      ['s-garlic', 's-cheese', 'c-cheddar', 'm-bacon', 'm-mush', 'v-jal'].forEach(function (id) { m.set(id, 1); });
      window.Kiosk.router.go('card'); self.render(); window.Kiosk.showToast('Выбрано 6 добавок');
    });
  },
  loadPhoto: function (sz, file) {
    const self = this, r = new FileReader();
    r.onload = function (ev) { window.Kiosk.state.uploadedPhotos[sz] = ev.target.result; window.Kiosk.state.cardSize = sz; window.Kiosk.router.go('card'); self.render(); window.Kiosk.showToast('✓ Фото для ' + sz + ' загружено'); };
    r.readAsDataURL(file);
  },
  openProduct: function (id) {
    const p = window.Kiosk.getProduct(id), st = window.Kiosk.state;
    st.currentItemId = p.id; st.cardSize = (p.sizes && p.sizes.length) ? (p.sizes[1] ? p.sizes[1].id : p.sizes[0].id) : null;
    st.cardQty = 1; st.selectedMods.clear(); st.removedIngs.clear(); st.drawerOpen = false;
    const g = window.KioskData.MODIFIER_GROUPS[p.modKey] || []; st.cardModTab = g.length ? g[0].id : null;
  },
  getMod: function (p, id) {
    const g = window.KioskData.MODIFIER_GROUPS[p.modKey] || [];
    for (let i = 0; i < g.length; i++) { const f = g[i].items.find(function (x) { return x.id === id; }); if (f) return f; }
    return null;
  },
  render: function () {
    const st = window.Kiosk.state, p = window.Kiosk.getProduct(st.currentItemId);
    const sz = (p.sizes && p.sizes.length) ? (p.sizes.find(function (s) { return s.id === st.cardSize; }) || p.sizes[0]) : null;
    const baseP = sz ? sz.price : p.price, w = sz ? sz.weight : p.weight, k = sz ? sz.kcal : p.kcal;
    document.getElementById('card-title').textContent = p.name;
    document.getElementById('card-meta').textContent = w + ' г · ' + k + ' ккал';
    document.getElementById('card-base-price').textContent = baseP + ' ₽';
    document.getElementById('card-desc').textContent = p.desc;
    document.getElementById('card-top-badges').innerHTML = (p.badge ? '<span class="card-pill-badge">' + p.badge + '</span>' : '') + '<span class="card-pill-badge">' + w + ' г</span>';

    const holder = document.getElementById('card-photo-holder'), up = st.uploadedPhotos;
    const spec = sz ? up[sz.id] : null, activeImg = spec || up.XL || up.L || up.XXL;
    holder.innerHTML = activeImg ? '<img src="' + activeImg + '" alt="" />' : window.KioskData.getFallbackSVG(p.type);
    holder.style.transform = 'scale(' + ((spec && (up.L || up.XXL)) ? 1.0 : (sz ? sz.scale : 1.0)) + ')';

    const sizesEl = document.getElementById('card-sizes');
    if (p.sizes && p.sizes.length) {
      sizesEl.style.display = 'grid';
      sizesEl.innerHTML = p.sizes.map(function (s) { return '<button class="size-btn' + (s.id === sz.id ? ' active' : '') + '" data-sz="' + s.id + '" type="button"><span class="size-lbl">' + s.label + ' · ' + s.weight + ' г</span><span class="size-sub">' + s.price + ' ₽</span></button>'; }).join('');
    } else sizesEl.style.display = 'none';

    const ingSec = document.getElementById('card-ing-section');
    if (p.removable && p.removable.length) {
      ingSec.style.display = 'block';
      document.getElementById('card-ing-list').innerHTML = p.removable.map(function (ing) {
        const rem = st.removedIngs.has(ing);
        return '<button class="ing-chip' + (rem ? ' removed' : '') + '" data-ing="' + ing + '" type="button"><span>' + (rem ? 'Без: ' + ing : ing) + '</span><span>' + (rem ? '↺' : '×') + '</span></button>';
      }).join('');
    } else ingSec.style.display = 'none';

    let mCnt = 0, mSum = 0; const chips = [];
    Array.from(st.selectedMods.entries()).reverse().forEach(function (pair) {
      const m = window.Kiosk.card.getMod(p, pair[0]); if (!m || pair[1] <= 0) return;
      mCnt += pair[1]; mSum += m.price * pair[1];
      chips.push('<span class="sel-chip">' + (pair[1] > 1 ? '×' + pair[1] + ' ' : '') + m.name + ' <button data-del-mod="' + m.id + '" type="button">×</button></span>');
    });
    document.getElementById('card-selected-hybrid').classList.toggle('has-items', mCnt > 0);
    document.getElementById('card-selected-chips').innerHTML = chips.slice(0, 3).join('');
    document.getElementById('drawer-list').innerHTML = chips.join('');
    document.getElementById('drawer-title').textContent = 'Выбранные добавки (' + mCnt + ') · +' + mSum + ' ₽';
    const bAll = document.getElementById('btn-all-mods'); bAll.classList.toggle('open', st.drawerOpen);
    bAll.textContent = st.drawerOpen ? 'Свернуть ⌃' : ('Все (' + mCnt + ') · +' + mSum + ' ₽ ⌄');
    document.getElementById('card-selected-drawer').classList.toggle('open', st.drawerOpen && mCnt > 0);

    const groups = window.KioskData.MODIFIER_GROUPS[p.modKey] || [];
    if (!groups.find(function (g) { return g.id === st.cardModTab; }) && groups.length) st.cardModTab = groups[0].id;
    document.getElementById('card-mod-tabs').innerHTML = groups.map(function (g) { return '<button class="mod-tab' + (g.id === st.cardModTab ? ' active' : '') + '" data-gid="' + g.id + '" type="button">' + g.name + '</button>'; }).join('');
    const ag = groups.find(function (g) { return g.id === st.cardModTab; });
    document.getElementById('card-mod-grid').innerHTML = ag ? ag.items.map(function (m) {
      const q = st.selectedMods.get(m.id) || 0;
      const ctrl = q > 0 ? '<div class="mod-step"><button class="mod-sbtn" data-mid="' + m.id + '" data-d="-1" type="button">−</button><span class="mod-sval">' + q + '</span><button class="mod-sbtn" data-mid="' + m.id + '" data-d="1" type="button">+</button></div>' : '<div class="mod-price">+' + m.price + ' ₽</div>';
      return '<div class="mod-card' + (q > 0 ? ' selected' : '') + '" data-mid="' + m.id + '"><div class="mod-ico">' + m.ico + '</div><div class="mod-name">' + m.name + '</div>' + ctrl + '</div>';
    }).join('') : '';

    const total = (baseP + mSum) * st.cardQty;
    document.getElementById('dock-dish-price').textContent = total + ' ₽';
    document.getElementById('dock-qty-val').textContent = st.cardQty;
    document.getElementById('btn-add-cart').textContent = 'Добавить · ' + total + ' ₽';
    const cs = window.Kiosk.getCartStats();
    document.getElementById('dock-cart-count').textContent = cs.count + ' поз.';
    document.getElementById('dock-cart-sum').textContent = cs.total + ' ₽ →';
  },
  addToCart: function () {
    const st = window.Kiosk.state, p = window.Kiosk.getProduct(st.currentItemId);
    const sz = (p.sizes && p.sizes.length) ? (p.sizes.find(function (s) { return s.id === st.cardSize; }) || p.sizes[0]) : null;
    let mSum = 0; const names = [];
    st.selectedMods.forEach(function (q, id) { const m = window.Kiosk.card.getMod(p, id); if (m && q > 0) { mSum += m.price * q; names.push(q > 1 ? m.name + ' ×' + q : m.name); } });
    const unit = (sz ? sz.price : p.price) + mSum;
    st.cart.push({ id: 'ci-' + Date.now(), name: p.name + (sz ? ' (' + sz.label + ')' : ''), qty: st.cardQty, unitPrice: unit, mods: names.join(', '), excl: Array.from(st.removedIngs).join(', ') });
    this.render(); window.Kiosk.catalog.updateCartBar(); window.Kiosk.showToast('✓ Добавлено · ' + (unit * st.cardQty) + ' ₽');
  }
};
