/* Black-heart likes for Daily Journal and Not the Newspaper posts.
   Counts are stored in this browser only (localStorage). */
(function () {
  var STORAGE_KEY = 'bce-post-likes';
  var HEART = '<svg class="bce-like-heart" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';

  function postId() {
    var path = (location.pathname || '').replace(/\\/g, '/');
    try { path = decodeURIComponent(path); } catch (e) {}
    return path.replace(/\/+$/, '') || '/';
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
    var script = document.currentScript;
    var base = '/assets/';
    if (script && script.src) base = script.src.replace(/[^/]+$/, '');
    var href = base + 'likes.css';
    if (document.querySelector('link[href="' + href + '"]')) return;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }

  function setState(btn, countEl, liked) {
    btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    btn.setAttribute('aria-label', liked ? 'Unlike this post' : 'Like this post');
    countEl.textContent = liked ? '1' : '0';
  }

  function burst(btn) {
    btn.classList.remove('is-popping');
    void btn.offsetWidth;
    btn.classList.add('is-popping');
    window.setTimeout(function () { btn.classList.remove('is-popping'); }, 520);
  }

  function mount() {
    var article = document.querySelector('article.piece');
    var title = article && article.querySelector('h1');
    if (!title) return;

    var id = postId();
    var map = loadMap();
    var liked = !!map[id];

    var wrap = document.createElement('div');
    wrap.className = 'bce-like';

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'bce-like-btn';
    btn.innerHTML = '<span class="bce-like-burst" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>' + HEART;

    var countEl = document.createElement('span');
    countEl.className = 'bce-like-count';
    countEl.setAttribute('aria-live', 'polite');

    setState(btn, countEl, liked);

    btn.addEventListener('click', function () {
      map = loadMap();
      liked = !map[id];
      if (liked) map[id] = 1;
      else delete map[id];
      saveMap(map);
      setState(btn, countEl, liked);
      if (liked) burst(btn);
    });

    wrap.appendChild(btn);
    wrap.appendChild(countEl);
    title.insertAdjacentElement('afterend', wrap);
  }

  loadCss();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
