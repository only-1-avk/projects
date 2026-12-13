/* Views. Every view returns a DOM node. */
(function () {
  var H = window.HUB, h = H.h, V = H.views;

  /* ---------- small components ---------- */
  function check(id, label, extra) {
    var box = h("input", { type: "checkbox", id: "c_" + id, checked: H.store.isDone(id) });
    box.addEventListener("change", function () { H.store.toggle(id); lab.classList.toggle("done", box.checked); if (extra) extra(box.checked); });
    var lab = h("label", { class: "chk" + (box.checked ? " done" : ""), for: "c_" + id }, box, h("span", { text: label }));
    return lab;
  }
  function bar(live) { return h("div", { class: "bar" }, h("span", { class: "fill", "data-live": live })); }
  function tabs(items, active, base) {
    return h("nav", { class: "tabs", "aria-label": "Sections" }, items.map(function (t) {
      return h("a", { href: "#/" + base + "/" + t[0], class: t[0] === active ? "on" : "", "aria-current": t[0] === active ? "page" : null }, t[1]);
    }));
  }
  function copyBtn(text) {
    var b = h("button", { class: "mini", type: "button", text: "Copy" });
    b.addEventListener("click", function () {
      function ok() { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1200); }
      try { navigator.clipboard.writeText(text).then(ok, function () { b.textContent = "Select and copy"; }); } catch (e) { b.textContent = "Select and copy"; }
    });
    return b;
  }
  function code(text) { return h("div", { class: "code" }, copyBtn(text), h("pre", null, h("code", { text: text }))); }
  function pageHead(title, sub, extra) { return h("header", { class: "phead" }, h("h1", { text: title }), sub ? h("p", { class: "lead", text: sub }) : null, extra); }
  function chips(ids) { return h("div", { class: "chips" }, (ids || []).map(H.chip)); }
  function table(head, rows, cls) {
    return h("div", { class: "tw" }, h("table", { class: cls || "" },
      h("thead", null, h("tr", null, head.map(function (x) { return h("th", { text: x }); }))),
      h("tbody", null, rows)));
  }
  function td(x, cls) { return h("td", { class: cls || "" }, x); }
  function mono(x) { return h("code", { class: "m", text: x }); }
  /* ---------- Today ---------- */
  V.today = function (p) {
    var total = H.config.weeks * 7, w, di, lastDay = H.state.lastDay;
    if (p.length >= 2 && validPlanIndex(p[0], 1, H.config.weeks) && validPlanIndex(p[1], 0, 6)) { w = +p[0]; di = +p[1]; }
    else if (lastDay && validPlanIndex(lastDay.week, 1, H.config.weeks) && validPlanIndex(lastDay.day, 0, 6)) { w = +lastDay.week; di = +lastDay.day; }
    else { w = 1; di = 0; }
    if (!lastDay || lastDay.week !== w || lastDay.day !== di) {
      H.state.lastDay = { week: w, day: di };
      H.store.save();
    }
    var g = (w - 1) * 7 + di, plan = H.plan[w - 1], day = plan.days[di], date = H.dateOf(w, di);
    var slots = H.slotsFor(di);
    var root = h("div", { class: "page today" });
    root.appendChild(h("header", { class: "dayhead" },
      h("div", null,
        h("h1", { text: H.fmt(date, true) }),
        h("p", { class: "lead", text: "Week " + w + ", day " + (g + 1) + " of " + total + ". " + day.f + "." }),
        h("p", { class: "phase", text: phaseOf(w) + ": " + plan.title })),
      h("div", { class: "daynav" },
        g > 0 ? h("a", { class: "btn", href: "#/today/" + Math.floor((g - 1) / 7 + 1) + "/" + ((g - 1) % 7) }, "Previous day") : null,
        g < total - 1 ? h("a", { class: "btn", href: "#/today/" + Math.floor((g + 1) / 7 + 1) + "/" + ((g + 1) % 7) }, "Next day") : null,
        h("a", { class: "btn", href: "#/week/" + w }, "This week"))));
    root.appendChild(h("div", { class: "dayprog" }, bar("day:" + w + ":" + di), h("span", { class: "small", "data-live": "day:" + w + ":" + di })));
    root.appendChild(h("p", { class: "minimum" }, h("b", { text: "Daily minimum: " }), "one coding task, one Git commit, one 5-line note. Do these even on a bad day."));

    var board = h("section", { class: "board", "aria-label": "Time slots for the day" });
    slots.forEach(function (s) {
      var b = day.b[s.key];
      var row = h("article", { class: "slot" });
      row.appendChild(h("div", { class: "when" },
        h("div", { class: "clock", text: s.time }),
        h("div", { class: "sname", text: s.name }),
        h("div", { class: "shours", text: s.hours + (s.hours === 1 ? " hour" : " hours") })));
      var body = h("div", { class: "work" });
      body.appendChild(h("h3", { text: b.t }));
      if (s.key === "of") body.appendChild(h("p", { class: "hint", text: "Browser only, nothing to install. If a site is blocked, use the next link in the list." }));
      var ul = h("ul", { class: "tasks" });
      b.k.forEach(function (t, i) { ul.appendChild(h("li", null, check(["t", w, di, s.key, i].join("."), t))); });
      body.appendChild(ul);
      body.appendChild(chips(b.r));
      row.appendChild(body);
      board.appendChild(row);
    });
    root.appendChild(board);

    var key = "day." + w + "." + di;
    var ta = h("textarea", { id: "dayNote", rows: 4, placeholder: "Five lines: what I did, what broke, what I fixed, what I will redo tomorrow." });
    ta.value = H.state.notes[key] || "";
    ta.addEventListener("input", function () { H.store.setNote(key, ta.value); });
    root.appendChild(h("section", { class: "notebox" }, h("h2", { text: "Day note" }), h("label", { for: "dayNote", class: "small", text: "Saved in this browser as you type." }), ta));
    if (!H.storeOk) root.appendChild(h("p", { class: "banner", text: "This browser is not saving progress (private window or blocked storage). Use Progress, then Export, before you close the tab." }));
    return root;
  };
  function validPlanIndex(value, min, max) {
    var n = Number(value);
    return isFinite(n) && Math.floor(n) === n && n >= min && n <= max;
  }
  function phaseOf(w) {
    var name = "";
    H.config.phases.forEach(function (p) { if (w >= p.from && w <= p.to) name = p.name; });
    return name;
  }

  /* ---------- Plan ---------- */
  V.plan = function () {
    var root = h("div", { class: "page" });
    root.appendChild(pageHead("8-week plan", H.fmt(H.dateOf(1, 0), true) + " to " + H.fmt(H.dateOf(H.config.weeks, 6), true) + ". Week 1 and 2 are base and tools only. DSA and system design start in Week 3."));
    var last = "";
    H.plan.forEach(function (wk) {
      var ph = phaseOf(wk.n);
      if (ph !== last) { root.appendChild(h("h2", { class: "phasehead", text: ph })); last = ph; }
      var cells = h("div", { class: "cells" }, wk.days.map(function (d, i) {
        var g = (wk.n - 1) * 7 + i;
        return h("a", { class: "cell", href: "#/today/" + wk.n + "/" + i, "data-live": "dayc:" + wk.n + ":" + i, title: H.dayNames[i] + " " + H.fmt(H.dateOf(wk.n, i)) + ": " + d.f },
          h("span", { class: "dn", text: H.dayNames[i] }), h("span", { class: "dd", text: String(H.dateOf(wk.n, i).getDate()) }));
      }));
      root.appendChild(h("section", { class: "weekrow" },
        h("div", { class: "wl" },
          h("a", { class: "wtitle", href: "#/week/" + wk.n }, "Week " + wk.n + ": " + wk.title),
          h("p", { class: "small", text: H.fmt(H.dateOf(wk.n, 0)) + " to " + H.fmt(H.dateOf(wk.n, 6)) }),
          h("p", { text: wk.theme }),
          h("div", { class: "dayprog" }, bar("week:" + wk.n), h("span", { class: "small", "data-live": "week:" + wk.n }))),
        cells));
    });
    return root;
  };
  /* day cells use a 'dayc' live key */
  var oldRefresh = H.refreshProgress;
  H.refreshProgress = function () {
    oldRefresh();
    document.querySelectorAll("[data-live^='dayc:']").forEach(function (el) {
      var q = el.getAttribute("data-live").split(":"), s = H.dayStats(+q[1], +q[2]), pp = H.pct(s);
      el.style.setProperty("--p", pp + "%");
      el.classList.toggle("full", pp === 100);
    });
  };

  V.week = function (p) {
    var n = +p[0]; if (!(n >= 1 && n <= H.config.weeks)) n = 1;
    var wk = H.plan[n - 1], root = h("div", { class: "page" });
    root.appendChild(pageHead("Week " + n + ": " + wk.title, H.fmt(H.dateOf(n, 0), true) + " to " + H.fmt(H.dateOf(n, 6), true) + ". " + phaseOf(n) + ".",
      h("div", { class: "daynav" },
        n > 1 ? h("a", { class: "btn", href: "#/week/" + (n - 1) }, "Previous week") : null,
        n < H.config.weeks ? h("a", { class: "btn", href: "#/week/" + (n + 1) }, "Next week") : null,
        h("a", { class: "btn", href: "#/plan" }, "All weeks"))));
    root.appendChild(h("p", { class: "lead", text: wk.theme }));
    root.appendChild(h("div", { class: "dayprog" }, bar("week:" + n), h("span", { class: "small", "data-live": "week:" + n })));
    root.appendChild(h("div", { class: "two" },
      h("section", null, h("h2", { text: "By the end of this week you can" }), h("ul", { class: "plain" }, wk.outcomes.map(function (o) { return h("li", { text: o }); }))),
      h("section", null, h("h2", { text: "Deliverable" }), h("p", { text: wk.deliverable }),
        h("h2", { text: "Proof it is done" }), h("div", null, wk.proof.map(function (x, i) { return check("w." + n + ".proof." + i, x); })))));
    root.appendChild(h("h2", { text: "Days" }));
    root.appendChild(h("div", { class: "daylist" }, wk.days.map(function (d, i) {
      var st = H.dayStats(n, i);
      return h("a", { class: "dayitem", href: "#/today/" + n + "/" + i },
        h("b", { text: H.dayNames[i] + " " + H.fmt(H.dateOf(n, i)) }),
        h("span", { text: d.f }),
        h("small", { "data-live": "day:" + n + ":" + i, text: st.done + " of " + st.total + " tasks" }));
    })));
    return root;
  };

  /* ---------- Progress ---------- */
  V.progress = function () {
    var root = h("div", { class: "page" }), all = H.allStats();
    root.appendChild(pageHead("Progress", "Everything is saved in this browser. Export a backup every Sunday."));
    root.appendChild(h("div", { class: "stats" },
      stat("Tasks done", all.done + " of " + all.total),
      stat("Overall", H.pct(all) + "%"),
      stat("Active days", activeDays() + ""),
      stat("Current streak", streak() + " days"),
      stat("DSA problems", dsaDone() + " of " + dsaTotal()),
      stat("Programs", progDone() + " of " + H.programs.length),
      stat("Designs practised", designDone() + " of " + H.design.designs.length)));
    root.appendChild(h("h2", { text: "By week" }));
    root.appendChild(h("div", { class: "weeklist" }, H.plan.map(function (wk) {
      return h("a", { class: "wk", href: "#/week/" + wk.n }, h("b", { text: "Week " + wk.n }), h("span", { text: wk.title }), bar("week:" + wk.n), h("small", { "data-live": "week:" + wk.n }));
    })));
    root.appendChild(h("h2", { text: "Settings and backup" }));
    var date = h("input", { type: "date", id: "startDate", value: H.state.start });
    date.addEventListener("change", function () {
      var d = H.parseDate(date.value);
      if (isNaN(d)) return;
      H.state.start = date.value; H.store.save(); H.render();
    });
    var imp = h("input", { type: "file", accept: "application/json", id: "importFile", class: "hidden" });
    imp.addEventListener("change", function () {
      var f = imp.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        try { var s = JSON.parse(r.result); if (!s || typeof s !== "object" || !s.done) throw new Error("bad"); H.state = Object.assign(H.state, s); H.store.save(); H.render(); }
        catch (e) { msg.textContent = "That file is not a Study Hub backup."; }
      };
      r.readAsText(f);
    });
    var msg = h("p", { class: "small", role: "status" });
    var exp = h("button", { class: "btn", type: "button", text: "Export backup" });
    exp.addEventListener("click", function () {
      var blob = new Blob([JSON.stringify(H.state, null, 2)], { type: "application/json" });
      var a = h("a", { href: URL.createObjectURL(blob), download: "study-hub-backup-" + new Date().toISOString().slice(0, 10) + ".json" });
      document.body.appendChild(a); a.click(); a.remove(); msg.textContent = "Backup saved to your downloads folder.";
    });
    var reset = h("button", { class: "btn danger", type: "button", text: "Reset all progress" });
    reset.addEventListener("click", function () {
      if (window.confirm("Delete all ticks and notes in this browser? Export a backup first if unsure.")) { H.state.done = {}; H.state.notes = {}; H.store.save(); H.render(); }
    });
    root.appendChild(h("div", { class: "settings" },
      h("label", { class: "field", for: "startDate" }, "Week 1 starts on (choose a Monday)", date),
      h("div", { class: "row" }, exp, h("label", { class: "btn", for: "importFile" }, "Import backup"), imp, reset), msg,
      h("p", { class: "small", text: H.storeOk ? "Storage works in this browser." : "Storage is blocked in this browser. Progress will be lost when you close the tab; use Export." })));
    return root;
  };
  function stat(k, v) { return h("div", { class: "stat" }, h("b", { text: v }), h("span", { text: k })); }
  function activeDays() { var n = 0; for (var g = 0; g < H.config.weeks * 7; g++) if (H.dayStats(Math.floor(g / 7) + 1, g % 7).done > 0) n++; return n; }
  function streak() {
    var idx = Math.min(H.dayIndexOfToday(), H.config.weeks * 7 - 1), n = 0;
    if (idx < 0) return 0;
    for (var g = idx; g >= 0; g--) {
      var s = H.dayStats(Math.floor(g / 7) + 1, g % 7);
      if (s.done > 0) n++; else if (g === idx) continue; else break;
    }
    return n;
  }
  function dsaTotal() { var n = 0; H.dsa.patterns.forEach(function (p) { n += p.problems.length; }); return n; }
  function dsaDone() { var n = 0; H.dsa.patterns.forEach(function (p) { p.problems.forEach(function (_, i) { if (H.state.done["p:" + p.id + ":" + i]) n++; }); }); return n; }
  function progDone() { var n = 0; H.programs.forEach(function (p) { if (H.state.done["g:" + p[0]]) n++; }); return n; }
  function designDone() { var n = 0; H.design.designs.forEach(function (d) { if (H.state.done["sd:" + d.n]) n++; }); return n; }

  /* ---------- DSA ---------- */
  V.dsa = function (p) {
    var patIds = H.dsa.patterns.map(function (x) { return x.id; });
    var t = p[0] || "patterns", open = null;
    if (patIds.indexOf(t) >= 0) { open = t; t = "patterns"; }
    var T = [["patterns", "Patterns and problems"], ["signals", "Which pattern?"], ["method", "Method and costs"], ["habits", "Mistakes and memory"]];
    var root = h("div", { class: "page" });
    root.appendChild(pageHead("Data structures and algorithms", "Learn by pattern. Practise on LeetCode; the NeetCode roadmap gives the order. Tick a problem when you could redo it from a blank file.",
      h("div", { class: "dayprog" }, h("span", { class: "small", text: dsaDone() + " of " + dsaTotal() + " problems ticked" }))));
    root.appendChild(tabs(T, t, "dsa"));
    if (t === "patterns") {
      root.appendChild(h("div", { class: "chips" }, [H.chip("neetmap"), H.chip("neet150"), H.chip("leetcode"), H.chip("visualgo"), H.chip("bigo")]));
      H.dsa.patterns.forEach(function (pt) {
        var done = 0; pt.problems.forEach(function (_, i) { if (H.state.done["p:" + pt.id + ":" + i]) done++; });
        var sum = h("summary", null, h("b", { text: pt.name }), h("span", { class: "meta", text: "Week " + pt.week }), h("span", { class: "meta count", id: "cnt_" + pt.id, text: done + " of " + pt.problems.length }));
        var d = h("details", { id: pt.id, open: open === pt.id }, sum);
        d.appendChild(h("p", { text: pt.idea }));
        d.appendChild(h("p", { class: "small" }, h("b", { text: "Cost: " }), pt.cost));
        d.appendChild(h("h4", { text: "Template (Python)" }));
        d.appendChild(code(pt.code));
        d.appendChild(h("h4", { text: "Remember" }));
        d.appendChild(h("ul", { class: "plain" }, pt.notes.map(function (n) { return h("li", { text: n }); })));
        d.appendChild(h("h4", { text: "Problems" }));
        var ul = h("ul", { class: "probs" });
        pt.problems.forEach(function (pr, i) {
          ul.appendChild(h("li", null,
            check("p:" + pt.id + ":" + i, pr[0], function () {
              var c = 0; pt.problems.forEach(function (_, j) { if (H.state.done["p:" + pt.id + ":" + j]) c++; });
              document.getElementById("cnt_" + pt.id).textContent = c + " of " + pt.problems.length;
            }),
            h("span", { class: "tag d" + pr[1], text: pr[1] === "E" ? "Easy" : pr[1] === "M" ? "Medium" : "Hard" }),
            h("a", { class: "ext", href: H.lcUrl(pr[0]), target: "_blank", rel: "noopener noreferrer" }, "Open on LeetCode")));
        });
        d.appendChild(ul);
        root.appendChild(d);
      });
      if (open) { var el = root.querySelector("#" + open); if (el) setTimeout(function () { el.scrollIntoView(); }, 0); }
    } else if (t === "signals") {
      root.appendChild(h("p", { class: "lead", text: "Read the problem, find the clue in the left column, and start with that pattern." }));
      root.appendChild(table(["The clue in the problem", "Try this", "Open"], H.dsa.signals.map(function (s) {
        return h("tr", null, td(s[0]), td(s[1]), td(h("a", { href: "#/dsa/" + s[2] }, "See pattern")));
      })));
    } else if (t === "method") {
      root.appendChild(h("h2", { text: "The 5-step method" }));
      root.appendChild(h("ol", { class: "steps" }, H.dsa.method.map(function (m) { return h("li", null, h("b", { text: m[0] + ". " }), m[1]); })));
      root.appendChild(h("h2", { text: "Big-O ladder" }));
      root.appendChild(table(["Cost", "Name", "Typical example"], H.dsa.bigO.map(function (r) { return h("tr", null, td(mono(r[0])), td(r[1]), td(r[2])); })));
      root.appendChild(h("h2", { text: "What input size allows" }));
      root.appendChild(table(["Input size", "Aim for"], H.dsa.limits.map(function (r) { return h("tr", null, td(r[0]), td(r[1])); })));
      root.appendChild(h("h2", { text: "What Python operations cost" }));
      root.appendChild(table(["Type", "Costs"], H.dsa.pyCosts.map(function (r) { return h("tr", null, td(mono(r[0])), td(r[1])); })));
      root.appendChild(h("h2", { text: "Python tools for DSA" }));
      root.appendChild(table(["Tool", "Use"], H.dsa.toolbox.map(function (r) { return h("tr", null, td(mono(r[0])), td(r[1])); })));
      root.appendChild(chips(["bigo", "pytime", "visualgo", "usfcviz", "cpalgo", "algoviz"]));
    } else {
      root.appendChild(h("h2", { text: "Common mistakes" }));
      root.appendChild(h("ul", { class: "plain" }, H.dsa.mistakes.map(function (m) { return h("li", { text: m }); })));
      root.appendChild(h("h2", { text: "How to remember what you solve" }));
      root.appendChild(h("ul", { class: "plain" }, H.dsa.memory.map(function (m) { return h("li", { text: m }); })));
      root.appendChild(chips(["neetmap", "techhb", "anki"]));
    }
    return root;
  };

  /* ---------- System design ---------- */
  V.design = function (p) {
    var t = p[0] || "method", T = [["method", "Method"], ["blocks", "Building blocks"], ["designs", "12 designs"], ["numbers", "Numbers"], ["lists", "Checklists"]];
    var root = h("div", { class: "page" });
    root.appendChild(pageHead("System design", "Use the same order every time. Say it aloud and draw it. Reading is not practice."));
    root.appendChild(tabs(T, t, "design"));
    var D = H.design;
    if (t === "method") {
      root.appendChild(table(["Step", "Time", "What to do"], D.method.map(function (m) { return h("tr", null, td(h("b", { text: m[0] })), td(m[1]), td(m[2])); })));
      root.appendChild(h("h2", { text: "Interview habits" }));
      root.appendChild(h("ul", { class: "plain" }, D.interviewTips.map(function (x) { return h("li", { text: x }); })));
      root.appendChild(h("h2", { text: "Study from" }));
      root.appendChild(chips(["sdprimer", "bytebyte", "hellosd", "ddia", "highscale", "awesomescale", "excalidraw", "drawio", "mermaid"]));
    } else if (t === "blocks") {
      var q = h("input", { type: "search", placeholder: "Filter blocks, e.g. cache or queue", "aria-label": "Filter building blocks" });
      var tb = h("tbody");
      function draw() {
        tb.textContent = "";
        var s = q.value.trim().toLowerCase();
        D.blocks.filter(function (b) { return !s || b.join(" ").toLowerCase().indexOf(s) >= 0; }).forEach(function (b) {
          tb.appendChild(h("tr", null, td(h("b", { text: b[0] })), td(b[1]), td(b[2]), td(b[3]), td(b[4])));
        });
      }
      q.addEventListener("input", draw);
      root.appendChild(h("div", { class: "filters" }, q));
      root.appendChild(h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, ["Block", "What it does", "Use when", "Trade-off", "Tools"].map(function (x) { return h("th", { text: x }); }))), tb)));
      draw();
    } else if (t === "designs") {
      root.appendChild(h("p", { class: "lead", text: "Tick a design when you can explain it aloud in 35 minutes without notes. " + designDone() + " of 12 done." }));
      D.designs.forEach(function (d) {
        var det = h("details", { id: "sd" + d.n }, h("summary", null, h("b", { text: d.n + ". " + d.name }), h("span", { class: "meta", text: "Week " + d.week })));
        det.appendChild(h("p", { text: d.ask }));
        det.appendChild(check("sd:" + d.n, "I can explain this design aloud without notes"));
        [["Requirements", d.req], ["API", d.api], ["Data", d.data], ["Core design", d.core], ["Deep dive", d.deep], ["What can go wrong", d.fails]].forEach(function (s) {
          det.appendChild(h("h4", { text: s[0] }));
          det.appendChild(h("ul", { class: "plain" }, s[1].map(function (x) { return h("li", { text: x }); })));
        });
        root.appendChild(det);
      });
    } else if (t === "numbers") {
      root.appendChild(table(["Item", "Rough value"], D.numbers.map(function (n) { return h("tr", null, td(n[0]), td(n[1])); })));
      root.appendChild(chips(["latency", "sre"]));
    } else {
      root.appendChild(h("h2", { text: "API design" })); root.appendChild(h("ul", { class: "plain" }, D.apiChecklist.map(function (x) { return h("li", { text: x }); })));
      root.appendChild(h("h2", { text: "Data design" })); root.appendChild(h("ul", { class: "plain" }, D.dataChecklist.map(function (x) { return h("li", { text: x }); })));
    }
    return root;
  };

  /* ---------- Git, CMD and tools ---------- */
  V.git = function (p) {
    var t = p[0] || "git", T = [["git", "Git commands"], ["flow", "Project setup and deploy"], ["cmd", "Command line"], ["docker", "Docker and Postgres"], ["python", "Python, curl, VS Code"], ["tools", "Tools list"]];
    var root = h("div", { class: "page" }), X = H.tools;
    root.appendChild(pageHead("Git, command line and tools", "Everything you type often, in one place. Use the Copy button, then change the names."));
    root.appendChild(tabs(T, t, "git"));
    function cmdTable(items) { return table(["Command", "What it does"], items.map(function (i) { return h("tr", null, td(h("div", { class: "cmdcell" }, mono(i[0]), copyBtn(i[0]))), td(i[1])); })); }
    if (t === "git") {
      X.gitGroups.forEach(function (g) { root.appendChild(h("h2", { text: g.name })); root.appendChild(cmdTable(g.items)); });
      root.appendChild(h("h2", { text: "Commit message style" }));
      root.appendChild(table(["Example", "Use"], X.commitStyle.map(function (c) { return h("tr", null, td(mono(c[0])), td(c[1])); })));
      root.appendChild(chips(["progit", "gitdocs", "lgb", "ghskills", "ghdocs", "convcommit", "semver"]));
    } else if (t === "flow") {
      root.appendChild(h("h2", { text: "New project, start to deploy" }));
      root.appendChild(h("ol", { class: "steps" }, X.gitFlow.map(function (s) { return h("li", null, h("b", { text: s[0] + ": " }), h("code", { class: "m", text: s[1] })); })));
      root.appendChild(h("h2", { text: "Folder layout" })); root.appendChild(code(X.projectTree));
      root.appendChild(h("h2", { text: "README template" })); root.appendChild(code(X.readmeTemplate));
      root.appendChild(h("h2", { text: "Before you deploy" })); root.appendChild(h("div", null, X.deployChecklist.map(function (x, i) { return check("dep." + i, x); })));
      root.appendChild(chips(["ghpages", "ghactions", "f12", "render", "flyio", "awsdocs"]));
    } else if (t === "cmd") {
      root.appendChild(h("p", { class: "lead", text: "Left: Linux and macOS (also WSL and Git Bash). Right: Windows PowerShell." }));
      X.cmdGroups.forEach(function (g) {
        root.appendChild(h("h2", { text: g.name }));
        root.appendChild(table(["Task", "Linux and macOS", "Windows PowerShell"], g.items.map(function (i) { return h("tr", null, td(i[0]), td(mono(i[1])), td(mono(i[2]))); })));
      });
      root.appendChild(h("h2", { text: "A small bash script" })); root.appendChild(code(X.shellScript));
      root.appendChild(chips(["linuxj", "bandit", "explainsh", "tldr", "missing", "wsl"]));
    } else if (t === "docker") {
      X.dockerGroups.forEach(function (g) { root.appendChild(h("h2", { text: g.name })); root.appendChild(cmdTable(g.items)); });
      root.appendChild(h("h2", { text: "Dockerfile for a FastAPI app" })); root.appendChild(code(X.dockerfile));
      root.appendChild(h("h2", { text: "psql commands" })); root.appendChild(cmdTable(X.psql));
      root.appendChild(chips(["dockerstart", "dockerdocs", "pwd", "dbeaver", "pgadmin", "pgdocs"]));
    } else if (t === "python") {
      root.appendChild(h("h2", { text: "Python workflow" })); root.appendChild(cmdTable(X.pythonTools));
      root.appendChild(h("h2", { text: "curl for APIs" })); root.appendChild(cmdTable(X.curl));
      root.appendChild(h("h2", { text: "VS Code shortcuts (Windows and Linux)" })); root.appendChild(table(["Keys", "Action"], X.vscode.map(function (k) { return h("tr", null, td(mono(k[0])), td(k[1])); })));
    } else {
      X.toolList.forEach(function (g) { root.appendChild(h("h2", { text: g[0] })); root.appendChild(chips(g[1])); });
    }
    return root;
  };

  /* ---------- Programs ---------- */
  V.programs = function (p) {
    var topics = []; H.programs.forEach(function (r) { if (topics.indexOf(r[2]) < 0) topics.push(r[2]); });
    var cur = p[0] ? decodeURIComponent(p[0]) : "All";
    var root = h("div", { class: "page" });
    root.appendChild(pageHead("Python practice programs", "Write each one from a blank file. Then redo the hard ones without looking. " + progDone() + " of " + H.programs.length + " done."));
    root.appendChild(h("nav", { class: "tabs" }, ["All"].concat(topics).map(function (x) {
      return h("a", { href: "#/programs/" + encodeURIComponent(x), class: x === cur ? "on" : "" }, x);
    })));
    var rows = H.programs.filter(function (r) { return cur === "All" || r[2] === cur; }).map(function (r) {
      return h("tr", null, td(check("g:" + r[0], String(r[0]))), td(r[1]), td(r[2]), td(r[3]));
    });
    root.appendChild(table(["Done", "Program", "Topic", "Hint"], rows));
    root.appendChild(chips(["pytut", "exercism", "hrpy", "codewars", "pytutor", "realpy"]));
    return root;
  };

  /* ---------- Resource hub ---------- */
  V.hub = function (p) {
    var cat = p[0] || "all", root = h("div", { class: "page" });
    root.appendChild(pageHead("Resource hub", "Learning, news, research papers, competitions, events, new releases, standards, use cases, protocols, tools and jobs. " + H.res.length + " links. Links open in a new tab."));
    var q = h("input", { type: "search", placeholder: "Search, e.g. kafka or paper", "aria-label": "Search resources" });
    var web = h("input", { type: "checkbox", id: "webonly" });
    var tb = h("tbody"), count = h("p", { class: "small", role: "status" });
    root.appendChild(h("nav", { class: "tabs wrap" }, [["all", "All"]].concat(Object.keys(H.cats).map(function (k) { return [k, H.cats[k]]; })).map(function (c) {
      return h("a", { href: "#/hub/" + c[0], class: c[0] === cat ? "on" : "" }, c[1]);
    })));
    root.appendChild(h("div", { class: "filters" }, q, h("label", { class: "chk", for: "webonly" }, web, h("span", { text: "Works in a browser with no install" }))));
    function draw() {
      tb.textContent = "";
      var s = q.value.trim().toLowerCase(), n = 0;
      H.res.forEach(function (r) {
        if (cat !== "all" && r[3] !== cat) return;
        if (web.checked && r[6] !== "w") return;
        if (s && (r[1] + " " + r[4]).toLowerCase().indexOf(s) < 0) return;
        n++;
        tb.appendChild(h("tr", null,
          td(h("a", { href: r[2], target: "_blank", rel: "noopener noreferrer" }, r[1])),
          td(r[4]), td(H.cats[r[3]]), td(savesLabel(r[5])), td(r[6] === "w" ? "Yes" : "Install")));
      });
      count.textContent = n + " links";
    }
    q.addEventListener("input", draw); web.addEventListener("change", draw);
    root.appendChild(count);
    root.appendChild(h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, ["Link", "What it gives you", "Type", "Progress saved", "Browser only"].map(function (x) { return h("th", { text: x }); }))), tb)));
    draw();
    return root;
  };
  function savesLabel(s) { return s === "a" ? "Free account" : s === "l" ? "This browser" : s === "n" ? "Not saved" : ""; }

  /* ---------- Practice sites ---------- */
  V.practice = function () {
    var root = h("div", { class: "page" });
    root.appendChild(pageHead("Practice sites", "Free sites where you do the work. Sites marked 'Free account' keep your solved list for you, so make an account on each one you use."));
    var groups = [["Python and coding", ["pytutor", "exercism", "hrpy", "codewars", "fcc"]],
      ["Git and Linux", ["lgb", "ghskills", "bandit", "pwd", "killercoda"]],
      ["SQL", ["sqlbolt", "sqlzoo", "pgex", "lcsql", "datalemur", "dbfiddle"]],
      ["DSA", ["neet150", "leetcode", "lcstudy", "cses", "visualgo", "algoviz"]],
      ["Contests", ["aoc", "lccontest", "cf", "cc", "atcoder", "kaggle"]],
      ["Cloud, AI and certificates", ["skillbuilder", "gskills", "anthacad", "dlai", "hflearn", "mslearn", "redisu", "mongou"]]];
    groups.forEach(function (g) {
      root.appendChild(h("h2", { text: g[0] }));
      root.appendChild(table(["Site", "What you do there", "Progress saved", "Browser only"], g[1].map(function (id) {
        var r = H.byId[id];
        return h("tr", null, td(h("a", { href: r.url, target: "_blank", rel: "noopener noreferrer" }, r.name)), td(r.note), td(savesLabel(r.saves) || "Not applicable"), td(r.web ? "Yes" : "Install"));
      })));
    });
    root.appendChild(h("p", { class: "small", text: "This site stores your plan ticks, notes, DSA ticks and program ticks in your browser. It cannot read your progress on other sites." }));
    return root;
  };

  /* ---------- Glossary ---------- */
  V.glossary = function (p) {
    var groups = []; H.glossary.forEach(function (g) { if (groups.indexOf(g[1]) < 0) groups.push(g[1]); });
    var cur = p[0] ? decodeURIComponent(p[0]) : "All", root = h("div", { class: "page" });
    root.appendChild(pageHead("Standards, protocols and ideas", "Short meanings for the terms you will hear in interviews and job posts. " + H.glossary.length + " terms."));
    root.appendChild(h("nav", { class: "tabs wrap" }, ["All"].concat(groups).map(function (x) { return h("a", { href: "#/glossary/" + encodeURIComponent(x), class: x === cur ? "on" : "" }, x); })));
    var q = h("input", { type: "search", placeholder: "Filter terms", "aria-label": "Filter terms" }), tb = h("tbody");
    function draw() {
      tb.textContent = ""; var s = q.value.trim().toLowerCase();
      H.glossary.forEach(function (g) {
        if (cur !== "All" && g[1] !== cur) return;
        if (s && (g[0] + " " + g[2]).toLowerCase().indexOf(s) < 0) return;
        tb.appendChild(h("tr", null, td(h("b", { text: g[0] })), td(g[1]), td(g[2]), td(g[3] ? H.chip(g[3]) : "")));
      });
    }
    q.addEventListener("input", draw);
    root.appendChild(h("div", { class: "filters" }, q));
    root.appendChild(h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, ["Term", "Kind", "Plain meaning", "Read more"].map(function (x) { return h("th", { text: x }); }))), tb)));
    draw();
    return root;
  };
})();
