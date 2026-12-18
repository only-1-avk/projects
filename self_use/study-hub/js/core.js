/* Core: helpers, storage, dates, router, shell. No network, works from file://. */
(function () {
  var H = window.HUB;

  /* ---------- DOM helper ---------- */
  H.h = function (tag, props) {
    var node = document.createElement(tag);
    props = props || {};
    Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") node.className = v;
      else if (k === "text") node.textContent = v;
      else if (k === "on") Object.keys(v).forEach(function (ev) { node.addEventListener(ev, v[ev]); });
      else if (k === "value") node.value = v;
      else if (k === "checked") node.checked = !!v;
      else node.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) add(node, arguments[i]);
    return node;
  };
  function add(node, kid) {
    if (kid === null || kid === undefined || kid === false) return;
    if (Array.isArray(kid)) { kid.forEach(function (k) { add(node, k); }); return; }
    node.appendChild(typeof kid === "string" || typeof kid === "number" ? document.createTextNode(String(kid)) : kid);
  }
  var h = H.h;

  /* ---------- storage ---------- */
  var KEY = "studyhub.v1";
  var mem = null;
  H.state = { done: {}, notes: {}, theme: "" };
  H.store = {
    load: function () {
      try {
        var raw = window.localStorage.getItem(KEY);
        if (raw) { var s = JSON.parse(raw); delete s.start; H.state = Object.assign(H.state, s); H.state.done = s.done || {}; H.state.notes = s.notes || {}; }
        H.storeOk = true;
      } catch (e) { H.storeOk = false; if (mem) H.state = mem; }
    },
    save: function () {
      mem = H.state;
      try { window.localStorage.setItem(KEY, JSON.stringify(H.state)); } catch (e) { H.storeOk = false; }
    },
    isDone: function (id) { return !!H.state.done[id]; },
    toggle: function (id) {
      if (H.state.done[id]) delete H.state.done[id]; else H.state.done[id] = Date.now();
      H.store.save();
      H.refreshProgress();
    },
    setNote: function (id, text) {
      if (text) H.state.notes[id] = text; else delete H.state.notes[id];
      H.store.save();
    }
  };

  /* ---------- labels (no clock, no start date: the plan uses fixed labels from data/schedule.js) ---------- */
  H.uid = function (w, d) { return "W" + w + ".D" + d; };
  H.unitHref = function (w, d) { return "#/unit/" + w + "/" + d; };
  H.dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  H.slotsFor = function (di) { return di < 5 ? H.config.weekdaySlots : H.config.weekendSlots; };

  /* ---------- data helpers ---------- */
  H.link = function (id) { return H.byId[id]; };
  H.chip = function (id) {
    var r = H.byId[id];
    if (!r) return h("span", { class: "chip missing", text: "missing: " + id });
    return h("a", { class: "chip", href: r.url, target: "_blank", rel: "noopener noreferrer", title: r.note }, r.name);
  };
  H.lcUrl = function (name) { return "https://leetcode.com/problemset/?search=" + encodeURIComponent(name); };
  H.trimOf = function (w, di) { var V = H.v2 || {}; return (V.trim || {})[w + "." + (di + 1)] || {}; };
  H.addonOf = function (w, di) { var V = H.v2 || {}; return (V.addons || {})[w + "." + (di + 1)] || null; };
  H.taskIds = function (w, di) {
    var out = [], day = H.plan[w - 1].days[di], trim = H.trimOf(w, di), add = H.addonOf(w, di);
    H.slotsFor(di).forEach(function (s) {
      if (trim[s.key]) return;
      var b = day.b[s.key];
      b.k.forEach(function (_, i) { out.push(["t", w, di, s.key, i].join(".")); });
    });
    if (add) add.k.forEach(function (_, i) { out.push(["x", w, di, i].join(".")); });
    return out;
  };
  H.dayStats = function (w, di) {
    var ids = H.taskIds(w, di), d = 0;
    ids.forEach(function (id) { if (H.state.done[id]) d++; });
    return { done: d, total: ids.length };
  };
  H.weekStats = function (w) {
    var d = 0, t = 0;
    for (var i = 0; i < 7; i++) { var s = H.dayStats(w, i); d += s.done; t += s.total; }
    return { done: d, total: t };
  };
  H.allStats = function () {
    var d = 0, t = 0;
    H.plan.forEach(function (p) { var s = H.weekStats(p.n); d += s.done; t += s.total; });
    return { done: d, total: t };
  };
  H.pct = function (s) { return s.total ? Math.round(100 * s.done / s.total) : 0; };

  /* ---------- progress refresh (header and live bars) ---------- */
  H.refreshProgress = function () {
    var s = H.allStats(), p = H.pct(s);
    var bar = document.getElementById("overallBar"), txt = document.getElementById("overallPct");
    if (bar) bar.style.width = p + "%";
    if (txt) txt.textContent = p + "%";
    document.querySelectorAll("[data-live]").forEach(function (el) {
      var parts = el.getAttribute("data-live").split(":");
      var st = parts[0] === "day" ? H.dayStats(+parts[1], +parts[2]) : parts[0] === "week" ? H.weekStats(+parts[1]) : H.allStats();
      var pp = H.pct(st);
      if (el.classList.contains("fill")) el.style.width = pp + "%";
      else if (el.classList.contains("cell")) el.style.setProperty("--p", pp + "%");
      else el.textContent = st.done + " of " + st.total + " tasks (" + pp + "%)";
    });
  };

  /* ---------- router ---------- */
  H.views = {};
  H.nav = [
    ["Plan", [["next", "Next up"], ["plan", "3-phase plan"], ["calendar", "Calendar"], ["phase3", "Phase 3 drills"], ["modules", "Modules"], ["rules", "Routine and rules"], ["jobs", "Job track"], ["progress", "Progress"]]],
    ["Reference", [["skills", "Skill map"], ["dsa", "DSA"], ["design", "System design"], ["git", "Git, CMD and tools"], ["programs", "Python programs"]]],
    ["Library", [["hub", "Resource hub"], ["practice", "Practice sites"], ["glossary", "Standards and protocols"]]],
    ["Dev", [["dev", "Developer details"]]]
  ];
  H.go = function (hash) { if (location.hash === "#" + hash) H.render(); else location.hash = hash; };
  H.render = function () {
    H.curUnit = null;
    var raw = (location.hash || "#/next").replace(/^#\/?/, ""), parts = raw.split("/");
    var name = parts[0] || "next", main = document.getElementById("main");
    if (name === "today") name = "unit";
    var view = H.views[name] || H.views.next;
    main.textContent = "";
    var out = view(parts.slice(1));
    if (out) main.appendChild(out);
    document.querySelectorAll("#rail a").forEach(function (a) { a.classList.toggle("on", a.getAttribute("data-route") === (H.views[name] ? (name === "unit" ? "calendar" : name === "week" ? "modules" : name) : "next")); });
    document.body.classList.remove("nav-open");
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
    H.refreshProgress();
  };

  /* ---------- search ---------- */
  H.buildIndex = function () {
    var idx = [];
    H.res.forEach(function (r) { idx.push({ k: "Resource", t: r[1], s: r[4], url: r[2], q: (r[1] + " " + r[4] + " " + r[3]).toLowerCase() }); });
    H.glossary.forEach(function (g) { idx.push({ k: "Glossary", t: g[0], s: g[2], route: "glossary", q: (g[0] + " " + g[2]).toLowerCase() }); });
    H.skillAreas.forEach(function (a) { a.rows.forEach(function (r) { idx.push({ k: "Skill", t: r.n, s: a.name + ": " + r.k, route: "skills/" + a.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), q: (r.n + " " + r.k + " " + a.name).toLowerCase() }); }); });
    H.programs.forEach(function (p) { idx.push({ k: "Program " + p[0], t: p[1], s: p[2], route: "programs", q: (p[1] + " " + p[2] + " " + p[3]).toLowerCase() }); });
    H.dsa.patterns.forEach(function (p) {
      idx.push({ k: "DSA pattern", t: p.name, s: p.idea, route: "dsa/" + p.id, q: (p.name + " " + p.idea).toLowerCase() });
      p.problems.forEach(function (pr) { idx.push({ k: "DSA problem", t: pr[0], s: p.name + ", " + pr[1], url: H.lcUrl(pr[0]), q: (pr[0] + " " + p.name).toLowerCase() }); });
    });
    H.design.designs.forEach(function (d) { idx.push({ k: "Design " + d.n, t: d.name, s: d.ask, route: "design/designs", q: (d.name + " " + d.ask).toLowerCase() }); });
    H.design.blocks.forEach(function (b) { idx.push({ k: "Design block", t: b[0], s: b[1], route: "design/blocks", q: (b[0] + " " + b[1] + " " + b[4]).toLowerCase() }); });
    H.tools.gitGroups.forEach(function (g) { g.items.forEach(function (i) { idx.push({ k: "Git", t: i[0], s: i[1], route: "git/git", q: (i[0] + " " + i[1]).toLowerCase() }); }); });
    H.tools.cmdGroups.forEach(function (g) { g.items.forEach(function (i) { idx.push({ k: "Command line", t: i[0] + ": " + i[1], s: i[2] + " | " + i[3], route: "git/cmd", q: (i[0] + " " + i[1] + " " + i[2] + " " + i[3]).toLowerCase() }); }); });
    H.plan.forEach(function (w) {
      idx.push({ k: "Module W" + w.n, t: w.title, s: w.theme, route: "week/" + w.n, q: ("w" + w.n + " " + w.title + " " + w.theme).toLowerCase() });
      w.days.forEach(function (d, i) { var u = H.uid(w.n, i + 1); idx.push({ k: "Unit " + u, t: d.f, s: w.title, route: "unit/" + w.n + "/" + (i + 1), q: (u + " " + d.f + " " + w.title).toLowerCase() }); });
    });
    H.index = idx;
  };
  H.search = function (q) {
    q = q.trim().toLowerCase();
    if (q.length < 2) return [];
    var words = q.split(/\s+/);
    return H.index.filter(function (e) { return words.every(function (w) { return e.q.indexOf(w) >= 0; }); }).slice(0, 14);
  };

  /* ---------- shell ---------- */
  H.buildShell = function () {
    var rail = document.getElementById("rail");
    H.nav.forEach(function (g) {
      rail.appendChild(h("p", { class: "rail-h", text: g[0] }));
      g[1].forEach(function (n) {
        rail.appendChild(h("a", { href: "#/" + n[0], "data-route": n[0] }, n[1]));
      });
    });
    var box = document.getElementById("q"), list = document.getElementById("results");
    function closeList() { list.hidden = true; list.textContent = ""; }
    box.addEventListener("input", function () {
      var res = H.search(box.value);
      list.textContent = "";
      if (!res.length) { list.hidden = box.value.trim().length < 2; if (!list.hidden) list.appendChild(h("p", { class: "none", text: "No match. Try another word." })); return; }
      list.hidden = false;
      res.forEach(function (e) {
        var a = e.url ? h("a", { href: e.url, target: "_blank", rel: "noopener noreferrer" }) : h("a", { href: "#/" + e.route });
        a.appendChild(h("b", { text: e.t }));
        a.appendChild(h("span", { text: e.k + (e.s ? ": " + e.s : "") }));
        a.addEventListener("click", function () { closeList(); box.value = ""; });
        list.appendChild(a);
      });
    });
    box.addEventListener("keydown", function (ev) { if (ev.key === "Escape") { closeList(); box.blur(); } });
    document.addEventListener("click", function (ev) { if (!ev.target.closest(".search")) closeList(); });
    document.addEventListener("keydown", function (ev) {
      if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === "/") { ev.preventDefault(); box.focus(); return; }
      if (ev.key === "?") { ev.preventDefault(); H.go("/dev/keys"); return; }
      var map = { n: "/next", p: "/plan", c: "/calendar", g: "/progress", d: "/dsa", s: "/design", t: "/rules" };
      if (map[ev.key]) { ev.preventDefault(); H.go(map[ev.key]); return; }
      if ((ev.key === "j" || ev.key === "k") && H.curUnit) {
        var btn = document.querySelector(ev.key === "j" ? "[data-nav=next]" : "[data-nav=prev]");
        if (btn) btn.click();
      }
    });
    document.getElementById("menu").addEventListener("click", function () { document.body.classList.toggle("nav-open"); });
    document.getElementById("themeBtn").addEventListener("click", function () {
      H.state.theme = H.state.theme === "light" ? "dark" : "light"; H.store.save(); H.applyTheme();
    });
  };
  H.applyTheme = function () {
    if (H.state.theme === "light") document.documentElement.setAttribute("data-theme", "light");
    else document.documentElement.removeAttribute("data-theme");
  };

  H.boot = function () {
    H.store.load(); H.applyTheme(); H.buildIndex(); H.buildShell();
    window.addEventListener("hashchange", function () { var l = document.getElementById("results"); l.hidden = true; l.textContent = ""; document.getElementById("q").value = ""; H.render(); });
    H.render();
  };
})();
