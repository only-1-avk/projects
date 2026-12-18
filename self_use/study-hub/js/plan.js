/* Plan v2 views: Next up, 3-phase plan, calendar, unit, modules, Phase 3 drills, routine, jobs, progress, developer details.
   No view reads the system clock or a start date. Position in the plan comes from what you have ticked. */
(function () {
  var H = window.HUB, h = H.h, V = H.views, U = H.ui, P = H.v2;

  /* ---------- plan helpers ---------- */
  H.unitOrder = function () {
    var out = [];
    P.schedule.forEach(function (r) { if (r[1] !== "test") out.push([r[2], r[3]]); });
    return out;
  };
  H.rowOf = function (w, d) { return P.schedule.filter(function (r) { return r[1] !== "test" && r[2] === w && r[3] === d; })[0]; };
  H.phaseOfModule = function (w) { return P.phases.filter(function (p) { return p.modules.indexOf(w) >= 0; })[0]; };
  function ustats(w, d) { return H.dayStats(w, d - 1); }
  function unitDone(w, d) { var s = ustats(w, d); return s.total > 0 && s.done === s.total; }
  function preDone(w, d) { var r = H.rowOf(w, d); return r && r[1] === "done"; }
  function nextUnit() { var o = H.unitOrder(); for (var i = 0; i < o.length; i++) if (!preDone(o[i][0], o[i][1]) && !unitDone(o[i][0], o[i][1])) return o[i]; return null; }
  function drillKey(wi, i) { return "p3." + wi + "." + i; }
  function exitKey(pid, i) { return "exit." + pid + "." + i; }
  function phaseStats(ph) {
    var d = 0, t = 0;
    if (ph.n < 3) ph.modules.forEach(function (w) { var s = H.weekStats(w); d += s.done; t += s.total; });
    else { var s8 = H.weekStats(8); d += s8.done; t += s8.total; P.drills.forEach(function (x, wi) { x.tasks.forEach(function (_, i) { t++; if (H.state.done[drillKey(wi, i)]) d++; }); }); }
    ph.exit.forEach(function (_, i) { t++; if (H.state.done[exitKey(ph.id, i)]) d++; });
    return { done: d, total: t };
  }
  function unitsDone() { return H.unitOrder().filter(function (u) { return preDone(u[0], u[1]) || unitDone(u[0], u[1]); }).length; }
  function badge(text, cls) { return h("span", { class: "badge " + (cls || ""), text: text }); }
  function kindBadge(k) { return k === "split" ? badge("2 weekdays", "split") : k === "unit" ? badge("1 day", "day") : k === "done" ? badge("done", "ok") : badge("exit test", "test"); }
  function pbar(st) { return h("div", { class: "bar" }, h("span", { class: "fill", style: "width:" + H.pct(st) + "%" })); }
  function term(lines) { return h("pre", { class: "term" }, lines.map(function (l) { return h("div", null, h("span", { class: "pr", text: "$ " }), l); })); }

  /* ---------- Next up ---------- */
  V.next = function () {
    var root = h("div", { class: "page" }), nu = nextUnit();
    root.appendChild(U.pageHead("Next up", "Your position comes from what you have ticked, not from the date. Finish a unit's tasks and the next one appears here."));
    root.appendChild(term(["studyhub status", "units done: " + unitsDone() + " / " + H.unitOrder().length + "   finish: " + P.finish + "   pace: 5 units/week"]));
    if (!nu) { root.appendChild(h("p", { class: "banner", text: "Every unit is ticked. Go to Phase 3 drills and the Job track." })); return root; }
    var w = nu[0], d = nu[1], row = H.rowOf(w, d), wk = H.plan[w - 1], day = wk.days[d - 1], ph = H.phaseOfModule(w), st = ustats(w, d);
    root.appendChild(h("section", { class: "card next" },
      h("div", { class: "cardtop" }, h("code", { class: "uid", text: H.uid(w, d) }), kindBadge(row[1]), badge("Phase " + ph.n + ": " + ph.name, "ph")),
      h("h2", { text: day.f }),
      h("p", { class: "small", text: "Planned for " + row[0] + (row[4] ? ". " + row[4] : "") + ". Module W" + w + ": " + wk.title + "." }),
      h("div", { class: "dayprog" }, pbar(st), h("span", { class: "small", text: st.done + " of " + st.total + " tasks" })),
      h("div", { class: "row" }, h("a", { class: "btn primary", href: H.unitHref(w, d) }, "Open " + H.uid(w, d)), h("a", { class: "btn", href: "#/calendar" }, "Calendar"))));
    if (row[1] === "split") root.appendChild(h("p", { class: "hint", text: "Split unit: Day A = blocks 1 and 2 (learn, practice). Day B = blocks 3 and 4 (build, notes)." }));
    root.appendChild(h("p", { class: "minimum" }, h("b", { text: "Daily minimum: " }), "one coding task, one pushed commit, one 5-line note."));
    root.appendChild(h("h2", { text: "Phases" }));
    root.appendChild(h("div", { class: "phases" }, P.phases.map(function (p) {
      var s = phaseStats(p);
      return h("a", { class: "phase-card", href: "#/plan" }, h("code", { text: "P" + p.n }), h("b", { text: p.name }), h("span", { class: "small", text: p.dates }), pbar(s), h("span", { class: "small", text: H.pct(s) + "%" }));
    })));
    return root;
  };

  /* ---------- 3-phase plan ---------- */
  V.plan = function () {
    var root = h("div", { class: "page" });
    root.appendChild(U.pageHead("3-phase plan", "19 Dec 2026 to " + P.finish + ". Every hub topic is kept and re-timed. Each phase ends with a pass or fail exit test."));
    P.phases.forEach(function (p) {
      var s = phaseStats(p);
      var sec = h("section", { class: "card phase" },
        h("div", { class: "cardtop" }, h("code", { class: "uid", text: "P" + p.n }), badge(p.dates, "ph"), badge(p.span)),
        h("h2", { text: "Phase " + p.n + ": " + p.name }),
        h("p", { text: p.goal }),
        h("p", { class: "small" }, "Modules: ", p.modules.map(function (m) { return h("a", { class: "mod", href: "#/week/" + m, text: "W" + m }); }), p.n === 3 ? [" + ", h("a", { href: "#/phase3", text: "Phase 3 drills" })] : null),
        h("div", { class: "dayprog" }, pbar(s), h("span", { class: "small", text: s.done + " of " + s.total + " (" + H.pct(s) + "%)" })),
        h("h3", { text: "Exit test" }),
        h("div", null, p.exit.map(function (x, i) { return U.check(exitKey(p.id, i), x); })));
      root.appendChild(sec);
    });
    root.appendChild(h("p", { class: "small", text: P.routine.valve }));
    return root;
  };

  /* ---------- Calendar ---------- */
  V.calendar = function () {
    var root = h("div", { class: "page" });
    root.appendChild(U.pageHead("Calendar", P.pace + " Dates are planned labels; tick tasks to move forward."));
    var cur = -1;
    P.phases.forEach(function (p) {
      root.appendChild(h("h2", { class: "phasehead", text: "Phase " + p.n + ": " + p.name + " (" + p.dates + ")" }));
      var rows = P.schedule.filter(function (r) { return (r[1] === "test" ? r[2] === p.n : p.modules.indexOf(r[2]) >= 0); });
      var nu = nextUnit();
      root.appendChild(U.table(["Planned", "Unit", "Kind", "Focus", "Done"], rows.map(function (r) {
        if (r[1] === "test") return h("tr", { class: "testrow" }, U.td(r[0]), U.td(h("code", { text: "P" + r[2] + ".EXIT" })), U.td(kindBadge("test")), U.td(h("a", { href: r[2] === 3 ? "#/phase3" : "#/plan", text: r[4] })), U.td(""));
        var w = r[2], d = r[3], st = ustats(w, d), isNext = nu && nu[0] === w && nu[1] === d;
        return h("tr", { class: isNext ? "isnext" : "" },
          U.td(r[0]), U.td(h("a", { href: H.unitHref(w, d) }, h("code", { text: H.uid(w, d) }))), U.td(kindBadge(r[1])),
          U.td([H.plan[w - 1].days[d - 1].f, r[4] ? h("span", { class: "small", text: " · " + r[4] }) : null]),
          U.td(h("span", { class: "pct" + (st.done === st.total && st.total ? " full" : ""), text: H.pct(st) + "%" })));
      })));
    });
    return root;
  };

  /* ---------- Unit ---------- */
  V.unit = function (p) {
    var w = +p[0], d = +p[1];
    if (!(w >= 1 && w <= H.plan.length && d >= 1 && d <= 7)) { var nu = nextUnit() || [1, 1]; w = nu[0]; d = nu[1]; }
    H.curUnit = [w, d];
    var wk = H.plan[w - 1], day = wk.days[d - 1], di = d - 1, row = H.rowOf(w, d), ph = H.phaseOfModule(w);
    var order = H.unitOrder(), i = order.findIndex(function (u) { return u[0] === w && u[1] === d; });
    var prev = i >= 0 ? order[i - 1] : (d > 1 ? [w, d - 1] : null), next = i >= 0 ? order[i + 1] : (d < 7 ? [w, d + 1] : null);
    var root = h("div", { class: "page" });
    root.appendChild(h("header", { class: "dayhead" },
      h("div", null,
        h("div", { class: "cardtop" }, h("code", { class: "uid big", text: H.uid(w, d) }), row ? kindBadge(row[1]) : null, badge("Phase " + ph.n, "ph")),
        h("h1", { text: day.f }),
        h("p", { class: "lead", text: (row ? "Planned: " + row[0] + ". " : "") + "Module W" + w + ": " + wk.title + "." })),
      h("div", { class: "daynav" },
        prev ? h("a", { class: "btn", "data-nav": "prev", href: H.unitHref(prev[0], prev[1]), title: "Key: k" }, "← " + H.uid(prev[0], prev[1])) : null,
        next ? h("a", { class: "btn", "data-nav": "next", href: H.unitHref(next[0], next[1]), title: "Key: j" }, H.uid(next[0], next[1]) + " →") : null,
        h("a", { class: "btn", href: "#/week/" + w }, "Module W" + w))));
    root.appendChild(h("div", { class: "dayprog" }, U.bar("day:" + w + ":" + di), h("span", { class: "small", "data-live": "day:" + w + ":" + di })));
    if (row && row[1] === "split") root.appendChild(h("p", { class: "hint", text: "Split over two weekdays: Day A = blocks 1-2, Day B = blocks 3-4." }));
    if (row && row[4]) root.appendChild(h("p", { class: "hint", text: row[4] }));
    var board = h("section", { class: "board" });
    H.slotsFor(di).forEach(function (s, bi) {
      var b = day.b[s.key];
      var art = h("article", { class: "slot" },
        h("div", { class: "when" }, h("code", { class: "bnum", text: "B" + (bi + 1) }), h("div", { class: "sname", text: P.blocks[bi].replace(/^Block \d: /, "") }),
          h("div", { class: "shours", text: "~" + s.hours + "h" }), row && row[1] === "split" ? h("div", { class: "flag soft", text: bi < 2 ? "Day A" : "Day B" }) : null));
      var tr = H.trimOf(w, di)[s.key];
      if (tr) art.classList.add("trimmed");
      var body = h("div", { class: "work" }, h("h3", null, b.t, tr ? [" ", badge("Aware only, optional", "test")] : null));
      if (tr) body.appendChild(h("p", { class: "hint", text: tr + " Not counted toward this unit." }));
      if (s.key === "of") body.appendChild(h("p", { class: "hint", text: "Browser only. If a site is blocked, use the next link." }));
      var ul = h("ul", { class: "tasks" });
      b.k.forEach(function (t, j) { ul.appendChild(h("li", null, U.check(["t", w, di, s.key, j].join("."), t))); });
      body.appendChild(ul); body.appendChild(U.chips(b.r));
      art.appendChild(body); board.appendChild(art);
    });
    var add = H.addonOf(w, di);
    if (add) {
      var ul2 = h("ul", { class: "tasks" });
      add.k.forEach(function (t, j) { ul2.appendChild(h("li", null, U.check(["x", w, di, j].join("."), t))); });
      board.appendChild(h("article", { class: "slot addon" },
        h("div", { class: "when" }, h("code", { class: "bnum", text: "B+" }), h("div", { class: "sname", text: "market add-on" }), h("div", { class: "shours", text: "uses the freed block" })),
        h("div", { class: "work" }, h("h3", null, add.t, " ", badge("new in v2.1", "split")), ul2, U.chips(add.r))));
    }
    root.appendChild(board);
    var key = "day." + w + "." + di;
    var ta = h("textarea", { id: "dayNote", rows: 5, spellcheck: "false", placeholder: "# " + H.uid(w, d) + "\n- did:\n- broke:\n- fixed:\n- redo tomorrow:" });
    ta.value = H.state.notes[key] || "";
    ta.addEventListener("input", function () { H.store.setNote(key, ta.value); });
    root.appendChild(h("section", { class: "notebox" }, h("h2", { text: "Unit note" }),
      h("label", { for: "dayNote", class: "small", text: "Saved in this browser as you type. Copy it to study-lab/notes/" + H.uid(w, d) + ".md and commit." }), ta));
    root.appendChild(term(["git add notes/" + H.uid(w, d) + ".md && git commit -m \"docs(notes): " + H.uid(w, d) + " " + day.f.toLowerCase().replace(/[^a-z0-9 ]/g, "").slice(0, 40) + "\" && git push"]));
    if (!H.storeOk) root.appendChild(h("p", { class: "banner", text: "This browser is not saving progress. Use Progress, then Export, before you close the tab." }));
    return root;
  };

  /* ---------- Modules (hub weeks) ---------- */
  V.modules = function () {
    var root = h("div", { class: "page" });
    root.appendChild(U.pageHead("Modules", "The 8 content modules from the original hub (W1-W8). The calendar decides when you do them."));
    root.appendChild(h("div", { class: "weeklist" }, H.plan.map(function (wk) {
      var ph = H.phaseOfModule(wk.n);
      return h("a", { class: "wk", href: "#/week/" + wk.n }, h("b", null, h("code", { text: "W" + wk.n }), " " + wk.title), h("span", { class: "small", text: "Phase " + ph.n + " · " + wk.theme }), U.bar("week:" + wk.n), h("small", { "data-live": "week:" + wk.n }));
    })));
    return root;
  };
  V.week = function (p) {
    var n = +p[0]; if (!(n >= 1 && n <= H.plan.length)) n = 1;
    var wk = H.plan[n - 1], root = h("div", { class: "page" }), ph = H.phaseOfModule(n);
    root.appendChild(U.pageHead("W" + n + ": " + wk.title, "Phase " + ph.n + ": " + ph.name + ".",
      h("div", { class: "daynav" },
        n > 1 ? h("a", { class: "btn", href: "#/week/" + (n - 1) }, "← W" + (n - 1)) : null,
        n < H.plan.length ? h("a", { class: "btn", href: "#/week/" + (n + 1) }, "W" + (n + 1) + " →") : null,
        h("a", { class: "btn", href: "#/modules" }, "All modules"))));
    root.appendChild(h("p", { class: "lead", text: wk.theme }));
    root.appendChild(h("div", { class: "dayprog" }, U.bar("week:" + n), h("span", { class: "small", "data-live": "week:" + n })));
    root.appendChild(h("div", { class: "two" },
      h("section", null, h("h2", { text: "Outcomes" }), h("ul", { class: "plain" }, wk.outcomes.map(function (o) { return h("li", { text: o }); }))),
      h("section", null, h("h2", { text: "Deliverable" }), h("p", { text: wk.deliverable }),
        h("h2", { text: "Proof it is done" }), h("div", null, wk.proof.map(function (x, i) { return U.check("w." + n + ".proof." + i, x); })))));
    root.appendChild(h("h2", { text: "Units" }));
    root.appendChild(h("div", { class: "daylist" }, wk.days.map(function (d, i) {
      var st = H.dayStats(n, i), row = H.rowOf(n, i + 1);
      return h("a", { class: "dayitem", href: H.unitHref(n, i + 1) },
        h("b", null, h("code", { text: H.uid(n, i + 1) })), h("span", { text: d.f }),
        h("small", { text: (row ? row[0] + " · " : "") }), h("small", { "data-live": "day:" + n + ":" + i, text: st.done + " of " + st.total + " tasks" }));
    })));
    return root;
  };

  /* ---------- Phase 3 drills ---------- */
  V.phase3 = function () {
    var root = h("div", { class: "page" });
    root.appendChild(U.pageHead("Phase 3 drills", "24 Feb to 28 Mar. Morning: 2 timed DSA problems. Office: 1 problem or SQL question. Night: design or machine coding. After dinner: interview Q&A and project stories."));
    P.drills.forEach(function (x, wi) {
      root.appendChild(h("section", { class: "card" },
        h("div", { class: "cardtop" }, h("code", { class: "uid", text: x.wk }), badge(x.dates, "ph"),
          x.units.map(function (u) { return h("a", { class: "mod", href: H.unitHref(u[0], u[1]) }, h("code", { text: H.uid(u[0], u[1]) })); })),
        h("div", null, x.tasks.map(function (t, i) { return U.check(drillKey(wi, i), t); }))));
    });
    root.appendChild(h("h2", { text: "Optional tracks" }));
    (P.optional || []).forEach(function (o, i) { root.appendChild(h("section", { class: "card" }, h("div", { class: "cardtop" }, badge("optional"), h("b", { text: o[0] })), h("p", { class: "small", text: o[1] }), U.check("opt." + i, "Done"), U.chips(o[2]))); });
    root.appendChild(h("p", { class: "small", text: "Machine coding and low-level design are additions to the hub: product companies and GCCs test them at 4-6 years. See also DSA and System design." }));
    return root;
  };

  /* ---------- Routine and rules ---------- */
  V.rules = function () {
    var R = P.routine, root = h("div", { class: "page" });
    root.appendChild(U.pageHead("Routine and rules", P.pace));
    root.appendChild(h("h2", { text: "Weekdays" }));
    root.appendChild(U.table(["Slot", "What"], R.weekday.map(function (r) { return h("tr", null, U.td(h("code", { text: r[0] })), U.td(r[1])); })));
    root.appendChild(h("p", { class: "hint", text: R.friday }));
    root.appendChild(h("h2", { text: "Weekends" }));
    root.appendChild(U.table(["Slot", "What"], R.weekend.map(function (r) { return h("tr", null, U.td(h("code", { text: r[0] })), U.td(r[1])); })));
    root.appendChild(h("p", { class: "minimum", text: R.minimum }));
    root.appendChild(h("p", { class: "small", text: R.valve }));
    root.appendChild(h("h2", { text: "Rules" }));
    root.appendChild(h("ol", { class: "steps" }, P.rules.map(function (r) { return h("li", null, h("b", { text: r[0] + ". " }), r[1]); })));
    return root;
  };

  /* ---------- Job track ---------- */
  V.jobs = function () {
    var root = h("div", { class: "page" });
    root.appendChild(U.pageHead("Job track", P.position));
    root.appendChild(U.table(["When", "Action", "Done"], P.jobs.map(function (j, i) { return h("tr", null, U.td(h("code", { text: j[0] })), U.td(j[1]), U.td(U.check("job." + i, ""))); })));
    root.appendChild(h("p", { class: "small", text: "Targets from your context file (Dec 2026): product companies about ₹18-30 LPA, GCCs about ₹20-35 LPA for 3-6 years. Not guaranteed; application volume and interview practice decide it." }));
    return root;
  };

  /* ---------- Progress ---------- */
  V.progress = function () {
    var root = h("div", { class: "page" }), all = H.allStats();
    root.appendChild(U.pageHead("Progress", "Saved in this browser (localStorage key studyhub.v1). Export a backup every Sunday."));
    root.appendChild(h("div", { class: "stats" },
      U.stat("Units done", unitsDone() + " / " + H.unitOrder().length),
      U.stat("Unit tasks", all.done + " / " + all.total),
      U.stat("Overall", H.pct(all) + "%"),
      U.stat("DSA problems", U.dsaDone() + " / " + U.dsaTotal()),
      U.stat("Programs", U.progDone() + " / " + H.programs.length),
      U.stat("Designs", U.designDone() + " / " + H.design.designs.length)));
    root.appendChild(h("h2", { text: "By phase" }));
    root.appendChild(h("div", { class: "phases" }, P.phases.map(function (p) { var s = phaseStats(p); return h("a", { class: "phase-card", href: "#/plan" }, h("code", { text: "P" + p.n }), h("b", { text: p.name }), pbar(s), h("span", { class: "small", text: s.done + " / " + s.total })); })));
    root.appendChild(h("h2", { text: "By module" }));
    root.appendChild(h("div", { class: "weeklist" }, H.plan.map(function (wk) { return h("a", { class: "wk", href: "#/week/" + wk.n }, h("b", null, h("code", { text: "W" + wk.n }), " " + wk.title), U.bar("week:" + wk.n), h("small", { "data-live": "week:" + wk.n })); })));
    root.appendChild(h("h2", { text: "Backup" }));
    var msg = h("p", { class: "small", role: "status" });
    var imp = h("input", { type: "file", accept: "application/json", id: "importFile", class: "hidden" });
    imp.addEventListener("change", function () {
      var f = imp.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try { var s = JSON.parse(r.result); if (!s || typeof s !== "object" || !s.done) throw new Error("bad"); delete s.start; H.state = Object.assign(H.state, s); H.store.save(); H.render(); }
        catch (e) { msg.textContent = "That file is not a Study Hub backup."; }
      };
      r.readAsText(f);
    });
    var exp = h("button", { class: "btn", type: "button", text: "Export backup (JSON)" });
    exp.addEventListener("click", function () {
      var blob = new Blob([JSON.stringify(H.state, null, 2)], { type: "application/json" });
      var a = h("a", { href: URL.createObjectURL(blob), download: "study-hub-backup.json" });
      document.body.appendChild(a); a.click(); a.remove(); msg.textContent = "Backup saved to your downloads folder.";
    });
    var reset = h("button", { class: "btn danger", type: "button", text: "Reset all progress" });
    reset.addEventListener("click", function () {
      if (window.confirm("Delete all ticks and notes in this browser? Export a backup first if unsure.")) { H.state.done = {}; H.state.notes = {}; H.store.save(); H.render(); }
    });
    root.appendChild(h("div", { class: "settings" }, h("div", { class: "row" }, exp, h("label", { class: "btn", for: "importFile" }, "Import backup"), imp, reset), msg,
      h("p", { class: "small", text: H.storeOk ? "Storage works in this browser." : "Storage is blocked in this browser; use Export." })));
    return root;
  };

  /* ---------- Developer details ---------- */
  V.dev = function (p) {
    var t = p[0] || "build", T = [["build", "Build info"], ["arch", "Architecture"], ["data", "Data schema"], ["state", "State"], ["keys", "Shortcuts"]];
    var root = h("div", { class: "page" });
    root.appendChild(U.pageHead("Developer details", "Plain HTML, CSS and ES5 JavaScript. No build step, no server, no network calls except the links you click. Works from file://."));
    root.appendChild(U.tabs(T, t, "dev"));
    if (t === "build") {
      var nProb = U.dsaTotal(), nSk = 0; H.skillAreas.forEach(function (a) { nSk += a.rows.length; });
      var tasks = H.allStats().total;
      root.appendChild(U.table(["Key", "Value"], [
        ["version", P.version], ["built", P.built], ["plan", "3 phases, " + H.unitOrder().length + " units, finish " + P.finish],
        ["modules", H.plan.length + " (W1-W8), " + tasks + " unit tasks"], ["resources", Object.keys(H.byId).length + " links"],
        ["dsa", H.dsa.patterns.length + " patterns, " + nProb + " problems"], ["design", H.design.designs.length + " designs, " + H.design.blocks.length + " blocks"],
        ["skills", nSk + " in " + H.skillAreas.length + " areas"], ["programs", String(H.programs.length)], ["glossary", H.glossary.length + " terms"],
        ["storage", "localStorage['studyhub.v1'] (" + (H.storeOk ? "ok" : "blocked") + ")"], ["clock", "not used: no start date, no current-date logic"], ["v2.1", "job-listing gaps added: " + Object.keys(P.addons).length + " add-on blocks, " + Object.keys(P.trim).length + " units trimmed to Aware"]
      ].map(function (r) { return h("tr", null, U.td(h("code", { text: r[0] })), U.td(r[1])); })));
      root.appendChild(h("h2", { text: "Checks" }));
      root.appendChild(U.code("node tools/check-integrity.js   # ids, blocks, schedule, skills, glossary\nnode tools/check-links.js       # opens every link (run on your own computer)"));
    } else if (t === "arch") {
      root.appendChild(U.code([
        "study-hub/",
        "├── index.html            shell: header, rail, <main>; loads scripts in order",
        "├── css/style.css         theme tokens (dark default, light via Theme button)",
        "├── data/",
        "│   ├── config.js         HUB.config slots + HUB.W() builder for modules",
        "│   ├── schedule.js       HUB.v2: phases, calendar rows, Phase 3 drills, routine, rules, jobs",
        "│   ├── w1.js … w8.js     module content: 7 units × 4 blocks {t, k[tasks], r[resource ids]}",
        "│   ├── resources*.js     HUB.res rows → HUB.byId",
        "│   ├── dsa.js design.js tools.js programs.js glossary.js standards.js skills.js",
        "├── js/",
        "│   ├── core.js           h() DOM helper, store, stats, router, search, shortcuts",
        "│   ├── views.js          DSA, design, git, programs, hub, practice, glossary + H.ui helpers",
        "│   ├── views2.js         skill map",
        "│   └── plan.js           next, plan, calendar, unit, modules, phase3, rules, jobs, progress, dev",
        "└── tools/                node checks"].join("\n")));
      root.appendChild(h("h2", { text: "Routing" }));
      root.appendChild(U.table(["Hash", "View"], [["#/next", "first unfinished unit (default)"], ["#/unit/<w>/<d>", "one unit, d = 1-7"], ["#/week/<w>", "module page"], ["#/calendar", "all schedule rows"], ["#/dev/<tab>", "this page"]].map(function (r) { return h("tr", null, U.td(h("code", { text: r[0] })), U.td(r[1])); })));
    } else if (t === "data") {
      root.appendChild(h("h2", { text: "Schedule row" }));
      root.appendChild(U.code('// data/schedule.js → HUB.v2.schedule\n["Sat 19 Dec", "unit", 1, 2, "note"]\n//  label       kind    w  d  note\n// kind: "unit" | "split" | "test" | "done"'));
      root.appendChild(h("h2", { text: "Module unit (block)" }));
      root.appendChild(U.code('// data/wN.js → HUB.W(n, meta, days)\n// days[i] = [focus, block1, block2, block3, block4]\nB("Title", ["task 1", "task 2"], ["resourceId", ...])'));
      root.appendChild(h("h2", { text: "Resource row" }));
      root.appendChild(U.code('// data/resources.js → HUB.res\n["id", "Name", "https://…", "category", "note", web?]'));
    } else if (t === "state") {
      root.appendChild(h("p", { class: "lead", text: "Task ids: t.<w>.<dayIndex 0-6>.<slot>.<i> · add-ons x.<w>.<dayIndex>.<i> · DSA p:<pattern>:<i> · programs g:<n> · designs sd:<n> · skills sk:<id> · Phase 3 p3.<week>.<i> · exit tests exit.<phase>.<i> · jobs job.<i>." }));
      var json = JSON.stringify({ doneCount: Object.keys(H.state.done).length, notes: Object.keys(H.state.notes).length, theme: H.state.theme || "system" }, null, 2);
      root.appendChild(U.code(json));
    } else {
      root.appendChild(U.table(["Key", "Action"], [["/", "search"], ["n", "Next up"], ["p", "3-phase plan"], ["c", "Calendar"], ["g", "Progress"], ["d", "DSA"], ["s", "System design"], ["t", "Routine and rules"], ["j / k", "next / previous unit (on a unit page)"], ["?", "this list"], ["Esc", "close search"]].map(function (r) { return h("tr", null, U.td(h("kbd", { text: r[0] })), U.td(r[1])); })));
    }
    return root;
  };
})();
