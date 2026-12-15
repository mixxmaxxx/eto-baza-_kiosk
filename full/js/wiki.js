document.addEventListener('DOMContentLoaded', function () {
  const articles = window.WIKI_ARTICLES || [];
  let activeTag = 'all', query = '', activeId = articles[0].id;
  const tags = ['all', 'Слои/CSS', 'UX', 'Допродажи', 'Айко/iiko'];

  function renderTags() {
    document.getElementById('wiki-tags').innerHTML = tags.map(function (t) {
      return '<button class="wiki-tag' + (t === activeTag ? ' active' : '') + '" data-t="' + t + '" type="button">' + (t === 'all' ? 'Все (' + articles.length + ')' : t) + '</button>';
    }).join('');
  }
  function renderToc() {
    const q = query.trim().toLowerCase();
    const list = articles.filter(function (a) {
      return (activeTag === 'all' || a.tags.indexOf(activeTag) !== -1) && (!q || a.title.toLowerCase().indexOf(q) !== -1 || a.lead.toLowerCase().indexOf(q) !== -1);
    });
    document.getElementById('wiki-toc').innerHTML = list.map(function (a) {
      return '<button class="toc-btn' + (a.id === activeId ? ' active' : '') + '" data-id="' + a.id + '" type="button"><div class="toc-title">' + a.num + '. ' + a.title + '</div><div class="toc-tags">' + a.tags.map(function (tg) { return '<span class="toc-mini">' + tg + '</span>'; }).join('') + '</div></button>';
    }).join('');
  }
  function renderArticle() {
    const a = articles.find(function (x) { return x.id === activeId; }) || articles[0];
    document.getElementById('wiki-article').innerHTML =
      '<div class="art-head"><h1>' + a.num + '. ' + a.title + '</h1><p>' + a.lead + '</p><a class="btn-open-kiosk" href="' + a.link + '">Показать в макете киоска →</a></div>' +
      '<div class="art-grid">' +
        '<div class="art-card"><span class="art-lbl">Что это</span><h3>Описание</h3><p>' + a.what + '</p></div>' +
        '<div class="art-card"><span class="art-lbl">Зачем нужно</span><h3>Бизнес и UX</h3><p>' + a.why + '</p></div>' +
        '<div class="art-card full"><span class="art-lbl">Айко / iiko</span><h3>Интеграция и код</h3><p>' + a.iiko + '</p><pre class="art-code">' + a.code + '</pre></div>' +
      '</div>';
  }

  document.getElementById('wiki-tags').addEventListener('click', function (e) { const b = e.target.closest('.wiki-tag'); if (b) { activeTag = b.dataset.t; renderTags(); renderToc(); } });
  document.getElementById('wiki-toc').addEventListener('click', function (e) { const b = e.target.closest('.toc-btn'); if (b) { activeId = b.dataset.id; renderToc(); renderArticle(); } });
  document.getElementById('wiki-search').addEventListener('input', function () { query = this.value; renderToc(); });

  renderTags(); renderToc(); renderArticle();
});
