(function () {
  "use strict";

  var RM = window.RM;
  var MODES = RM.modes;
  var BLOCKS = RM.blocks || [];
  var DAYS = RM.days;
  var W = RM.weeks.slice().sort(function (a, b) { return a.n - b.n; });
  var KEY = "engineering-roadmap.v1";

  var store = { done: {}, notes: {}, dayProof: {}, weekDone: {}, start: RM.defaultStart, theme: "" };
  var storageOk = true;
  var state = { view: "roadmap", week: 1, tab: "ov", day: 0, filter: "all", group: "all", priority: "all" };

  /* ---------- storage ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var o = JSON.parse(raw);
        ["done", "notes", "dayProof", "weekDone"].forEach(function (k) { if (o[k] && typeof o[k] === "object") store[k] = o[k]; });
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
  function taskItems(w, mid) {
    var d = w[mid] || {}, out = [];
    (d.do || []).forEach(function (text, i) { out.push({ text: text, id: w.n + "." + mid + ".d" + i }); });
    (d.interview || []).forEach(function (text, i) { out.push({ text: "Interview: " + text, id: w.n + "." + mid + ".q" + i }); });
    (d.behavioural || []).forEach(function (text, i) { out.push({ text: "Communication: " + text, id: w.n + "." + mid + ".b" + i }); });
    return out;
  }
  function dayPlan(w, mid, day) {
    var m = modeOf(mid), d = w[mid] || {}, active = [];
    m.slots.forEach(function (on, i) { if (on) active.push(i); });
    var allItems = taskItems(w, mid);
    if (!m.slots[day]) {
      var weekendTask = allItems.length ? allItems[day % allItems.length].text : d.focus;
      return {
        off: true,
        items: [],
        learn: (d.learn || []).length ? [d.learn[day % d.learn.length]] : [],
        how: (d.how || []).length ? [d.how[day % d.how.length]] : [],
        action: "Weekend catch-up: revisit, improve, or redo \"" + weekendTask + "\" from memory. Write down one gap to address next week."
      };
    }
    var position = active.indexOf(day);
    var items = allItems.filter(function (_, i) { return i % active.length === position; });
    return {
      off: false,
      items: items,
      learn: (d.learn || []).filter(function (_, i) { return i % active.length === position; }),
      how: (d.how || []).filter(function (_, i) { return i % active.length === position; }),
      action: items.length || !allItems.length ? "" : "Consolidate: revisit and extend \"" + allItems[position % allItems.length].text + "\". Record one takeaway or improvement."
    };
  }
  function dayLinks(d, day) {
    var links = d.links || [];
    return links.length ? [links[day % links.length]] : [];
  }
  function priorityFor(label) {
    if (/Go \(optional|Kubernetes|Terraform|MongoDB|DynamoDB|Elasticsearch|LangGraph|agents|LLM gateways|Deploying agents|Dead-letter|backpressure|ordering/i.test(label)) return "optional";
    if (/Kafka|RabbitMQ|Replication|partitioning|sharding|Circuit breakers|Distributed systems|Microservices|Load balancing|Infrastructure as code/i.test(label)) return "understand";
    return "build";
  }
  var PRIORITY_TEXT = { build: "Build & explain", understand: "Understand", optional: "Optional depth" };
  function progress(w, mode) {
    var items = checkItems(w).filter(function (i) { return !mode || i.mode === mode; });
    var done = items.filter(function (i) { return store.done[i.id]; }).length;
    return { done: done, total: items.length, pct: items.length ? Math.round(done * 100 / items.length) : 0 };
  }
  function sessions(w) {
    var total = 0, done = 0;
    BLOCKS.forEach(function (b) {
      DAYS.forEach(function (_, d) {
        total++;
        if (store.done[w.n + ".b." + b.id + ".s" + d]) done++;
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
  function solutionGuide(w) {
    var guide = (window.RM_SOLUTION_GUIDES || {})[w.n];
    if (!guide) return "";
    var template = '# Approach: <pattern and why it works>\n# Time: O(...)\n# Space: O(...)';
    var rows = guide.items.map(function (item) {
      return '<tr><td><b>' + esc(item[0]) + '</b><br><small>' + esc(item[1]) + '</small></td><td><code>' + esc(item[2]) + '</code></td></tr>';
    }).join("");
    return card("How to solve + what to write", '<p class="solution-intro">For every problem, first write one example by hand, name the pattern, code it, test edge cases, then add these three comments directly above your function:</p>' +
      '<pre class="solution-template">' + esc(template) + '</pre><p class="note"><b>This week\'s target approaches:</b> use these as the expected solution standard, not as something to memorise blindly.</p>' +
      '<table class="solution-table"><tbody>' + rows + '</tbody></table><p class="note">If your approach has different Big-O, explain why in the comment. Do not write a complexity you cannot defend in an interview.</p>', "solution-guide");
  }

  /* ---------- top bar & sidebar ---------- */
  function renderTop() {
    var done = 0, total = 0;
    W.forEach(function (w) { var p = progress(w); done += p.done; total += p.total; });
    var pct = total ? Math.round(done * 100 / total) : 0;
    $("#overallBar").style.width = pct + "%";
    $("#overallPct").textContent = pct + "%";
    var hrs = BLOCKS.reduce(function (s, b) { return s + b.hours; }, 0);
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
      if (state.view === "roadmap" && state.week === w.n) {
        html += '<div class="day-nav" aria-label="Choose a day for week ' + w.n + '">' + DAYS.map(function (d, i) {
          return '<button data-day="' + i + '" aria-pressed="' + (state.tab === "day" && state.day === i) + '" title="Day ' + (i + 1) + ': ' + d + '">D' + (i + 1) + '<small>' + d + '</small></button>';
        }).join("") + "</div>";
      }
    });
    $("#side").innerHTML = html;
  }

  /* ---------- week view ---------- */
  function tabsHtml(w) {
    var t = '<div class="tabs" role="tablist">';
    t += tab("ov", "Overview", "", "");
    t += tab("day", "Daily plan", "Day " + (state.day + 1), "");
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
    BLOCKS.forEach(function (b, bi) {
      h += '<tr><td class="rowh"><span class="dot" style="--c:var(--block' + bi + ')"></span> ' + esc(b.name) + "<small>" + esc(b.time) + "</small></td>";
      DAYS.forEach(function (_, d) {
        var id = w.n + ".b." + b.id + ".s" + d, done = !!store.done[id];
        h += '<td><button class="slot' + (done ? " done" : "") + '" style="--c:var(--block' + bi + ')" data-check="' + id + '" aria-pressed="' + done + '" title="' + esc(b.name + " - mark session done") + '">' + esc(b.time.replace(/:00/g, "")) + "</button></td>";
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

  function renderDay(w) {
    var date = addDays(weekStart(w.n), state.day), dayName = DAYS[state.day];
    function modeContent(m) {
      var d = w[m.id] || {}, plan = dayPlan(w, m.id, state.day), body;
      var learning = plan.learn.length ? '<p class="daily-focus"><b>' + (plan.off ? "Revisit:" : "Learn:") + '</b> ' + esc(plan.learn.join(" · ")) + '</p>' : '';
      var method = plan.how.length ? '<p class="daily-method"><b>Method:</b> ' + esc(plan.how.join(" · ")) + '</p>' : '';
      var resources = links(dayLinks(d, state.day));
      if (plan.off) body = learning + method + '<p class="daily-action"><b>Weekend action:</b> ' + esc(plan.action) + '</p>';
      else {
        var tasks = plan.items.length ? '<ul class="checks">' + plan.items.map(function (item) {
          return '<li><label><input type="checkbox" data-check="' + item.id + '"' + (store.done[item.id] ? ' checked' : '') + '><span>' + esc(item.text) + '</span></label></li>';
        }).join("") + '</ul>' : '<p class="daily-action"><b>Today\'s action:</b> ' + esc(plan.action || "Apply this week\'s focus, then write a short note about what you learned.") + '</p>';
        body = learning + method + tasks;
      }
      return '<div class="daily-mode" style="--c:var(--' + m.id + ')"><h4><span class="dot"></span>' + esc(m.name) + '</h4>' + body + (resources ? '<div class="daily-resource"><b>Use today:</b>' + resources + '</div>' : '') + '</div>';
    }
    var cards = BLOCKS.map(function (block, index) {
      return '<section class="card daily-block" style="--c:var(--block' + index + ')"><h3><span class="dot"></span>' + esc(block.name) + '</h3><p class="daily-time">' + esc(block.time) + '</p><p class="daily-block-focus">' + esc(block.focus) + '</p>' + block.modes.map(function (id) { return modeContent(modeOf(id)); }).join("") + '</section>';
    }).join("");
    return '<div class="daily-head"><div><div class="eyebrow">Week ' + w.n + ' · Day ' + (state.day + 1) + ' of 7</div><h3>' + esc(dayName) + ', ' + esc(fmt(date)) + '</h3></div><div class="day-picker" aria-label="Choose day">' + DAYS.map(function (d, i) {
      return '<button data-day="' + i + '" aria-pressed="' + (state.day === i) + '">Day ' + (i + 1) + '<small>' + d + '</small></button>';
    }).join("") + '</div></div><p class="note daily-note">Complete the scheduled tasks below. Their progress also counts toward the weekly roadmap.</p><div class="daily-grid">' + cards + '</div>';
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
      (mid === "m3" ? solutionGuide(w) : "") +
      card("Practical tasks", checklist(w, mid, "d", d.do)) +
      (d.project ? card("Project / exercise", '<p class="proj"><b>' + esc(d.project.name) + "</b><br>" + esc(d.project.text) + "</p>") : "") +
      (d.interview ? card("Interview prep - technical", checklist(w, mid, "q", d.interview)) : "") +
      (d.behavioural ? card("Interview prep - behavioural & communication", checklist(w, mid, "b", d.behavioural)) : "") +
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
    var body = state.tab === "ov" ? renderOverview(w) : state.tab === "day" ? renderDay(w) : state.tab === "rv" ? renderReview(w) : renderMode(w, state.tab);
    $("#main").innerHTML = head + tabsHtml(w) + body;
  }

  /* ---------- coverage + guide ---------- */
  function renderCoverage() {
    var A = window.RM_AUDIT || [];
    var f = state.filter, g = state.group, priority = state.priority;
    var kept = 0, added = 0;
    A.forEach(function (a) { a.items.forEach(function (i) { if (i.src === "new") added++; else kept++; }); });
    var html = '<h2 style="margin-bottom:4px">Coverage audit</h2><p style="color:var(--mut);margin:0 0 14px">Every skill from your Excel roadmap (' + kept +
      ") and the gaps I added (" + added + "), with the week that teaches each. Click a week number to jump to it.</p>" +
      '<div class="filters">' + [["all", "All"], ["old", "From Excel"], ["new", "Added"]].map(function (x) {
        return '<button data-filter="' + x[0] + '" aria-pressed="' + (f === x[0]) + '">' + x[1] + "</button>";
      }).join("") + '</div><div class="priority-filters" aria-label="Learning priority">' + [["all", "All priorities"], ["build", "Build & explain"], ["understand", "Understand"], ["optional", "Optional depth"]].map(function (x) {
        return '<button data-priority="' + x[0] + '" aria-pressed="' + (priority === x[0]) + '">' + x[1] + '</button>';
      }).join("") + '</div><div class="group-filters" aria-label="Coverage groups">' +
      '<button data-group="all" aria-pressed="' + (g === "all") + '">All groups</button>' + A.map(function (a, index) {
        return '<button class="group-' + (index % 6) + '" data-group="' + index + '" aria-pressed="' + (String(g) === String(index)) + '">' + esc(a.area) + '</button>';
      }).join("") + '</div><div class="cov">';
    A.forEach(function (a, index) {
      if (g !== "all" && String(g) !== String(index)) return;
      var rows = a.items.filter(function (i) {
        return (f === "all" || (f === "new" ? i.src === "new" : i.src !== "new")) && (priority === "all" || priorityFor(i.n) === priority);
      });
      if (!rows.length) return;
      html += '<section class="card coverage-group group-' + (index % 6) + '"><h3><span class="group-mark"></span>' + esc(a.area) + '<small>' + rows.length + ' topics</small></h3><table>' + rows.map(function (i) {
        return "<tr><td>" + esc(i.n) + '<span class="tag ' + (i.src === "new" ? "new" : "old") + '">' + (i.src === "new" ? "Added" : "Excel") + '</span><span class="priority ' + priorityFor(i.n) + '">' + PRIORITY_TEXT[priorityFor(i.n)] + '</span></td><td class="w">' +
          i.w.map(function (n) { return '<span class="chip" data-week="' + n + '">W' + n + "</span>"; }).join("") + "</td></tr>";
      }).join("") + "</table></section>";
    });
    $("#main").innerHTML = html + "</div>";
  }

  function renderGuide() {
    var hrs = BLOCKS.reduce(function (s, b) { return s + b.hours; }, 0);
    var rows = BLOCKS.map(function (b) {
      return "<tr><td><b>" + esc(b.name) + "</b></td><td>Daily</td><td>" + esc(b.time) + "</td><td>" + b.hours + "h</td></tr>";
    }).join("");
    $("#main").innerHTML = '<div class="guide">' +
      card("", "<h2>How to use this</h2>" + ol([
        "Open the Roadmap, pick your week, then choose Day 1-7. The daily view combines the four curriculum modes into three deep-work blocks.",
        "Use the day-specific resource shown beneath each task. Weekly mode tabs hold the curriculum reference, without distracting resource lists.",
        "Tick tasks as you finish them and tap a schedule block when that session is done. Everything saves in this browser.",
        "On Sunday, open the Review tab: tick the checklist, write notes, and look at next week.",
        "Use Coverage to see where every skill from your Excel plan lives, and what was added."
      ])) +
      card("", "<h2>Three deep-work blocks (about " + hrs + " hours a week)</h2><table><thead><tr><th>Block</th><th>When</th><th>Time</th><th>Hours</th></tr></thead><tbody>" + rows + "</tbody></table>" +
        '<p class="note">Weekend sessions use the same blocks for catch-up, revision and project depth. Advanced topics remain optional unless a target job requires them.</p>') +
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
    if (/^(ov|day|m[1-4]|rv)$/.test(p[2] || "")) state.tab = p[2];
    var day = parseInt(p[3], 10); if (state.tab === "day" && day >= 1 && day <= 7) state.day = day - 1;
  }
  function writeHash() {
    var h = state.view === "roadmap" ? "#/week/" + state.week + "/" + state.tab + (state.tab === "day" ? "/" + (state.day + 1) : "") : "#/" + state.view;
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
    var t = e.target.closest("[data-week],[data-tab],[data-view],[data-act],[data-filter],[data-group],[data-priority],[data-day]");
    if (!t) return;
    if (t.dataset.view) return go(t.dataset.view);
    if (t.dataset.filter) { state.filter = t.dataset.filter; return render(true); }
    if (t.dataset.priority) { state.priority = t.dataset.priority; return render(true); }
    if (t.dataset.group !== undefined) { state.group = t.dataset.group; return render(true); }
    if (t.dataset.day !== undefined) { state.day = +t.dataset.day; state.tab = "day"; return render(false); }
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
