/* Dummy black-heart likes for Daily Journal and Not the Newspaper posts.
   Each post shows a stupidly exaggerated favorites count derived from its slug
   (1.2 million to 9.8 billion, with commas), except one quiet override.
   A like only adds +1 in this browser (localStorage). Nothing is sent anywhere. */
(function () {
  var STORAGE_KEY = 'bce-post-likes';
  var ASSET_VERSION = '96a5ae56d4c674be9af6faa25f2c4025bdae1c0b';
  var MIN_COUNT = 1200000;
  var MAX_COUNT = 9800000000;
  var OVERRIDE_COUNTS = { '2026-09-10-trust.html': 13 };
  var HEART = '<svg class="bce-like-heart" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

  function postId() {
    var path = (location.pathname || '').replace(/\\/g, '/');
    try { path = decodeURIComponent(path); } catch (e) {}
    return path.replace(/\/+$/, '') || '/';
  }

  function slugOf(id) {
    var parts = id.split('/');
    return parts[parts.length - 1] || id;
  }

  // FNV-1a so the same slug always gets the same made-up count.
  function hash32(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // (a * b) % m without 64-bit or BigInt. a, b, m all fit in JS safe integers
  // when added or doubled, which is true for m ≈ 9.8e9.
  function mulMod(a, b, m) {
    var result = 0;
    a = a % m;
    b = b % m;
    while (b > 0) {
      if (b % 2 === 1) {
        result += a;
        if (result >= m) result -= m;
      }
      a *= 2;
      if (a >= m) a -= m;
      b = Math.floor(b / 2);
    }
    return result;
  }

  function baseFavorites(id) {
    var slug = slugOf(id);
    if (OVERRIDE_COUNTS[slug] != null) return OVERRIDE_COUNTS[slug];
    var h1 = hash32(slug);
    var h2 = hash32(slug + '\u0001');
    var span = MAX_COUNT - MIN_COUNT + 1;
    var two32 = 4294967296;
    var mixed = mulMod(h1, two32, span) + (h2 % span);
    if (mixed >= span) mixed -= span;
    return MIN_COUNT + mixed;
  }

  function formatCount(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function loadMap() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : {};
      return data && typeof data === 'object' ? data : {};
    } catch (e) {
      return {};
    }
  }

  function saveMap(map) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(map)); } catch (e) {}
  }

  function loadCss() {
    if (document.querySelector('link[href*="likes.css"]')) return;
    var script = document.currentScript;
    var base = '/assets/';
    if (script && script.src) base = script.src.replace(/[^/]+$/, '').replace(/\?.*$/, '');
    var href = base + 'likes.css?v=' + ASSET_VERSION;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  function setState(btn, countEl, liked, base) {
    btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    btn.setAttribute('aria-label', liked ? 'Unlike this post' : 'Like this post');
    countEl.textContent = formatCount(liked ? base + 1 : base);
  }

  function burst(btn) {
    btn.classList.remove('is-popping');
    void btn.offsetWidth;
    btn.classList.add('is-popping');
    window.setTimeout(function () { btn.classList.remove('is-popping'); }, 520);
  }

  function bind(btn, countEl, id, base) {
    if (btn.getAttribute('data-bce-like-bound')) return;
    btn.setAttribute('data-bce-like-bound', '1');
    btn.addEventListener('click', function () {
      try {
        var map = loadMap();
        var liked = !map[id];
        if (liked) map[id] = 1;
        else delete map[id];
        saveMap(map);
        setState(btn, countEl, liked, base);
        if (liked) burst(btn);
      } catch (e) {}
    });
  }

  function mount() {
    try {
      var article = document.querySelector('article.piece');
      if (!article || article.getAttribute('data-bce-like-ready')) return;

      var id = postId();
      var base = baseFavorites(id);
      var liked = !!loadMap()[id];
      var title = article.querySelector('h1');
      var wrap = article.querySelector('.bce-like');

      if (!wrap) {
        if (!title) return;
        wrap = document.createElement('div');
        wrap.className = 'bce-like';
        wrap.innerHTML = '<button type="button" class="bce-like-btn" aria-pressed="false" aria-label="Like this post">' +
          '<span class="bce-like-burst" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>' +
          HEART + '</button><span class="bce-like-count" aria-live="polite"></span>';
        title.insertAdjacentElement('afterend', wrap);
      }

      var btn = wrap.querySelector('.bce-like-btn');
      var countEl = wrap.querySelector('.bce-like-count');
      if (!btn || !countEl) return;
      if (!countEl.hasAttribute('aria-live')) countEl.setAttribute('aria-live', 'polite');
      setState(btn, countEl, liked, base);
      bind(btn, countEl, id, base);
      article.setAttribute('data-bce-like-ready', '1');
    } catch (e) {}
  }

  try { loadCss(); } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
