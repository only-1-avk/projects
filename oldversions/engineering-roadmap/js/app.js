(function () {
  "use strict";

  var RM = window.RM;
  var MODES = RM.modes;
  var DAYS = RM.days;
  var W = RM.weeks.slice().sort(function (a, b) { return a.n - b.n; });
  var KEY = "engineering-roadmap.v1";

  var store = { done: {}, notes: {}, weekDone: {}, start: RM.defaultStart, theme: "" };
  var storageOk = true;
  var state = { view: "roadmap", week: 1, tab: "ov", filter: "all" };

  /* ---------- storage ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        ["done", "notes", "weekDone"].forEach(function (k) { if (o[k] && typeof o[k] === "object") store[k] = o[k]; });
        if (typeof o.start === "string") store.start = o.start;
        if (typeof o.theme === "string") store.theme = o.theme;
      }
    } catch (e) { storageOk = false; }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { storageOk = false; }
  }

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : "#"; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function modeOf(id) { return MODES.filter(function (m) { return m.id === id; })[0]; }
  function weekOf(n) { return W[n - 1]; }

  function parseDate(s) {
    var p = String(s).split("-");
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmt(d) { return MON[d.getMonth()] + " " + d.getDate(); }
  function weekStart(n) { return addDays(parseDate(store.start), (n - 1) * 7); }
  function rangeText(n) {
    var s = weekStart(n), e = addDays(s, 6);
    return fmt(s) + " - " + fmt(e) + (e.getFullYear() !== new Date().getFullYear() || true ? ", " + e.getFullYear() : "");
  }
  function currentWeek() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var diff = Math.floor((today - parseDate(store.start)) / 86400000);
    if (diff < 0) return 0;
    return Math.min(W.length, Math.floor(diff / 7) + 1);
  }
  function phaseOf(n) {
    return RM.phases.filter(function (p) { return n >= p.from && n <= p.to; })[0] || { name: "" };
  }

  /* ---------- progress model ---------- */
  function reviewList(w) { return (w.review || []).concat(RM.defaultReview); }
  function checkItems(w) {
    var out = [];
    MODES.forEach(function (m) {
      var d = w[m.id]; if (!d) return;
      (d.do || []).forEach(function (_, i) { out.push({ id: w.n + "." + m.id + ".d" + i, mode: m.id }); });
      (d.interview || []).forEach(function (_, i) { out.push({ id: w.n + "." + m.id + ".q" + i, mode: m.id }); });
      (d.behavioural || []).forEach(function (_, i) { out.push({ id: w.n + "." + m.id + ".b" + i, mode: m.id }); });
    });
    reviewList(w).forEach(function (_, i) { out.push({ id: w.n + ".rv.r" + i, mode: "rv" }); });
    return out;
  }
  function progress(w, mode) {
    var items = checkItems(w).filter(function (i) { return !mode || i.mode === mode; });
    var done = items.filter(function (i) { return store.done[i.id]; }).length;
    return { done: done, total: items.length, pct: items.length ? Math.round(done * 100 / items.length) : 0 };
  }
  function sessions(w) {
    var total = 0, done = 0;
    MODES.forEach(function (m) {
      m.slots.forEach(function (on, d) {
        if (!on) return; total++;
        if (store.done[w.n + "." + m.id + ".s" + d]) done++;
      });
    });
    return { done: done, total: total };
  }
  function status(w) {
    var p = progress(w);
    if (store.weekDone[w.n] || (p.total && p.pct === 100)) return "complete";
    if (p.done > 0 || sessions(w).done > 0) return "progress";
    return "todo";
  }
  var STATUS_TEXT = { complete: "Complete", progress: "In progress", todo: "Not started" };

  /* ---------- html builders ---------- */
  function ul(arr, cls) {
    return '<ul class="' + (cls || "plain") + '">' + (arr || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>";
  }
  function ol(arr) {
    return '<ol class="plain">' + (arr || []).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol>";
  }
  function checklist(w, mid, kind, arr) {
    return '<ul class="checks">' + (arr || []).map(function (t, i) {
      var id = w.n + "." + mid + "." + kind + i;
      return '<li><label><input type="checkbox" data-check="' + id + '"' + (store.done[id] ? " checked" : "") + '><span>' + esc(t) + "</span></label></li>";
    }).join("") + "</ul>";
  }
  function links(arr) {
    return '<ul class="links">' + (arr || []).map(function (l) {
      return '<li><a href="' + esc(safeUrl(l[1])) + '" target="_blank" rel="noopener noreferrer">' + esc(l[0]) + "</a></li>";
    }).join("") + "</ul>";
  }
  function card(title, body, extra) {
    return '<section class="card' + (extra ? " " + extra : "") + '">' + (title ? "<h3>" + esc(title) + "</h3>" : "") + body + "</section>";
  }

  /* ---------- top bar & sidebar ---------- */
  function renderTop() {
    var done = 0, total = 0;
    W.forEach(function (w) { var p = progress(w); done += p.done; total += p.total; });
    var pct = total ? Math.round(done * 100 / total) : 0;
    $("#overallBar").style.width = pct + "%";
    $("#overallPct").textContent = pct + "%";
    var hrs = MODES.reduce(function (s, m) { return s + m.hours; }, 0);
    $("#subtitle").textContent = W.length + " weeks - about " + hrs + " hours a week - starts " + fmt(parseDate(store.start)) + ", " + parseDate(store.start).getFullYear();
    Array.prototype.forEach.call(document.querySelectorAll("#views button"), function (b) {
      if (b.dataset.view === state.view) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
    });
  }

  function renderSide() {
    var cur = currentWeek(), html = "", lastPhase = "";
    W.forEach(function (w) {
      var ph = phaseOf(w.n).name, st = status(w), p = progress(w);
      if (ph !== lastPhase) { html += '<div class="phase">' + esc(ph) + "</div>"; lastPhase = ph; }
      html += '<button class="wk ' + st + '" data-week="' + w.n + '" aria-current="' + (state.view === "roadmap" && state.week === w.n) + '">' +
        '<span class="n">' + (st === "complete" ? "&#10003;" : w.n) + "</span>" +
        '<span class="t"><b>' + esc(w.title) + "</b><small>" + esc(rangeText(w.n).replace(/, \d{4}$/, "")) + "</small></span>" +
        (cur === w.n ? '<span class="now">Now</span>' : '<span class="pct">' + p.pct + "%</span>") + "</button>";
    });
    $("#side").innerHTML = html;
  }

  /* ---------- week view ---------- */
  function tabsHtml(w) {
    var t = '<div class="tabs" role="tablist">';
    t += tab("ov", "Overview", "", "");
    MODES.forEach(function (m) { t += tab(m.id, m.no + " " + m.short, progress(w, m.id).pct + "%", "--c:var(--" + m.id + ")"); });
    t += tab("rv", "Review", "", "");
    return t + "</div>";
    function tab(id, label, small, style) {
      return '<button class="tab" role="tab" data-tab="' + id + '" aria-selected="' + (state.tab === id) + '" style="' + style + '">' +
        (style ? '<span class="dot"></span>' : "") + esc(label) + (small ? " <small>" + small + "</small>" : "") + "</button>";
    }
  }

  function calendar(w) {
    var s = weekStart(w.n);
    var h = '<table class="cal"><thead><tr><th></th>' + DAYS.map(function (d, i) {
      return "<th>" + d + "<small>" + fmt(addDays(s, i)) + "</small></th>";
    }).join("") + "</tr></thead><tbody>";
    MODES.forEach(function (m) {
      h += '<tr><td class="rowh"><span class="dot" style="--c:var(--' + m.id + ')"></span> ' + esc(m.short) + "<small>" + esc(m.time) + "</small></td>";
      m.slots.forEach(function (on, d) {
        if (!on) { h += '<td><div class="slot off" style="--c:var(--' + m.id + ')" title="Optional catch-up time">catch-up</div></td>'; return; }
        var id = w.n + "." + m.id + ".s" + d, done = !!store.done[id];
        h += '<td><button class="slot' + (done ? " done" : "") + '" style="--c:var(--' + m.id + ')" data-check="' + id + '" aria-pressed="' + done + '" title="' + esc(m.name + " - mark session done") + '">' +
          (m.id === "m1" ? "6-9 AM" : m.id === "m2" ? (d >= 5 ? "Any 1 hr" : "Office") : m.id === "m3" ? "8-10 PM" : "11-12 PM") + "</button></td>";
      });
      h += "</tr>";
    });
    return h + "</tbody></table>";
  }

  function renderOverview(w) {
    var ses = sessions(w);
    var obj = card("Objectives for this week", ul(w.objectives));
    var del = card("Deliverable - what 'done' looks like", "<p style='margin:0'>" + esc(w.deliverable) + "</p>");
    var cal = card("Study schedule", calendar(w) +
      '<p class="note">Tap a block when you finish that session (' + ses.done + " of " + ses.total + " done). Dashed blocks are free for catch-up.</p>");
    var mini = '<div class="mini">' + MODES.map(function (m) {
      var p = progress(w, m.id), d = w[m.id] || {};
      return '<section class="card" style="--c:var(--' + m.id + ')"><b>' + m.no + ". " + esc(m.name) + "</b><small>" + esc(m.when + " - " + m.time) + "</small>" +
        '<p style="margin:0 0 10px;font-size:13.5px">' + esc(d.focus || "") + '</p><div class="bar"><span style="width:' + p.pct + '%"></span></div>' +
        '<button class="btn" data-tab="' + m.id + '">Open (' + p.done + "/" + p.total + ")</button></section>";
    }).join("") + "</div>";
    return '<div class="cols">' + obj + del + "</div><div style='margin-top:16px'>" + cal + "</div><div style='margin-top:16px'>" + mini + "</div>";
  }

  function renderMode(w, mid) {
    var m = modeOf(mid), d = w[mid];
    if (!d) return card("", "<p>No content for this mode this week.</p>");
    var c = "--c:var(--" + mid + ")";
    var left = '<div class="stack">' +
      card("", "<p>" + esc(d.focus) + "</p>", "focus") +
      card("What to learn", ul(d.learn)) +
      card("How to study it", ol(d.how)) +
      "</div>";
    var right = '<div class="stack">' +
      card("Practical tasks", checklist(w, mid, "d", d.do)) +
      (d.project ? card("Project / exercise", '<p class="proj"><b>' + esc(d.project.name) + "</b><br>" + esc(d.project.text) + "</p>") : "") +
      (d.interview ? card("Interview prep - technical", checklist(w, mid, "q", d.interview)) : "") +
      (d.behavioural ? card("Interview prep - behavioural & communication", checklist(w, mid, "b", d.behavioural)) : "") +
      card("Resources", links(d.links)) +
      "</div>";
    return '<div style="' + c + '"><p class="note" style="margin:0 0 12px"><b>' + esc(m.name) + "</b> - " + esc(m.when) + ", " + esc(m.time) + '</p><div class="mode-grid">' + left + right + "</div></div>";
  }

  function renderReview(w) {
    var rv = reviewList(w);
    var done = !!store.weekDone[w.n];
    var next = weekOf(w.n + 1);
    return '<div class="cols"><div>' + card("Weekly review checklist", checklist(w, "rv", "r", rv)) +
      card("Mark this week", '<button class="btn ' + (done ? "" : "primary") + '" data-act="weekdone">' + (done ? "Marked complete - tap to undo" : "Mark week complete") + "</button>" +
        '<p class="note">A week also counts as complete when every task in it is ticked.</p>') + "</div><div>" +
      card("Notes (what was hard, what to revisit)", '<textarea id="notes" placeholder="Write freely. Saved in this browser.">' + esc(store.notes[w.n] || "") + "</textarea>") +
      (next ? card("Next week", "<b>Week " + next.n + ": " + esc(next.title) + "</b><ul class='plain'>" + (next.objectives || []).slice(0, 3).map(function (o) { return "<li>" + esc(o) + "</li>"; }).join("") + "</ul>" +
        '<p style="margin:10px 0 0"><button class="btn" data-week="' + next.n + '">Go to week ' + next.n + "</button></p>") :
        card("You made it", "<p style='margin:0'>This is the last week. Keep the daily habit going and keep applying.</p>")) +
      "</div></div>";
  }

  function renderWeek() {
    var w = weekOf(state.week); if (!w) return;
    var st = status(w), p = progress(w), cur = currentWeek();
    var head = '<div class="wk-head"><div><div class="eyebrow">' + esc(phaseOf(w.n).name) + " - Week " + w.n + " of " + W.length + "</div>" +
      "<h2>" + esc(w.title) + "</h2><p>" + esc(w.theme) + "</p>" +
      '<p><span class="status ' + st + '">' + STATUS_TEXT[st] + "</span> &nbsp; " + esc(rangeText(w.n)) +
      (cur === w.n ? " &nbsp; <b style='color:var(--accent)'>This week</b>" : "") + " &nbsp; " + p.done + "/" + p.total + " tasks</p></div>" +
      '<div class="nav-btns"><button class="btn" data-week="' + (w.n - 1) + '"' + (w.n <= 1 ? " disabled" : "") + '>&larr; Prev</button>' +
      '<button class="btn" data-week="' + (w.n + 1) + '"' + (w.n >= W.length ? " disabled" : "") + ">Next &rarr;</button></div></div>";
    var body = state.tab === "ov" ? renderOverview(w) : state.tab === "rv" ? renderReview(w) : renderMode(w, state.tab);
    $("#main").innerHTML = head + tabsHtml(w) + body;
  }

  /* ---------- coverage + guide ---------- */
  function renderCoverage() {
    var A = window.RM_AUDIT || [];
    var f = state.filter;
    var kept = 0, added = 0;
    A.forEach(function (a) { a.items.forEach(function (i) { if (i.src === "new") added++; else kept++; }); });
    var html = '<h2 style="margin-bottom:4px">Coverage audit</h2><p style="color:var(--mut);margin:0 0 14px">Every skill from your Excel roadmap (' + kept +
      ") and the gaps I added (" + added + "), with the week that teaches each. Click a week number to jump to it.</p>" +
      '<div class="filters">' + [["all", "All"], ["old", "From Excel"], ["new", "Added"]].map(function (x) {
        return '<button data-filter="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + "</button>";
      }).join("") + '</div><div class="cov">';
    A.forEach(function (a) {
      var rows = a.items.filter(function (i) { return f === "all" || (f === "new" ? i.src === "new" : i.src !== "new"); });
      if (!rows.length) return;
      html += '<section class="card"><h3>' + esc(a.area) + "</h3><table>" + rows.map(function (i) {
        return "<tr><td>" + esc(i.n) + '<span class="tag ' + (i.src === "new" ? "new" : "old") + '">' + (i.src === "new" ? "Added" : "Excel") + '</span></td><td class="w">' +
          i.w.map(function (n) { return '<span class="chip" data-week="' + n + '">W' + n + "</span>"; }).join("") + "</td></tr>";
      }).join("") + "</table></section>";
    });
    $("#main").innerHTML = html + "</div>";
  }

  function renderGuide() {
    var hrs = MODES.reduce(function (s, m) { return s + m.hours; }, 0);
    var rows = MODES.map(function (m) {
      return "<tr><td><b>" + m.no + ". " + esc(m.name) + "</b></td><td>" + esc(m.when) + "</td><td>" + esc(m.time) + "</td><td>" + m.hours + "h</td></tr>";
    }).join("");
    $("#main").innerHTML = '<div class="guide">' +
      card("", "<h2>How to use this</h2>" + ol([
        "Open the Roadmap, pick your week. Start on the Overview tab to see the objectives and the weekly schedule.",
        "Work through the four mode tabs in the time slots shown. Each has what to learn, how to study it, tasks, and links.",
        "Tick tasks as you finish them and tap schedule blocks when a session is done. Everything saves in this browser.",
        "On Sunday, open the Review tab: tick the checklist, write notes, and look at next week.",
        "Use Coverage to see where every skill from your Excel plan lives, and what was added."
      ])) +
      card("", "<h2>The four modes (" + hrs + " hours a week)</h2><table><thead><tr><th>Mode</th><th>When</th><th>Time</th><th>Hours</th></tr></thead><tbody>" + rows + "</tbody></table>" +
        '<p class="note">Weekends keep only Databases and Career. Use the rest of the weekend to catch up on anything missed, or to rest.</p>') +
      card("", "<h2>Study method (same every week)</h2>" + ul([
        "Learn for 25 minutes, then build for the rest. Type code yourself; do not paste it.",
        "After each topic, close the tab and redo the task from memory. Look only when stuck.",
        "Stuck for 25 minutes? Read the hint, then redo it the next day without help.",
        "Keep an error log: each error, why it happened, the fix.",
        "Bad day? Do the minimum: 1 coding problem, 1 database query, 1 commit. Never skip two days in a row."
      ])) +
      card("", "<h2>Keeping it running</h2>" + ul([
        "Double-click index.html, or in VS Code right-click it and choose Open with Live Server (optional; plain file opening works too).",
        "Progress lives in your browser's local storage. Use Settings > Export progress now and then as a backup, and Import to restore.",
        "The same file opened from a different folder or browser starts with empty progress, so keep using one browser.",
        "To change a week's content, edit data/wNN.js. To change the start date, use Settings.",
        "To check links, run: node tools/check-links.js (needs Node 18+ and internet access)."
      ])) + "</div>";
  }

  /* ---------- routing ---------- */
  function readHash() {
    var p = location.hash.replace(/^#\/?/, "").split("/");
    if (p[0] === "coverage" || p[0] === "guide") { state.view = p[0]; return; }
    state.view = "roadmap";
    var n = parseInt(p[1], 10);
    if (n >= 1 && n <= W.length) state.week = n;
    if (/^(ov|m[1-4]|rv)$/.test(p[2] || "")) state.tab = p[2];
  }
  function writeHash() {
    var h = state.view === "roadmap" ? "#/week/" + state.week + "/" + state.tab : "#/" + state.view;
    if (location.hash !== h) history.replaceState(null, "", h);
  }
  function render(keepScroll) {
    var y = window.scrollY;
    if (state.view === "roadmap") renderWeek(); else if (state.view === "coverage") renderCoverage(); else renderGuide();
    renderSide(); renderTop(); writeHash();
    if (keepScroll) window.scrollTo(0, y);
  }
  function go(view, week, tab) {
    if (view) state.view = view;
    if (week) state.week = Math.max(1, Math.min(W.length, week));
    if (tab) state.tab = tab;
    $("#side").classList.remove("open");
    render(false);
    window.scrollTo(0, 0);
  }

  /* ---------- theme ---------- */
  function applyTheme() {
    var r = document.documentElement;
    if (store.theme) r.setAttribute("data-theme", store.theme); else r.removeAttribute("data-theme");
  }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-week],[data-tab],[data-view],[data-act],[data-filter]");
    if (!t) return;
    if (t.dataset.view) return go(t.dataset.view);
    if (t.dataset.filter) { state.filter = t.dataset.filter; return render(true); }
    if (t.dataset.week) { var n = +t.dataset.week; if (n >= 1 && n <= W.length) go("roadmap", n, state.view === "roadmap" ? state.tab : "ov"); return; }
    if (t.dataset.tab) { state.tab = t.dataset.tab; render(false); return; }
    var a = t.dataset.act;
    if (a === "toggle-nav") $("#side").classList.toggle("open");
    else if (a === "theme") {
      var dark = document.documentElement.getAttribute("data-theme") === "dark" ||
        (!store.theme && window.matchMedia("(prefers-color-scheme: dark)").matches);
      store.theme = dark ? "light" : "dark"; save(); applyTheme();
    }
    else if (a === "settings") {
      $("#startDate").value = store.start;
      $("#storageNote").textContent = storageOk ? "Progress is saved automatically in this browser." :
        "This browser is blocking local storage, so progress will not be kept. Use Export to save it.";
      $("#settings").showModal();
    }
    else if (a === "weekdone") { store.weekDone[state.week] = !store.weekDone[state.week]; save(); render(true); }
    else if (a === "export") exportProgress();
    else if (a === "reset") {
      if (confirm("Reset all ticks, notes and completion marks? This cannot be undone.")) {
        store.done = {}; store.notes = {}; store.weekDone = {}; save(); render(true);
      }
    }
  });

  document.addEventListener("change", function (e) {
    var el = e.target;
    if (el.matches && el.matches("input[data-check]")) {
      if (el.checked) store.done[el.dataset.check] = true; else delete store.done[el.dataset.check];
      save(); renderTop(); renderSide();
      var w = weekOf(state.week); // refresh counts without losing scroll
      var scroll = window.scrollY; renderWeek(); window.scrollTo(0, scroll); return;
    }
    if (el.id === "startDate" && el.value) { store.start = el.value; save(); render(true); }
    if (el.id === "importFile" && el.files[0]) importProgress(el.files[0]);
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button.slot[data-check]");
    if (!b) return;
    var id = b.dataset.check;
    if (store.done[id]) delete store.done[id]; else store.done[id] = true;
    save(); var y = window.scrollY; renderWeek(); renderSide(); renderTop(); window.scrollTo(0, y);
  });
  document.addEventListener("input", function (e) {
    if (e.target.id === "notes") { store.notes[state.week] = e.target.value; save(); }
  });
  document.addEventListener("keydown", function (e) {
    var tag = (e.target.tagName || "").toLowerCase();
    if (tag === "textarea" || tag === "input" || state.view !== "roadmap" || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "ArrowRight" && state.week < W.length) go("roadmap", state.week + 1, state.tab);
    if (e.key === "ArrowLeft" && state.week > 1) go("roadmap", state.week - 1, state.tab);
  });
  window.addEventListener("hashchange", function () { readHash(); render(false); });

  function exportProgress() {
    var blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "roadmap-progress-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function importProgress(file) {
    var r = new FileReader();
    r.onload = function () {
      try {
        var o = JSON.parse(r.result);
        if (!o || typeof o !== "object" || !o.done) throw new Error("bad file");
        store.done = o.done || {}; store.notes = o.notes || {}; store.weekDone = o.weekDone || {};
        if (typeof o.start === "string") store.start = o.start;
        save(); render(true); alert("Progress imported.");
      } catch (err) { alert("That file is not a roadmap progress export."); }
    };
    r.readAsText(file);
  }

  /* ---------- start ---------- */
  load(); applyTheme();
  var cw = currentWeek(); state.week = cw || 1;
  readHash();
  if (!location.hash && cw) state.week = cw;
  render(false);
})();
