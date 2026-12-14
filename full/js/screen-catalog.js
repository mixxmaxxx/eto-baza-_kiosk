window.Kiosk = window.Kiosk || {};
window.Kiosk.catalog = {
  _prog: false, _sIdx: 0, _sStart: performance.now(), _hasVid: false,
  init: function () {
    const self = this;
    this.renderFilters(); this.renderSidebar(); this.renderCatalog(); this.updateCartBar();

    document.getElementById('cat-brand-home').addEventListener('click', function () { window.Kiosk.router.go('idle'); });
    document.getElementById('btn-cat-loy').addEventListener('click', function () { window.Kiosk.router.go('cart'); document.getElementById('phone-modal').classList.add('open'); });

    const inp = document.getElementById('catalog-search'), clr = document.getElementById('catalog-search-clear');
    inp.addEventListener('input', function () { window.Kiosk.state.search = this.value; clr.classList.toggle('show', this.value.length > 0); self.renderCatalog(); });
    clr.addEventListener('click', function () { window.Kiosk.state.search = ''; inp.value = ''; clr.classList.remove('show'); self.renderCatalog(); });

    document.getElementById('catalog-filters').addEventListener('click', function (e) {
      const b = e.target.closest('.filter-chip'); if (!b) return;
      window.Kiosk.state.filter = b.dataset.flt; self.renderFilters(); self.renderCatalog();
    });

    document.getElementById('catalog-sidebar').addEventListener('click', function (e) {
      const b = e.target.closest('.side-cat'); if (!b) return;
      window.Kiosk.state.activeCat = b.dataset.cid; self.highlightSidebar(b.dataset.cid);
      const sec = document.getElementById('cat-sec-' + b.dataset.cid);
      if (sec) { self._prog = true; document.getElementById('catalog-content').scrollTo({ top: sec.offsetTop - 16, behavior: 'smooth' }); setTimeout(function () { self._prog = false; }, 500); }
    });

    const content = document.getElementById('catalog-content');
    content.addEventListener('scroll', function () {
      if (self._prog) return;
      const top = content.scrollTop + 80; let cur = window.Kiosk.state.activeCat;
      content.querySelectorAll('.cat-sec').forEach(function (sec) { if (sec.offsetTop <= top) cur = sec.dataset.cid; });
      if (cur !== window.Kiosk.state.activeCat) { window.Kiosk.state.activeCat = cur; self.highlightSidebar(cur); }
    });

    content.addEventListener('click', function (e) {
      const card = e.target.closest('.prod-card'); if (!card) return;
      const p = window.Kiosk.getProduct(card.dataset.pid);
      if (p.isCombo) window.Kiosk.router.go('combo'); else window.Kiosk.router.go('card', { itemId: p.id });
    });

    document.getElementById('catalog-cart-bar').addEventListener('click', function () { window.Kiosk.router.go('cart'); });
    document.getElementById('video-strip').addEventListener('click', function () {
      const sc = window.KioskData.VIDEO_STRIP.scenes[self._sIdx];
      if (sc.screen) window.Kiosk.router.go(sc.screen); else if (sc.itemId) window.Kiosk.router.go('card', { itemId: sc.itemId });
    });
    document.getElementById('upload-mp4').addEventListener('change', function (e) {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      const v = document.getElementById('video-strip-el'); v.src = URL.createObjectURL(f); v.classList.add('active'); v.play().catch(function () {});
      self._hasVid = true; window.Kiosk.showToast('🎬 Видео загружено в полоску');
    });

    this.startStrip();
  },
  renderFilters: function () {
    const flt = window.Kiosk.state.filter;
    document.getElementById('catalog-filters').innerHTML = window.KioskData.FILTERS.map(function (f) {
      return '<button class="filter-chip' + (f.id === flt ? ' active' : '') + '" data-flt="' + f.id + '" type="button">' + f.label + '</button>';
    }).join('');
  },
  renderSidebar: function () {
    const act = window.Kiosk.state.activeCat;
    document.getElementById('catalog-sidebar').innerHTML = window.KioskData.CATEGORIES.map(function (c) {
      return '<button class="side-cat' + (c.id === act ? ' active' : '') + '" data-cid="' + c.id + '" type="button"><span class="side-cat-ico">' + c.ico + '</span><span class="side-cat-name">' + c.name + '</span></button>';
    }).join('');
  },
  highlightSidebar: function (cid) {
    document.querySelectorAll('#catalog-sidebar .side-cat').forEach(function (el) { el.classList.toggle('active', el.dataset.cid === cid); });
  },
  renderCatalog: function () {
    const q = window.Kiosk.state.search.trim().toLowerCase(), flt = window.Kiosk.state.filter, isF = q.length > 0 || flt !== 'all';
    let html = '';
    window.KioskData.CATEGORIES.forEach(function (cat) {
      const items = window.KioskData.PRODUCTS.filter(function (p) {
        const inC = cat.id === 'hits' ? (p.tags && p.tags.indexOf('hit') !== -1) : p.cat === cat.id;
        return inC && (!q || p.name.toLowerCase().indexOf(q) !== -1) && (flt === 'all' || (p.tags && p.tags.indexOf(flt) !== -1));
      });
      if (!items.length) return;
      html += '<div class="cat-sec" id="cat-sec-' + cat.id + '" data-cid="' + cat.id + '"><h3 class="cat-sec-title">' + cat.ico + ' ' + cat.name + '</h3><div class="prod-grid">' + items.map(function (p) {
        const feat = (!isF && p.featured && cat.id === 'shaurma') ? ' featured' : '';
        return '<article class="prod-card' + feat + '" data-pid="' + p.id + '"><div class="prod-vis">' + (p.badge ? '<span class="prod-badge">' + p.badge + '</span>' : '') + window.KioskData.getFallbackSVG(p.type) + '</div><div class="prod-name">' + p.name + '</div><div class="prod-sub">' + p.weight + ' г · ' + p.kcal + ' ккал</div><div class="prod-price">' + p.price + ' ₽</div></article>';
      }).join('') + '</div></div>';
    });
    document.getElementById('catalog-content').innerHTML = html || '<div style="padding:80px;text-align:center;font-size:24px;color:#6E717D;">Ничего не найдено</div>';
  },
  updateCartBar: function () {
    const s = window.Kiosk.getCartStats();
    document.getElementById('cat-cart-count').textContent = s.count;
    document.getElementById('cat-cart-total').textContent = s.total + ' ₽';
  },
  startStrip: function () {
    const self = this, ctx = document.getElementById('video-strip-canvas').getContext('2d'), cfg = window.KioskData.VIDEO_STRIP;
    function tick(now) {
      if (now - self._sStart >= cfg.durationMs) { self._sIdx = (self._sIdx + 1) % cfg.scenes.length; self._sStart = now; }
      document.getElementById('video-strip-fill').style.width = Math.min(100, ((now - self._sStart) / cfg.durationMs) * 100).toFixed(1) + '%';
      if (!self._hasVid && window.Kiosk.state.screen === 'catalog') {
        const sc = cfg.scenes[self._sIdx];
        ctx.fillStyle = '#141416'; ctx.fillRect(0, 0, 1080, 168);
        const sx = ((now * 0.16) % 1400) - 200;
        const gr = ctx.createRadialGradient(sx, 84, 20, sx, 84, 340); gr.addColorStop(0, sc.glow + '55'); gr.addColorStop(1, 'rgba(20,20,22,0)');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, 1080, 168);
        ctx.fillStyle = '#fff'; ctx.font = '900 38px sans-serif'; ctx.fillText(sc.title, 40, 78);
        ctx.fillStyle = '#C7CAD6'; ctx.font = '600 21px sans-serif'; ctx.fillText(sc.sub, 40, 118);
        ctx.fillStyle = '#EB7A67'; ctx.beginPath(); ctx.roundRect(838, 52, 204, 64, 18); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '800 22px sans-serif'; ctx.fillText('Открыть →', 882, 92);
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
};
