/* ============================================================
   highlight.js — text highlighting with localStorage persistence
   Public API (window.PLBHighlight):
     init({ getModule, onGoto })   wire events once
     applyAll(moduleKey, root)     re-apply saved highlights to rendered cards
     count()                       number of saved highlights
   Storage key: plb:highlights  →  [{id, module, cardId, start, end, text, color, ts}]
   Offsets are character offsets into the card body's textContent (stable,
   because <mark> wrappers never change textContent).
   ============================================================ */
(function () {
  'use strict';

  var KEY = 'plb:highlights';
  var COLORS = ['yellow', 'green', 'pink'];
  var opts = { getModule: function () { return ''; }, onGoto: function () {} };
  var toolbar, eraseBtn, activeRange = null, activeMarkId = null, selTimer = null;

  /* ---------- storage ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage full / blocked */ }
    updateBadge();
    updateBadges();
    renderDrawer();
  }
  function uid() { return 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function count() { return load().length; }

  function updateBadge() {
    var el = document.getElementById('hlCount');
    if (el) el.textContent = String(count());
  }

  /* ---------- DOM helpers ---------- */
  function closestBody(node) {
    var el = node && node.nodeType === 3 ? node.parentNode : node;
    return el && el.closest ? el.closest('.card-body') : null;
  }
  function closestCard(el) { return el && el.closest ? el.closest('.card') : null; }

  function textNodesOf(root) {
    var out = [], w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, off = 0;
    while ((n = w.nextNode())) {
      out.push({ node: n, start: off, end: off + n.data.length });
      off += n.data.length;
    }
    return out;
  }

  function offsetOf(root, container, offset) {
    var r = document.createRange();
    r.selectNodeContents(root);
    r.setEnd(container, offset);
    return r.toString().length;
  }

  /* wrap [start,end) of root.textContent in <mark>, skipping text already highlighted */
  function wrapRange(root, start, end, color, id) {
    var pieces = textNodesOf(root), i, p, s, e, node, mid, mark;
    for (i = pieces.length - 1; i >= 0; i--) {
      p = pieces[i];
      if (p.end <= start || p.start >= end) continue;
      node = p.node;
      if (node.parentNode && node.parentNode.closest && node.parentNode.closest('mark.hl')) continue;
      s = Math.max(start, p.start) - p.start;
      e = Math.min(end, p.end) - p.start;
      if (e <= s) continue;
      if (e < node.data.length) node.splitText(e);
      mid = s > 0 ? node.splitText(s) : node;
      if (!mid.data.trim()) continue; // never highlight pure whitespace
      mark = document.createElement('mark');
      mark.className = 'hl hl-' + color;
      mark.setAttribute('data-hid', id);
      mid.parentNode.insertBefore(mark, mid);
      mark.appendChild(mid);
    }
  }

  function unwrap(id, root) {
    var scope = root || document;
    var marks = scope.querySelectorAll('mark.hl[data-hid="' + id + '"]');
    Array.prototype.forEach.call(marks, function (m) {
      var parent = m.parentNode;
      while (m.firstChild) parent.insertBefore(m.firstChild, m);
      parent.removeChild(m);
      parent.normalize();
    });
  }

  /* ---------- apply saved highlights ---------- */
  function applyOne(h, body) {
    var full = body.textContent;
    var start = h.start, end = h.end;
    if (full.slice(start, end) !== h.text) {            // content moved: fall back to text search
      var idx = full.indexOf(h.text);
      if (idx < 0) return false;
      start = idx; end = idx + h.text.length;
    }
    wrapRange(body, start, end, h.color, h.id);
    return true;
  }

  function applyAll(moduleKey, root) {
    var scope = root || document;
    var list = load().filter(function (h) { return h.module === moduleKey; });
    list.forEach(function (h) {
      var card = scope.querySelector('.card[data-card-id="' + cssEscape(h.cardId) + '"]');
      var body = card && card.querySelector('.card-body');
      if (body && !body.querySelector('mark.hl[data-hid="' + h.id + '"]')) applyOne(h, body);
    });
    updateBadge();
  }

  function cssEscape(s) {
    return window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/["\\]/g, '\\$&');
  }

  /* ---------- toolbar ---------- */
  function hideToolbar() {
    toolbar.hidden = true; activeRange = null; activeMarkId = null; eraseBtn.hidden = true;
  }

  function placeToolbar(rect, showErase) {
    eraseBtn.hidden = !showErase;
    toolbar.hidden = false;
    var tw = toolbar.offsetWidth, th = toolbar.offsetHeight;
    var x = rect.left + window.scrollX + rect.width / 2 - tw / 2;
    var y = rect.top + window.scrollY - th - 10;
    if (rect.top < th + 70) y = rect.bottom + window.scrollY + 10;  // not enough room above (sticky header)
    x = Math.max(8 + window.scrollX, Math.min(x, window.scrollX + document.documentElement.clientWidth - tw - 8));
    toolbar.style.left = x + 'px';
    toolbar.style.top = y + 'px';
  }

  function onSelectionChange() {
    clearTimeout(selTimer);
    selTimer = setTimeout(function () {
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        if (!activeMarkId) hideToolbar();
        return;
      }
      var range = sel.getRangeAt(0);
      var b1 = closestBody(range.startContainer), b2 = closestBody(range.endContainer);
      if (!b1 || b1 !== b2 || !sel.toString().trim()) { hideToolbar(); return; }
      activeRange = range.cloneRange();
      activeMarkId = null;
      placeToolbar(range.getBoundingClientRect(), false);
    }, 140);
  }

  function onDocClick(ev) {
    var mark = ev.target.closest && ev.target.closest('mark.hl');
    if (mark && window.getSelection().isCollapsed) {
      activeMarkId = mark.getAttribute('data-hid');
      activeRange = null;
      placeToolbar(mark.getBoundingClientRect(), true);
      return;
    }
    if (!ev.target.closest('#hlToolbar') && window.getSelection().isCollapsed) hideToolbar();
  }

  function createHighlight(color) {
    if (!activeRange) return;
    var body = closestBody(activeRange.startContainer);
    var card = closestCard(body);
    if (!body || !card) { hideToolbar(); return; }
    var start = offsetOf(body, activeRange.startContainer, activeRange.startOffset);
    var end = offsetOf(body, activeRange.endContainer, activeRange.endOffset);
    var text = body.textContent.slice(start, end);
    // trim whitespace at both edges so highlights look clean
    var lead = text.length - text.replace(/^\s+/, '').length;
    var trail = text.length - text.replace(/\s+$/, '').length;
    start += lead; end -= trail; text = body.textContent.slice(start, end);
    if (!text) { hideToolbar(); return; }
    var h = { id: uid(), module: opts.getModule(), cardId: card.getAttribute('data-card-id'),
              start: start, end: end, text: text, color: color, ts: Date.now() };
    var list = load(); list.push(h); save(list);
    window.getSelection().removeAllRanges();
    applyOne(h, body);
    hideToolbar();
  }

  function removeHighlight(id) {
    unwrap(id);
    save(load().filter(function (h) { return h.id !== id; }));
  }

  /* ---------- drawer ---------- */
  function renderDrawer() {
    var box = document.getElementById('hlList');
    if (!box) return;
    var list = load().sort(function (a, b) { return b.ts - a.ts; });
    box.textContent = '';
    if (!list.length) {
      var p = document.createElement('p');
      p.className = 'muted';
      p.textContent = 'No highlights yet. Select any text inside a card, then click a coloured dot.';
      box.appendChild(p);
      return;
    }
    list.forEach(function (h) {
      var item = document.createElement('div');
      item.className = 'hl-item c-' + (COLORS.indexOf(h.color) >= 0 ? h.color : 'yellow');
      var q = document.createElement('q'); q.textContent = h.text;
      var meta = document.createElement('div'); meta.className = 'hl-meta';
      var label = document.createElement('span'); label.textContent = h.module + ' · ' + new Date(h.ts).toLocaleDateString();
      var acts = document.createElement('span');
      var go = document.createElement('button'); go.type = 'button'; go.textContent = 'Go to card';
      go.addEventListener('click', function () { closeDrawer(); opts.onGoto(h.module, h.cardId); });
      var del = document.createElement('button'); del.type = 'button'; del.textContent = ' · Delete';
      del.addEventListener('click', function () { removeHighlight(h.id); });
      acts.appendChild(go); acts.appendChild(del);
      meta.appendChild(label); meta.appendChild(acts);
      item.appendChild(q); item.appendChild(meta);
      box.appendChild(item);
    });
  }

  function updateBadges() {
    var hlEl = document.getElementById('hlTabBadge');
    var bmEl = document.getElementById('bmTabBadge');
    var hlBtn = document.getElementById('hlCount');
    if (hlEl) hlEl.textContent = String(load().length);
    if (bmEl && typeof PLBBookmarks !== 'undefined') bmEl.textContent = String(PLBBookmarks.count());
    if (hlBtn) hlBtn.textContent = String(load().length);
  }

  function openDrawer() {
    renderDrawer();
    PLBBookmarks.renderList(document.getElementById('bmList'));
    updateBadges();
    var activeTab = document.querySelector('.drawer-tab.active');
    if (activeTab) {
      var tabName = activeTab.getAttribute('data-tab');
      document.querySelectorAll('.tab-panel').forEach(function (p) { p.hidden = p.getAttribute('data-tab') !== tabName; });
    }
    document.getElementById('hlDrawer').hidden = false;
    document.getElementById('drawerScrim').hidden = false;
  }
  function closeDrawer() {
    document.getElementById('hlDrawer').hidden = true;
    document.getElementById('drawerScrim').hidden = true;
  }

  /* ---------- init ---------- */
  function init(o) {
    if (o) { opts.getModule = o.getModule || opts.getModule; opts.onGoto = o.onGoto || opts.onGoto; }
    toolbar = document.getElementById('hlToolbar');
    eraseBtn = toolbar.querySelector('[data-action="erase"]');

    // keep the text selection alive while clicking toolbar buttons
    toolbar.addEventListener('mousedown', function (e) { e.preventDefault(); });
    toolbar.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
    toolbar.addEventListener('click', function (e) {
      var dot = e.target.closest('.hl-dot');
      if (dot) { createHighlight(dot.getAttribute('data-color')); return; }
      if (e.target.closest('[data-action="erase"]') && activeMarkId) {
        var id = activeMarkId; hideToolbar(); removeHighlight(id);
      }
    });

    document.addEventListener('selectionchange', onSelectionChange);
    document.addEventListener('click', onDocClick);
    window.addEventListener('scroll', function () { if (!toolbar.hidden && activeMarkId) hideToolbar(); }, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { hideToolbar(); closeDrawer(); }
    });

    document.getElementById('highlightsBtn').addEventListener('click', openDrawer);
    document.getElementById('hlClose').addEventListener('click', closeDrawer);
    document.getElementById('drawerScrim').addEventListener('click', closeDrawer);
    Array.prototype.forEach.call(document.querySelectorAll('.drawer-tab'), function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('.drawer-tab').forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');
        var name = tab.getAttribute('data-tab');
        document.querySelectorAll('.tab-panel').forEach(function (p) {
          p.hidden = p.getAttribute('data-tab') !== name;
        });
        if (name === 'bookmarks') {
          PLBBookmarks.renderList(document.getElementById('bmList'));
          updateBadges();
        }
      });
    });
    document.getElementById('hlClearAll').addEventListener('click', function () {
      if (!count()) return;
      if (window.confirm('Delete all saved highlights? This cannot be undone.')) {
        load().forEach(function (h) { unwrap(h.id); });
        save([]);
      }
    });
    updateBadge();
    renderDrawer();
  }

  window.PLBHighlight = { init: init, applyAll: applyAll, count: count };
})();
