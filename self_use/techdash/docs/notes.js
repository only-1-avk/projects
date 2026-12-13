/* TechDash notes & highlights. Select text in a detail panel or card, then highlight it or attach a note.
   Stored in this browser only (localStorage). Use "My Notes" > Export to back up or move to another device. */
(function () {
  "use strict";
  var KEY = "techdash.annotations.v1";
  var store = [], canSave = true;
  try { store = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { store = []; canSave = false; }
  if (!Array.isArray(store)) store = [];

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); canSave = true; } catch (e) { canSave = false; }
  }
  function el(tag, props) {
    var n = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      if (k === "text") n.textContent = props[k];
      else if (k === "class") n.className = props[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), props[k]);
      else n.setAttribute(k, props[k]);
    });
    for (var i = 2; i < arguments.length; i++) if (arguments[i]) n.appendChild(arguments[i]);
    return n;
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function byId(id) { for (var i = 0; i < store.length; i++) if (store[i].id === id) return store[i]; return null; }

  // ---------- drawing highlights into the page ----------
  function wrap(root, a) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      if (n.parentNode.closest && n.parentNode.closest("mark.tdn")) continue;
      var i = n.nodeValue.indexOf(a.text);
      if (i < 0) continue;
      var r = document.createRange();
      r.setStart(n, i); r.setEnd(n, i + a.text.length);
      var m = el("mark", { class: "tdn hl-" + a.color + (a.note ? " has-note" : ""), "data-id": a.id });
      if (a.note) m.setAttribute("title", a.note);
      r.surroundContents(m);
      return true;
    }
    return false;
  }
  function apply(container) {
    var scopes = [];
    if (container.matches && container.matches("[data-scope]")) scopes.push(container);
    container.querySelectorAll("[data-scope]").forEach(function (s) { scopes.push(s); });
    scopes.forEach(function (s) {
      var sc = s.getAttribute("data-scope");
      store.forEach(function (a) { if (a.scope === sc) wrap(s, a); });
    });
  }

  // ---------- floating bar ----------
  var bar = el("div", { id: "tdn-bar", hidden: "hidden", role: "toolbar", "aria-label": "Highlight and notes" });
  document.body.appendChild(bar);
  bar.addEventListener("mousedown", function (e) { if (e.target.tagName !== "TEXTAREA") e.preventDefault(); });

  var pending = null;   // {scope, text, scopeEl}
  var editing = false;  // true while the note box is open
  var timer = null;

  function hideBar() { bar.hidden = true; bar.textContent = ""; editing = false; }

  function showSelectBar(hint) {
    bar.textContent = "";
    if (hint) {
      bar.appendChild(el("span", { class: "tdn-hint", text: hint }));
    } else {
      [["y", "Yellow"], ["g", "Green"], ["p", "Pink"]].forEach(function (c) {
        bar.appendChild(el("button", { class: "tdn-dot hl-" + c[0], "aria-label": "Highlight " + c[1], title: "Highlight " + c[1], onclick: function () { create(c[0], ""); } }));
      });
      bar.appendChild(el("button", { class: "tdn-btn", text: "Add note", onclick: openNoteBox }));
    }
    bar.hidden = false;
  }

  function finishSelection() { var s = window.getSelection(); if (s) s.removeAllRanges(); pending = null; hideBar(); }

  function create(color, note) {
    if (!pending) return;
    var a = { id: uid(), scope: pending.scope, text: pending.text, note: note || "", color: color, created: new Date().toISOString() };
    store.push(a); save();
    wrap(pending.scopeEl, a);
    finishSelection();
    if (!canSave) alert("Your browser blocked saving. Highlights will be lost when you close this page. Use My Notes > Export.");
  }

  function openNoteBox() {
    editing = true;
    bar.textContent = "";
    var ta = el("textarea", { rows: "3", placeholder: "Your note...", "aria-label": "Note" });
    bar.appendChild(ta);
    bar.appendChild(el("div", { class: "tdn-row" },
      el("button", { class: "tdn-btn", text: "Save", onclick: function () { create("y", ta.value.trim()); } }),
      el("button", { class: "tdn-btn ghost", text: "Cancel", onclick: finishSelection })));
    ta.focus();
  }

  function onSelectionChange() {
    if (editing) return;
    clearTimeout(timer);
    timer = setTimeout(function () {
      var sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) { if (!editing) { pending = null; if (!bar.querySelector("textarea")) hideBar(); } return; }
      var r = sel.getRangeAt(0);
      var host = r.startContainer.nodeType === 3 ? r.startContainer.parentElement : r.startContainer;
      var scopeEl = host && host.closest ? host.closest("[data-scope]") : null;
      if (!scopeEl) { pending = null; hideBar(); return; }
      if (host.closest("mark.tdn")) { pending = null; hideBar(); return; }
      var text = r.toString().trim();
      if (text.length < 2 || text.length > 300) { pending = null; hideBar(); return; }
      if (r.startContainer !== r.endContainer || r.startContainer.nodeType !== 3) {
        pending = null; showSelectBar("Select within one line or paragraph to highlight"); return;
      }
      pending = { scope: scopeEl.getAttribute("data-scope"), text: text, scopeEl: scopeEl };
      showSelectBar();
    }, 200);
  }
  document.addEventListener("selectionchange", onSelectionChange);

  // ---------- clicking an existing highlight: view / edit note / remove ----------
  document.addEventListener("click", function (e) {
    var m = e.target.closest ? e.target.closest("mark.tdn") : null;
    if (!m) return;
    var a = byId(m.getAttribute("data-id"));
    if (!a) return;
    editing = true;
    bar.textContent = "";
    bar.hidden = false;
    var ta = el("textarea", { rows: "3", placeholder: "Add a note...", "aria-label": "Note" });
    ta.value = a.note || "";
    bar.appendChild(el("div", { class: "tdn-hint", text: "“" + (a.text.length > 80 ? a.text.slice(0, 80) + "..." : a.text) + "”" }));
    bar.appendChild(ta);
    bar.appendChild(el("div", { class: "tdn-row" },
      el("button", { class: "tdn-btn", text: "Save note", onclick: function () {
        a.note = ta.value.trim(); save();
        m.className = "tdn hl-" + a.color + (a.note ? " has-note" : "");
        if (a.note) m.setAttribute("title", a.note); else m.removeAttribute("title");
        hideBar();
      } }),
      el("button", { class: "tdn-btn ghost", text: "Remove highlight", onclick: function () {
        store = store.filter(function (x) { return x.id !== a.id; }); save();
        var p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); p.removeChild(m); p.normalize();
        hideBar();
      } }),
      el("button", { class: "tdn-btn ghost", text: "Close", onclick: hideBar })));
  });

  // ---------- "My Notes" tab ----------
  function labelOf(scope) {
    var i = scope.indexOf(":"), kind = scope.slice(0, i), val = scope.slice(i + 1);
    if (kind === "chain" && window.TD && TD.chains) {
      var parts = val.split(":");
      for (var c = 0; c < TD.chains.length; c++) if (TD.chains[c].id === parts[0]) {
        var ch = TD.chains[c], what = parts[1] || "";
        if (what === "overview") what = "overview";
        else if (what.indexOf("money-") === 0) what = "money flow: " + what.slice(6);
        else for (var s = 0; s < ch.stages.length; s++) if (ch.stages[s].id === what) what = ch.stages[s].name;
        return "Supply chain: " + ch.name + " > " + what;
      }
    }
    if (kind === "tree" && window.TD && TD.tree) {
      for (var k = 0; k < TD.tree.length; k++) if (TD.tree[k].id === val) return "Tree: " + TD.tree[k].name;
    }
    return kind + ": " + val;
  }
  function download(name, text) {
    var url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    var a = el("a", { href: url, download: name });
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function renderTab(view, goto) {
    view.textContent = "";
    var tools = el("div", { class: "tools" });
    var q = el("input", { type: "search", placeholder: "Search my notes...", "aria-label": "Search notes" });
    var file = el("input", { type: "file", accept: "application/json", hidden: "hidden" });
    tools.appendChild(q);
    tools.appendChild(el("button", { class: "chip", text: "Export", onclick: function () { download("techdash-notes.json", JSON.stringify(store, null, 1)); } }));
    tools.appendChild(el("button", { class: "chip", text: "Import", onclick: function () { file.click(); } }));
    tools.appendChild(file);
    view.appendChild(tools);
    if (!canSave) view.appendChild(el("p", { class: "tdn-warn", text: "Warning: this browser is blocking storage, so notes will not survive closing the page. Export often." }));
    var list = el("div");
    view.appendChild(list);

    file.addEventListener("change", function () {
      var f = file.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var arr = JSON.parse(rd.result), added = 0;
          (Array.isArray(arr) ? arr : []).forEach(function (a) {
            if (a && typeof a.id === "string" && typeof a.text === "string" && typeof a.scope === "string" && !byId(a.id)) {
              store.push({ id: a.id, scope: a.scope, text: a.text, note: typeof a.note === "string" ? a.note : "", color: ["y", "g", "p"].indexOf(a.color) >= 0 ? a.color : "y", created: a.created || "" });
              added++;
            }
          });
          save(); alert("Imported " + added + " new notes."); renderTab(view, goto);
        } catch (e) { alert("That file is not a valid TechDash notes export."); }
      };
      rd.readAsText(f);
    });

    function draw() {
      list.textContent = "";
      var term = q.value.trim().toLowerCase();
      var items = store.filter(function (a) { return !term || (a.text + " " + a.note + " " + labelOf(a.scope)).toLowerCase().indexOf(term) >= 0; });
      if (!items.length) {
        list.appendChild(el("div", { class: "card empty" }, el("h2", { text: store.length ? "No matches" : "No notes yet" }),
          el("p", { text: "Open any topic or card, select a line of text, then choose a highlight colour or Add note. Tap a highlight later to edit or remove it." })));
        return;
      }
      items.slice().reverse().forEach(function (a) {
        var quote = el("p", {}, el("mark", { class: "tdn hl-" + a.color, text: a.text }));
        var card = el("div", { class: "card", style: "margin-bottom:10px" },
          el("div", { class: "crumbs", text: labelOf(a.scope) }), quote);
        if (a.note) card.appendChild(el("p", { text: a.note }));
        card.appendChild(el("div", { class: "tdn-row" },
          el("button", { class: "chip", text: "Open", onclick: function () { goto(a.scope); } }),
          el("button", { class: "chip", text: "Delete", onclick: function () {
            if (!confirm("Delete this highlight and note?")) return;
            store = store.filter(function (x) { return x.id !== a.id; }); save(); draw();
          } })));
        list.appendChild(card);
      });
    }
    q.addEventListener("input", draw);
    draw();
  }

  window.TDNotes = { apply: apply, renderTab: renderTab, count: function () { return store.length; } };
})();
