/* TechDash: vanilla JS, no dependencies. All text is inserted with textContent (safe for AI-written data). */
(function () {
  "use strict";
  var TD = window.TD || {};

  // ---------- module definitions (edit here to add a module) ----------
  var MODULES = {
    tools: {
      label: "Tools & Hardware", title: "name", group: "kind",
      fields: [["category", "Category"], ["summary", "What it is"], ["specs", "Specs"], ["made_of", "Made of"], ["uses", "Used for"], ["example", "Example"]],
      cmd: "python pipeline/collect.py tools\npython pipeline/enrich.py tools\npython pipeline/build_js.py"
    },
    companies: {
      label: "Companies", title: "name", group: "revenue_bucket", fallback: "Revenue unknown", groupAsc: true,
      fields: [["summary", "About"], ["sector", "Sector"], ["founded", "Founded"], ["hq", "Headquarters"], ["ceo", "CEO"], ["cfo", "CFO"], ["owners", "Owners"], ["how_it_makes_money", "How it makes money"], ["supply_chain", "Supply chain"], ["ticker", "Ticker"], ["revenue_usd", "Revenue (USD, SEC)"]],
      cmd: "python pipeline/collect.py companies\npython pipeline/enrich.py companies\npython pipeline/sec_revenue.py\npython pipeline/build_js.py"
    },
    people: {
      label: "People", title: "name", group: "field",
      fields: [["years", "Years"], ["field", "Field"], ["known_for", "Known for"], ["how_made_money", "How they made money"]],
      cmd: "python pipeline/collect.py people\npython pipeline/enrich.py people\npython pipeline/build_js.py"
    },
    glossary: {
      label: "Glossary & Standards", title: "term", group: "type",
      fields: [["type", "Type"], ["definition", "Definition"]],
      cmd: "python pipeline/collect.py glossary\npython pipeline/enrich.py glossary\npython pipeline/build_js.py"
    },
    space: {
      label: "Space", title: "name", group: "kind",
      fields: [["kind", "Kind"], ["year", "Year"], ["summary", "Summary"]],
      cmd: "python pipeline/collect.py space\npython pipeline/enrich.py space\npython pipeline/build_js.py"
    },
    extras: {
      label: "Extras", title: "name", group: "type",
      fields: [["type", "Type"], ["year", "Year"], ["summary", "Summary"]],
      cmd: "python pipeline/collect.py extras\npython pipeline/enrich.py extras\npython pipeline/build_js.py"
    }
  };

  // ---------- helpers ----------
  function el(tag, props) {
    var n = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      if (k === "text") n.textContent = props[k];
      else if (k === "class") n.className = props[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), props[k]);
      else n.setAttribute(k, props[k]);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null) continue;
      n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return n;
  }
  function has(v) { return v !== null && v !== undefined && v !== "" && v !== "None"; }
  function fmt(v) {
    if (typeof v === "number") return v >= 1e9 ? "$" + (v / 1e9).toFixed(1) + "B" : v.toLocaleString();
    return String(v);
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u || "") ? u : null; }
  function badge(status) {
    if (!status || status === "reviewed") return null;
    return el("span", { class: "badge", text: status });
  }
  function dl(pairs) {
    var d = el("dl");
    pairs.forEach(function (p) {
      if (!has(p[1])) return;
      d.appendChild(el("dt", { text: p[0] }));
      d.appendChild(el("dd", { text: fmt(p[1]) }));
    });
    return d;
  }

  // ---------- shell: header + tabs ----------
  var view = document.getElementById("view");
  var tabsEl = document.getElementById("tabs");
  var current = "tree", pendingSelect = null, pendingSearch = null, pendingChain = null;

  function renderMeta() {
    var m = (TD.meta && TD.meta.counts) || {};
    var parts = ["Tree: " + (m.tree || 0)];
    Object.keys(MODULES).forEach(function (k) { parts.push(MODULES[k].label + ": " + (m[k] || 0)); });
    parts.push("Supply chains: " + (m.chains || 0));
    document.getElementById("meta").textContent = "Entries: " + parts.join("  |  ") + (TD.meta ? "  |  Built " + TD.meta.built : "");
  }

  function renderTabs() {
    tabsEl.textContent = "";
    var all = [["tree", "Tech Tree"]].concat(Object.keys(MODULES).map(function (k) { return [k, MODULES[k].label]; })).concat([["chains", "Supply Chains"], ["notes", "My Notes"]]);
    all.forEach(function (t) {
      var b = el("button", { text: t[1], role: "tab", "aria-selected": String(current === t[0]), onclick: function () { current = t[0]; renderTabs(); render(); } });
      tabsEl.appendChild(b);
    });
  }

  function goto(scope) {
    var i = scope.indexOf(":"), kind = scope.slice(0, i), val = scope.slice(i + 1);
    if (kind === "tree") { pendingSelect = val; current = "tree"; }
    else if (kind === "chain") { pendingChain = val; current = "chains"; }
    else { pendingSearch = val; current = kind; }
    renderTabs(); render();
  }

  function render() {
    view.textContent = "";
    if (current === "tree") renderTree();
    else if (current === "chains") renderChains();
    else if (current === "notes") { if (window.TDNotes) window.TDNotes.renderTab(view, goto); }
    else renderModule(current);
  }

  // ---------- Tree view ----------
  function renderTree() {
    var nodes = TD.tree || [];
    var byId = {}, kids = {};
    nodes.forEach(function (n) { byId[n.id] = n; (kids[n.parent] = kids[n.parent] || []).push(n); });
    var root = byId["tech"];
    if (!root) { view.appendChild(el("p", { text: "No tree data found. Run python pipeline/build_js.py" })); return; }

    var focus = "tech", selected = "tech", query = "";
    var expanded = {}; expanded["tech"] = true;
    if (pendingSelect && byId[pendingSelect]) {
      selected = pendingSelect;
      path(selected).forEach(function (p) { expanded[p.id] = true; });
    }
    pendingSelect = null;

    var search = el("input", { type: "search", placeholder: "Search: transistor, quantum, HFT...", "aria-label": "Search tree" });
    var chips = el("div", { class: "chips scroll" });
    var treeBox = el("div", { class: "card tree" });
    var detail = el("div", { class: "card detail" });
    view.appendChild(el("div", { class: "tools" }, search));
    view.appendChild(chips);
    view.appendChild(el("div", { class: "split" }, treeBox, detail));

    function path(id) {
      var out = [], n = byId[id];
      while (n) { out.unshift(n); n = byId[n.parent]; }
      return out;
    }
    function text(n) {
      return [n.name, n.what, n.hardware, n.software, n.example, n.when].join(" ").toLowerCase();
    }
    function subtreeIds(id, set) { set[id] = true; (kids[id] || []).forEach(function (k) { subtreeIds(k.id, set); }); return set; }

    function matchSet() {
      if (!query) return null;
      var inFocus = subtreeIds(focus, {}), keep = {};
      nodes.forEach(function (n) {
        if (inFocus[n.id] && text(n).indexOf(query) !== -1) path(n.id).forEach(function (p) { keep[p.id] = true; });
      });
      return keep;
    }

    function drawChips() {
      chips.textContent = "";
      var list = [{ id: "tech", name: "All" }].concat(kids["tech"] || []);
      list.forEach(function (c) {
        chips.appendChild(el("button", { class: "chip", text: c.name.split(":")[0], "aria-pressed": String(focus === c.id),
          onclick: function () { focus = c.id; if (c.id !== "tech") expanded[c.id] = true; drawChips(); drawTree(); } }));
      });
    }

    function nodeLi(n, keep) {
      var children = (kids[n.id] || []).filter(function (k) { return !keep || keep[k.id]; });
      var open = keep ? true : !!expanded[n.id];
      var li = el("li");
      var tw = el("button", { class: "twisty" + (children.length ? "" : " leaf"), text: open ? "▾" : "▸", "aria-label": "Expand or collapse " + n.name,
        onclick: function () { expanded[n.id] = !open; drawTree(); } });
      var nm = el("button", { class: "name", "aria-current": String(selected === n.id),
        onclick: function () { selected = n.id; expanded[n.id] = true; drawTree(); drawDetail(); if (window.innerWidth < 860) detail.scrollIntoView({ behavior: "smooth", block: "start" }); } },
        n.name, el("span", { class: "when", text: n.when || "" }));
      li.appendChild(el("div", { class: "node" }, tw, nm));
      if (children.length && open) {
        var ul = el("ul");
        children.forEach(function (c) { ul.appendChild(nodeLi(c, keep)); });
        li.appendChild(ul);
      }
      return li;
    }

    function drawTree() {
      treeBox.textContent = "";
      var keep = matchSet();
      if (keep && !Object.keys(keep).length) { treeBox.appendChild(el("p", { text: "No matches. Try a shorter word." })); return; }
      var ul = el("ul");
      ul.appendChild(nodeLi(byId[focus], keep));
      treeBox.appendChild(ul);
    }

    function drawDetail() {
      var n = byId[selected];
      detail.textContent = "";
      detail.setAttribute("data-scope", "tree:" + selected);
      detail.appendChild(el("div", { class: "crumbs", text: path(selected).map(function (p) { return p.name; }).join("  ›  ") }));
      var h = el("h2", { text: n.name });
      var b = badge(n.status); if (b) h.appendChild(b);
      detail.appendChild(h);
      detail.appendChild(el("div", { class: "crumbs", text: n.when || "" }));
      detail.appendChild(el("p", { text: n.what || "" }));
      detail.appendChild(dl([["Hardware / tools used", n.hardware], ["Software / methods", n.software], ["Worked example", n.example]]));
      var ch = kids[n.id] || [];
      if (ch.length) {
        detail.appendChild(el("dl", {}, el("dt", { text: "Sub-topics (" + ch.length + ")" })));
        var wrap = el("div", { class: "chips" });
        ch.forEach(function (c) {
          wrap.appendChild(el("button", { class: "chip", text: c.name, "aria-pressed": "false", onclick: function () { selected = c.id; expanded[n.id] = true; drawTree(); drawDetail(); } }));
        });
        detail.appendChild(wrap);
      }
      if (window.TDNotes) window.TDNotes.apply(detail);
    }

    search.addEventListener("input", function () { query = search.value.trim().toLowerCase(); drawTree(); });
    drawChips(); drawTree(); drawDetail();
  }

  // ---------- Supply chains view ----------
  function renderChains() {
    var chains = TD.chains || [];
    if (!chains.length) {
      view.appendChild(el("div", { class: "card empty" }, el("h2", { text: "Supply chains: no data" }),
        el("p", { text: "Run UPDATE.bat once (it rebuilds the website data), then refresh." })));
      return;
    }
    var cid = chains[0].id, sid = "overview", mkey = "retail";
    if (pendingChain) {
      var pp = pendingChain.split(":");
      chains.forEach(function (c) { if (c.id === pp[0]) cid = c.id; });
      if (pp[1] && pp[1].indexOf("money-") === 0) mkey = pp[1].slice(6);
      else if (pp[1]) sid = pp[1];
      pendingChain = null;
    }
    function cur() { for (var i = 0; i < chains.length; i++) if (chains[i].id === cid) return chains[i]; return chains[0]; }

    var chips = el("div", { class: "chips scroll" });
    var head = el("div", { class: "card", "data-scope": "" });
    var flowBox = el("div");
    var detail = el("div", { class: "card detail" });
    var below = el("div", { class: "stack" });
    view.appendChild(chips);
    view.appendChild(head);
    view.appendChild(el("p", { class: "legend", text: "Margin tier is a rough guide (low, medium, high), not a figure. Click a step for details. Select any text to highlight it or add a note." }));
    view.appendChild(el("div", { class: "split" }, flowBox, detail));
    view.appendChild(el("div", { style: "margin-top:16px" }, below));

    function tier(t) { return el("span", { class: "tier " + (t === "high" ? "high" : ""), text: "margin: " + t }); }

    function drawChips() {
      chips.textContent = "";
      chains.forEach(function (c) {
        chips.appendChild(el("button", { class: "chip", text: c.name.split(" (")[0], "aria-pressed": String(c.id === cid),
          onclick: function () { cid = c.id; sid = "overview"; mkey = "retail"; drawAll(); } }));
      });
    }
    function drawHead() {
      var c = cur();
      head.textContent = "";
      head.setAttribute("data-scope", "chain:" + c.id + ":overview");
      var h = el("h2", { text: c.name });
      var b = badge(c.status); if (b) h.appendChild(b);
      head.appendChild(h);
      head.appendChild(el("p", { text: c.summary }));
      if (window.TDNotes) window.TDNotes.apply(head);
    }
    function drawFlow() {
      var c = cur();
      flowBox.textContent = "";
      var ol = el("ol", { class: "flow" });
      c.stages.forEach(function (s, i) {
        var btn = el("button", { class: "stage", "aria-current": String(sid === s.id), onclick: function () { sid = s.id; drawFlow(); drawDetail(); if (window.innerWidth < 860) detail.scrollIntoView({ behavior: "smooth", block: "start" }); } },
          el("span", { class: "num", text: String(i + 1) }),
          el("span", { class: "t" }, s.name, tier(s.margin_tier)));
        ol.appendChild(el("li", {}, btn));
      });
      flowBox.appendChild(ol);
    }
    function drawDetail() {
      var c = cur(), s = null;
      c.stages.forEach(function (x) { if (x.id === sid) s = x; });
      detail.textContent = "";
      if (!s) {
        detail.setAttribute("data-scope", "chain:" + c.id + ":overview-steps");
        detail.appendChild(el("h3", { text: "How to read this" }));
        detail.appendChild(el("p", { text: "Steps run from raw materials to the end customer. Pick a step to see what happens there, who the main companies are and how that step earns money." }));
        return;
      }
      detail.setAttribute("data-scope", "chain:" + c.id + ":" + s.id);
      var h = el("h2", { text: s.name }); detail.appendChild(h);
      detail.appendChild(el("p", { text: s.what }));
      detail.appendChild(dl([["Main companies and examples", (s.examples || []).join(", ")], ["How this step makes money", s.makes_money], ["Typical margin tier", s.margin_tier], ["Good to know", s.note]]));
      if (window.TDNotes) window.TDNotes.apply(detail);
    }
    function drawBelow() {
      var c = cur();
      below.textContent = "";
      var money = el("div", { class: "card" });
      money.appendChild(el("h3", { text: "How the money flows" }));
      var tabs = el("div", { class: "chips" });
      [["retail", "Retail (single buyers)"], ["bulk", "Bulk (large buyers)"], ["government", "Government"]].forEach(function (t) {
        tabs.appendChild(el("button", { class: "chip", text: t[1], "aria-pressed": String(mkey === t[0]), onclick: function () { mkey = t[0]; drawBelow(); } }));
      });
      money.appendChild(tabs);
      var body = el("p", { text: c.money[mkey] || "", "data-scope": "chain:" + c.id + ":money-" + mkey });
      money.appendChild(body);
      below.appendChild(money);
      var risk = el("div", { class: "card", "data-scope": "chain:" + c.id + ":risks" });
      risk.appendChild(el("h3", { text: "Main risks" }));
      var ul = el("ul", { class: "risks" });
      (c.risks || []).forEach(function (r) { ul.appendChild(el("li", { text: r })); });
      risk.appendChild(ul);
      if (c.india_note) { risk.appendChild(el("h3", { text: "India note", style: "margin-top:12px" })); risk.appendChild(el("p", { text: c.india_note })); }
      below.appendChild(risk);
      if (window.TDNotes) window.TDNotes.apply(below);
    }
    function drawAll() { drawChips(); drawHead(); drawFlow(); drawDetail(); drawBelow(); }
    drawAll();
  }

  // ---------- Generic module view ----------
  function renderModule(key) {
    var def = MODULES[key];
    var items = TD[key] || [];
    if (!items.length) {
      view.appendChild(el("div", { class: "card empty" },
        el("h2", { text: def.label + ": not filled yet" }),
        el("p", { text: "This module fills up when you run the update pipeline. Run these commands once from the project folder (details in BUILD_GUIDE.md):" }),
        el("code", { text: def.cmd }),
        el("p", { text: "Then refresh this page. Entries appear here labelled ai-draft until you review them." })));
      return;
    }
    var search = el("input", { type: "search", placeholder: "Search " + def.label + "...", "aria-label": "Search" });
    var groupVals = {};
    items.forEach(function (e) { groupVals[has(e[def.group]) ? e[def.group] : (def.fallback || "Other")] = true; });
    var sel = el("select", { "aria-label": "Filter group" }, el("option", { value: "", text: "All groups" }));
    Object.keys(groupVals).sort().forEach(function (g) { sel.appendChild(el("option", { value: g, text: g })); });
    var out = el("div"), limit = 120;
    if (pendingSearch) { search.value = pendingSearch; pendingSearch = null; }
    view.appendChild(el("div", { class: "tools" }, search, sel));
    view.appendChild(out);

    function draw() {
      out.textContent = "";
      var q = search.value.trim().toLowerCase(), g = sel.value;
      var list = items.filter(function (e) {
        var grp = has(e[def.group]) ? e[def.group] : (def.fallback || "Other");
        if (g && grp !== g) return false;
        return !q || JSON.stringify(e).toLowerCase().indexOf(q) !== -1;
      });
      var groups = {};
      list.forEach(function (e) { var grp = has(e[def.group]) ? e[def.group] : (def.fallback || "Other"); (groups[grp] = groups[grp] || []).push(e); });
      var names = Object.keys(groups).sort();
      var shown = 0;
      names.forEach(function (name) {
        if (shown >= limit) return;
        out.appendChild(el("h3", { class: "grp", text: name + " (" + groups[name].length + ")" }));
        var grid = el("div", { class: "grid" });
        groups[name].forEach(function (e) {
          if (shown >= limit) return;
          shown++;
          var h = el("h3", { text: e[def.title] || "(untitled)" });
          var b = badge(e.status); if (b) h.appendChild(b);
          var card = el("div", { class: "card", "data-scope": key + ":" + (e[def.title] || "") }, h, dl(def.fields.map(function (f) { return [f[1], e[f[0]]]; })));
          var u = safeUrl(e.source_url);
          if (u) card.appendChild(el("p", {}, el("a", { href: u, target: "_blank", rel: "noopener noreferrer", text: "Source" })));
          grid.appendChild(card);
        });
        out.appendChild(grid);
      });
      if (!list.length) out.appendChild(el("p", { text: "No matches." }));
      if (window.TDNotes) window.TDNotes.apply(out);
      if (shown < list.length) out.appendChild(el("button", { class: "more", text: "Show more (" + (list.length - shown) + " left)", onclick: function () { limit += 120; draw(); } }));
    }
    search.addEventListener("input", function () { limit = 120; draw(); });
    sel.addEventListener("change", function () { limit = 120; draw(); });
    draw();
  }

  renderMeta(); renderTabs(); render();
})();
