/* Skill map view. */
(function () {
  var H = window.HUB, h = H.h, V = H.views;
  var DEPTH = { Build: "You build it", Practise: "You practise problems on it", Aware: "You can explain it" };
  function slug(s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function key(id) { return "sk:" + id; }
  function counts(rows) { var d = 0; rows.forEach(function (r) { if (H.store.isDone(key(r.id))) d++; }); return d; }
  function allRows() { var o = []; H.skillAreas.forEach(function (a) { a.rows.forEach(function (r) { o.push(r); }); }); return o; }

  function tick(r) {
    var id = "c_" + key(r.id), box = h("input", { type: "checkbox", id: id, checked: H.store.isDone(key(r.id)) });
    var lab = h("label", { class: "chk" + (box.checked ? " done" : ""), for: id }, box, h("span", { text: r.n }));
    box.addEventListener("change", function () { H.store.toggle(key(r.id)); lab.classList.toggle("done", box.checked); var t = document.getElementById("skTotal"); if (t) t.textContent = totalText(); });
    return lab;
  }
  function totalText() { var rows = allRows(); return counts(rows) + " of " + rows.length + " skills ticked"; }
  function whenText(r) { return r.w ? h("a", { href: "#/week/" + r.w, text: "Week " + r.w }) : h("span", { class: "tag ext", text: "Extension queue" }); }

  function skillTable(rows) {
    var tb = h("tbody");
    rows.forEach(function (r) {
      tb.appendChild(h("tr", null,
        h("td", null, tick(r)),
        h("td", { text: r.d }),
        h("td", null, whenText(r)),
        h("td", null, h("p", { class: "plain", text: r.k }), r.r.length ? h("div", { class: "chips" }, r.r.map(H.chip)) : null)));
    });
    return h("div", { class: "tw" }, h("table", null,
      h("thead", null, h("tr", null, ["Skill", "Depth", "When", "What you must be able to do or say, and where to learn it"].map(function (x) { return h("th", { text: x }); }))), tb));
  }

  V.skills = function (p) {
    var cur = p[0] || "overview", root = h("div", { class: "page" });
    var rows = allRows(), queue = rows.filter(function (r) { return !r.w; });
    root.appendChild(h("header", { class: "phead" }, h("h1", { text: "Skill map" }),
      h("p", { class: "lead", text: rows.length + " skills in " + H.skillAreas.length + " areas. Skills with a week are in the 8-week plan. The extension queue is the rest: take as long as you need, in the order shown, so nothing is missing when an interviewer asks." }),
      h("p", { class: "small", id: "skTotal", text: totalText() })));
    var items = [["overview", "Overview"]].concat(H.skillAreas.map(function (a) { return [slug(a.name), a.name]; })).concat([["queue", "Extension queue (" + queue.length + ")"]]);
    root.appendChild(h("nav", { class: "tabs wrap" }, items.map(function (t) { return h("a", { href: "#/skills/" + t[0], class: t[0] === cur ? "on" : "" }, t[1]); })));

    if (cur === "overview") {
      var tb = h("tbody");
      H.skillAreas.forEach(function (a) {
        var b = 0, pr = 0, aw = 0, ex = 0; a.rows.forEach(function (r) { if (r.d === "Build") b++; else if (r.d === "Practise") pr++; else aw++; if (!r.w) ex++; });
        tb.appendChild(h("tr", null,
          h("td", null, h("a", { href: "#/skills/" + slug(a.name), text: a.name })),
          h("td", { text: String(a.rows.length) }), h("td", { text: String(b) }), h("td", { text: String(pr) }), h("td", { text: String(aw) }), h("td", { text: String(ex) }),
          h("td", { text: counts(a.rows) + " done" }), h("td", { text: a.note })));
      });
      root.appendChild(h("div", { class: "tw" }, h("table", null,
        h("thead", null, h("tr", null, ["Area", "Skills", "Build", "Practise", "Aware", "In extension queue", "Progress", "Why it matters"].map(function (x) { return h("th", { text: x }); }))), tb)));
      root.appendChild(h("h2", { text: "Depth levels" }));
      root.appendChild(h("ul", { class: "plain" }, Object.keys(DEPTH).map(function (k) { return h("li", null, h("b", { text: k + ": " }), DEPTH[k] + "."); })));
      root.appendChild(h("h2", { text: "Week by week" }));
      var wk = h("tbody");
      H.plan.forEach(function (w) {
        var list = rows.filter(function (r) { return r.w === w.n; });
        wk.appendChild(h("tr", null, h("td", null, h("a", { href: "#/week/" + w.n, text: "Week " + w.n + ": " + w.title })), h("td", { text: list.map(function (r) { return r.n; }).join("; ") })));
      });
      root.appendChild(h("div", { class: "tw" }, h("table", null, h("thead", null, h("tr", null, ["Week", "Skills taught"].map(function (x) { return h("th", { text: x }); }))), wk)));
      return root;
    }
    if (cur === "queue") {
      root.appendChild(h("p", { class: "lead", text: "Work through these after Week 8, or fit them into weekend 12–2 PM and 10:30 PM slots when a day finishes early. Do the Practise items first, then Aware." }));
      var ordered = queue.slice().sort(function (a, b) { var o = { Build: 0, Practise: 1, Aware: 2 }; return o[a.d] - o[b.d]; });
      root.appendChild(skillTable(ordered));
      return root;
    }
    var area = H.skillAreas.filter(function (a) { return slug(a.name) === cur; })[0];
    if (!area) { root.appendChild(h("p", { text: "Pick an area above." })); return root; }
    root.appendChild(h("p", { class: "lead", text: area.note + " " + counts(area.rows) + " of " + area.rows.length + " ticked." }));
    root.appendChild(skillTable(area.rows));
    return root;
  };
})();
