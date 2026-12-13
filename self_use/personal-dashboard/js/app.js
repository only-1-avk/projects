/* ============================================================
   app.js — Personal Life Bible
   Responsibilities: module navigation, JSON loading, card rendering,
   search, dark/light theme, keyboard shortcut, error handling.
   Highlighting lives in js/highlight.js (window.PLBHighlight).
   ============================================================ */
(function () {
  'use strict';

  var MODULES = [
    { key: 'science',     file: 'data/science.json',     title: 'Science & Psychology: The Operating System' },
    { key: 'government',  file: 'data/government.json',  title: 'Law, Government & Rights' },
    { key: 'finance',     file: 'data/finance.json',     title: 'Finance & Economics Bible: The Wealth Engine' },
    { key: 'necessities', file: 'data/necessities.json', title: 'Life Necessities: Buying & Insurance' },
    { key: 'body',        file: 'data/body.json',        title: 'Body & Mind: The Vessel' },
    { key: 'elite',       file: 'data/elite.json',       title: 'Elite Mindset: Top of the World' }
  ];

  var state = { current: null, cache: {}, loadToken: 0 };
  var els = {};

  /* ---------- safe storage ---------- */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }

  function findModule(key) {
    for (var i = 0; i < MODULES.length; i++) if (MODULES[i].key === key) return MODULES[i];
    return null;
  }

  /* ---------- theme ---------- */
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    lsSet('plb:theme', t);
  }
  function toggleTheme() {
    var cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    applyTheme(cur === 'light' ? 'dark' : 'light');
  }

  /* ---------- status messages ---------- */
  function showStatus(kind, html) {
    els.status.className = 'status show' + (kind === 'info' ? ' info' : '');
    els.status.innerHTML = html;
  }
  function clearStatus() { els.status.className = 'status'; els.status.innerHTML = ''; }

  function showError(mod, err) {
    var onFile = location.protocol === 'file:';
    var hint = onFile
      ? '<p>You opened this page directly from disk (<code>file://</code>), and browsers block <code>fetch()</code> there. Start a tiny local server in this folder instead:</p>' +
        '<p><code>python -m http.server 8000</code> &nbsp;(or <code>npx serve</code>) &nbsp;then open <code>http://localhost:8000</code></p>'
      : '<p>Check that <code>' + mod.file + '</code> exists next to <code>index.html</code> and is valid JSON.</p>';
    showStatus('error', '<strong>Could not load “' + escapeHtml(mod.title) + '”.</strong><p>' + escapeHtml(err && err.message ? err.message : String(err)) + '</p>' + hint);
    els.cards.textContent = '';
    els.cardCount.textContent = '';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- data loading ---------- */
  function fetchModule(mod) {
    if (state.cache[mod.key]) return Promise.resolve(state.cache[mod.key]);
    return fetch(mod.file, { cache: 'no-cache' }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status + ' while loading ' + mod.file);
      return res.json();
    }).then(function (json) {
      var data = normalise(json, mod);
      state.cache[mod.key] = data;
      return data;
    });
  }

  // Accepts either an array of cards or { title, subtitle, cards: [...] }
  function normalise(json, mod) {
    var cards = Array.isArray(json) ? json : (json && Array.isArray(json.cards) ? json.cards : null);
    if (!cards) throw new Error(mod.file + ' must be an array of cards or an object with a "cards" array.');
    cards.forEach(function (c, i) {
      if (!c || typeof c.id !== 'string' || typeof c.title !== 'string' || typeof c.body !== 'string') {
        throw new Error('Card #' + (i + 1) + ' in ' + mod.file + ' is missing id, title or body.');
      }
      c.tags = Array.isArray(c.tags) ? c.tags : [];
      c.so_what = typeof c.so_what === 'string' ? c.so_what : '';
    });
    return {
      title: (!Array.isArray(json) && json.title) || mod.title,
      subtitle: (!Array.isArray(json) && json.subtitle) || '',
      cards: cards
    };
  }

  /* ---------- rendering ---------- */
  function renderCard(card, index) {
    var art = document.createElement('article');
    art.className = 'card';
    if (/<table/i.test(card.body)) art.className += ' wide';
    if (card.tags.indexOf('disclaimer') >= 0) art.className += ' banner';
    art.setAttribute('data-card-id', card.id);
    art.id = 'card-' + card.id;
    art.style.animationDelay = Math.min(index * 45, 450) + 'ms';

    var head = document.createElement('div'); head.className = 'card-head';
    var num = document.createElement('span'); num.className = 'card-num'; num.textContent = String(index + 1).padStart(2, '0');
    var h2 = document.createElement('h2'); h2.textContent = card.title;
    head.appendChild(num); head.appendChild(h2);
    art.appendChild(head);

    if (card.tags.length) {
      var tags = document.createElement('div'); tags.className = 'tags';
      card.tags.forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'tag'; b.textContent = t; b.title = 'Search for “' + t + '”';
        b.addEventListener('click', function () { els.search.value = t; applyFilter(); els.search.focus(); });
        tags.appendChild(b);
      });
      art.appendChild(tags);
    }

    var body = document.createElement('div'); body.className = 'card-body';
    body.innerHTML = card.body;   // data files are authored by you and shipped locally
    wrapTables(body);
    art.appendChild(body);

    if (card.so_what) {
      var sw = document.createElement('div'); sw.className = 'so-what';
      var lab = document.createElement('div'); lab.className = 'so-what-label'; lab.textContent = '⚡ So what? Do this today';
      var txt = document.createElement('div'); txt.className = 'so-what-text'; txt.textContent = card.so_what;
      sw.appendChild(lab); sw.appendChild(txt);
      art.appendChild(sw);
    }

    /* ---------- Card actions: bookmark + copy link ---------- */
    var actions = document.createElement('div'); actions.className = 'card-actions';

    var bm = document.createElement('button'); bm.type = 'button'; bm.className = 'action-btn' + (PLBBookmarks.isBookmarked(state.current, card.id) ? ' active' : '');
    bm.setAttribute('aria-label', 'Bookmark this card');
    bm.title = PLBBookmarks.isBookmarked(state.current, card.id) ? 'Remove bookmark' : 'Bookmark card';
    bm.innerHTML = '<svg viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14l5-5 5 5V5c0-1.1-.9-2-2-2z"/></svg><span>' + (PLBBookmarks.isBookmarked(state.current, card.id) ? 'Bookmarked' : 'Bookmark') + '</span>';
    bm.addEventListener('click', function () {
      var now = PLBBookmarks.toggle(state.current, card.id, card.title);
      bm.classList.toggle('active', now);
      bm.title = now ? 'Remove bookmark' : 'Bookmark card';
      bm.querySelector('span').textContent = now ? 'Bookmarked' : 'Bookmark';
    });
    actions.appendChild(bm);

    var cp = document.createElement('button'); cp.type = 'button'; cp.className = 'action-btn';
    cp.setAttribute('aria-label', 'Copy link to this card');
    cp.title = 'Copy link to card';
    cp.innerHTML = '<svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12v13h2V3c0-1.1-.9-2-2-2z"/><path d="M8 19H4v-2h4v2zm0-4H4v-2h4v2zm4 4H8v-2h8v2zm0-4H8v-2h8v2zM16 3h2v2h-2V3zM8 3H4v2h4V3z"/></svg><span>Copy link</span>';
    cp.addEventListener('click', function () {
      var cardUrl = location.origin + location.pathname + '#' + state.current + '~' + card.id;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(cardUrl).then(function () {
          var orig = cp.querySelector('span').textContent;
          cp.querySelector('span').textContent = 'Copied!';
          setTimeout(function () { cp.querySelector('span').textContent = orig; }, 1500);
        });
      } else {
        // Fallback for older browsers
        var ta = document.createElement('textarea');
        ta.value = cardUrl;
        ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
    });
    actions.appendChild(cp);
    art.appendChild(actions);

    art._searchText = (card.title + ' ' + card.tags.join(' ') + ' ' + body.textContent + ' ' + card.so_what).toLowerCase();
    return art;
  }

  function wrapTables(root) {
    Array.prototype.forEach.call(root.querySelectorAll('table'), function (t) {
      if (t.parentNode && t.parentNode.className === 'table-wrap') return;
      var w = document.createElement('div'); w.className = 'table-wrap';
      t.parentNode.insertBefore(w, t); w.appendChild(t);
    });
  }

  function renderModule(mod, data) {
    document.title = data.title + ' · Personal Life Bible';
    els.title.textContent = data.title;
    els.subtitle.textContent = data.subtitle;
    els.cards.textContent = '';
    data.cards.forEach(function (c, i) { els.cards.appendChild(renderCard(c, i)); });

    var empty = document.createElement('div');
    empty.className = 'empty'; empty.id = 'emptyMsg'; empty.hidden = true;
    empty.textContent = 'No cards match your search in this module.';
    els.cards.appendChild(empty);

    PLBHighlight.applyAll(mod.key, els.cards);
    applyFilter();
  }

  /* ---------- search ---------- */
  function applyFilter() {
    var q = els.search.value.trim().toLowerCase();
    var terms = q ? q.split(/\s+/) : [];
    var cards = els.cards.querySelectorAll('.card');
    var shown = 0;
    Array.prototype.forEach.call(cards, function (c) {
      var ok = terms.every(function (t) { return c._searchText.indexOf(t) !== -1; });
      c.hidden = !ok;
      c.style.display = ok ? '' : 'none';
      if (ok) shown++;
    });
    var empty = document.getElementById('emptyMsg');
    if (empty) empty.hidden = shown !== 0 || cards.length === 0;
    els.cardCount.textContent = terms.length ? shown + ' of ' + cards.length + ' cards' : cards.length + ' cards';
  }

  /* ---------- navigation ---------- */
  function setActiveNav(key) {
    Array.prototype.forEach.call(els.nav.querySelectorAll('.nav-btn'), function (b) {
      var on = b.getAttribute('data-module') === key;
      b.classList.toggle('active', on);
      if (on) { b.setAttribute('aria-current', 'page'); } else { b.removeAttribute('aria-current'); }
      if (on && b.scrollIntoView) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
    });
  }

  function loadModule(key, opts) {
    opts = opts || {};
    var mod = findModule(key) || MODULES[0];
    state.current = mod.key;
    setActiveNav(mod.key);
    if (!opts.keepSearch) els.search.value = '';
    if (!opts.noHash && location.hash !== '#' + mod.key) {
      try { history.replaceState(null, '', '#' + mod.key); } catch (e) { location.hash = mod.key; }
    }
    var token = ++state.loadToken;
    els.title.textContent = mod.title;
    els.subtitle.textContent = '';
    els.cardCount.textContent = '';
    showStatus('info', 'Loading…');

    return fetchModule(mod).then(function (data) {
      if (token !== state.loadToken) return;       // a newer navigation won
      clearStatus();
      renderModule(mod, data);
      if (opts.scrollTo) scrollToCard(opts.scrollTo);
      else if (!opts.noScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
    }).catch(function (err) {
      if (token !== state.loadToken) return;
      showError(mod, err);
    });
  }

  function scrollToCard(cardId) {
    var el = document.getElementById('card-' + cardId);
    if (!el) return;
    if (el.style.display === 'none') { els.search.value = ''; applyFilter(); }
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.animate([{ boxShadow: '0 0 0 0 rgba(139,156,255,.0)' }, { boxShadow: '0 0 0 6px rgba(139,156,255,.55)' }, { boxShadow: '0 0 0 0 rgba(139,156,255,0)' }], { duration: 1400 });
  }

  function gotoCard(moduleKey, cardId) {
    if (state.current === moduleKey) scrollToCard(cardId);
    else loadModule(moduleKey, { scrollTo: cardId });
  }

  /* ---------- keyboard ---------- */
  function onKeydown(e) {
    var t = e.target, tag = t && t.tagName;
    var typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable);
    if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      els.search.focus(); els.search.select();
    } else if (e.key === 'Escape' && t === els.search) {
      els.search.value = ''; applyFilter(); els.search.blur();
    }
  }

  /* ---------- init ---------- */
  function init() {
    els.nav = document.getElementById('moduleNav');
    els.search = document.getElementById('searchInput');
    els.cards = document.getElementById('cards');
    els.status = document.getElementById('status');
    els.title = document.getElementById('moduleTitle');
    els.subtitle = document.getElementById('moduleSubtitle');
    els.cardCount = document.getElementById('cardCount');

    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    els.nav.addEventListener('click', function (e) {
      var btn = e.target.closest('.nav-btn');
      if (btn) loadModule(btn.getAttribute('data-module'));
    });

    els.search.addEventListener('input', applyFilter);
    document.addEventListener('keydown', onKeydown);
    window.addEventListener('hashchange', function () {
      var hash = location.hash.replace('#', '');
      var parts = hash.split('~');
      var k = parts[0];
      var cardId = parts[1];
      if (findModule(k) && k !== state.current) loadModule(k, { noHash: true, scrollTo: cardId });
    });

    PLBHighlight.init({ getModule: function () { return state.current; }, onGoto: gotoCard });
    PLBBookmarks.init({ getModule: function () { return state.current; }, onGoto: gotoCard });

    var start = location.hash.replace('#', '');
    var parts = start.split('~');
    var modKey = parts[0];
    var cardId = parts[1];
    if (!findModule(modKey)) { modKey = lsGet('plb:lastModule') || MODULES[0].key; cardId = null; }
    loadModule(modKey, { noScroll: true, scrollTo: cardId });

    // remember last module
    els.nav.addEventListener('click', function () { setTimeout(function () { lsSet('plb:lastModule', state.current); }, 0); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
