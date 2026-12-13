/* ============================================================
   bookmarks.js — card bookmarking with localStorage persistence
   Public API (window.PLBBookmarks):
      init({ getModule, onToggle, onGoto })   wire events once
      toggle(module, cardId, cardTitle)        add/remove a bookmark
      isBookmarked(module, cardId)             boolean
      count()                                  number of bookmarks
      renderList(rootEl)                       render bookmarks into a container
   Storage key: plb:bookmarks → [{module, cardId, cardTitle, ts}]
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'plb:bookmarks';
  var opts = {
    getModule: function () { return ''; },
    onToggle: function () {},
    onGoto: function () {}
  };

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* ignore */ }
    updateBadge();
  }
  function count() { return load().length; }
  function updateBadge() {
    var el = document.getElementById('bmCount');
    if (el) el.textContent = String(count());
  }

  function findIndex(list, module, cardId) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].module === module && list[i].cardId === cardId) return i;
    }
    return -1;
  }

  function toggle(module, cardId, cardTitle) {
    var list = load();
    var i = findIndex(list, module, cardId);
    if (i >= 0) {
      list.splice(i, 1);   // remove
    } else {
      list.push({ module: module, cardId: cardId, cardTitle: cardTitle || '', ts: Date.now() });
    }
    save(list);
    opts.onToggle(module, cardId, i < 0); // pass "nowBookmarked"
    return i < 0; // true if now bookmarked
  }

  function isBookmarked(module, cardId) {
    return findIndex(load(), module, cardId) >= 0;
  }

  function renderList(rootEl) {
    if (!rootEl) return;
    var list = load().sort(function (a, b) { return b.ts - a.ts; });
    rootEl.textContent = '';
    if (!list.length) {
      var p = document.createElement('p');
      p.className = 'muted';
      p.textContent = 'No bookmarks yet. Tap the ★ on any card to save it.';
      rootEl.appendChild(p);
      return;
    }
    list.forEach(function (b) {
      var item = document.createElement('div');
      item.className = 'hl-item c-yellow';
      var q = document.createElement('q');
      q.textContent = b.cardTitle || b.cardId;
      var meta = document.createElement('div');
      meta.className = 'hl-meta';
      var label = document.createElement('span');
      label.textContent = b.module + ' · ' + new Date(b.ts).toLocaleDateString();
      var acts = document.createElement('span');
      var go = document.createElement('button');
      go.type = 'button';
      go.textContent = 'Go to card';
      go.addEventListener('click', function () { opts.onGoto(b.module, b.cardId); });
      var del = document.createElement('button');
      del.type = 'button';
      del.textContent = ' · Remove';
      del.addEventListener('click', function () {
        var l = load();
        var idx = findIndex(l, b.module, b.cardId);
        if (idx >= 0) { l.splice(idx, 1); save(l); }
      });
      acts.appendChild(go);
      acts.appendChild(del);
      meta.appendChild(label);
      meta.appendChild(acts);
      item.appendChild(q);
      item.appendChild(meta);
      rootEl.appendChild(item);
    });
  }

  window.PLBBookmarks = {
    init: function (o) {
      if (o) {
        opts.getModule = o.getModule || opts.getModule;
        opts.onToggle = o.onToggle || opts.onToggle;
        opts.onGoto = o.onGoto || opts.onGoto;
      }
      updateBadge();
    },
    toggle: toggle,
    isBookmarked: isBookmarked,
    count: count,
    renderList: renderList
  };
})();