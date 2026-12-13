/* Study Hub settings and plan helpers. Edit the start date in the app (Settings) or here. */
window.HUB = window.HUB || {};
HUB.config = {
  title: "Study Hub",
  start: "2026-12-07",          // Monday of Week 1
  weeks: 8,                     // ends Sunday 31 Jan 2027
  weekdaySlots: [
    { key: "am", name: "Morning", time: "6:00-9:00 AM", from: 360, to: 540, hours: 3, note: "Main learning block" },
    { key: "of", name: "Office hours", time: "In small gaps, about 1 hour", from: 600, to: 1080, hours: 1, note: "Browser only. Use sites your office allows." },
    { key: "ni", name: "Night", time: "8:00-10:00 PM", from: 1200, to: 1320, hours: 2, note: "Practice and building" },
    { key: "la", name: "After dinner", time: "10:30-11:30 PM", from: 1350, to: 1410, hours: 1, note: "Notes, Git, light revision" }
  ],
  weekendSlots: [
    { key: "w1", name: "Morning", time: "6:00-10:00 AM", from: 360, to: 600, hours: 4, note: "Hardest topic of the day" },
    { key: "w2", name: "Midday", time: "12:00-2:00 PM", from: 720, to: 840, hours: 2, note: "Practice" },
    { key: "w3", name: "Afternoon", time: "3:00-7:00 PM", from: 900, to: 1140, hours: 4, note: "Build" },
    { key: "w4", name: "Night", time: "8:00-10:00 PM", from: 1200, to: 1320, hours: 2, note: "Review and plan" }
  ],
  phases: [
    { name: "Reset: base and tools", from: 1, to: 2 },
    { name: "Backend core", from: 3, to: 4 },
    { name: "Scale and cloud", from: 5, to: 6 },
    { name: "AI and interviews", from: 7, to: 8 }
  ]
};
HUB.plan = [];
/* B(title, tasks, resourceIds) builds one time block. */
HUB.B = function (t, k, r) { return { t: t, k: k, r: r || [] }; };
/* W(n, meta, days): days are 7 arrays [focus, block, block, block, block]; Mon-Fri use am/of/ni/la, Sat-Sun use w1..w4. */
HUB.W = function (n, meta, days) {
  var wd = ["am", "of", "ni", "la"], we = ["w1", "w2", "w3", "w4"];
  var out = days.map(function (d, i) {
    var keys = i < 5 ? wd : we, b = {};
    keys.forEach(function (k, j) { b[k] = d[j + 1]; });
    return { f: d[0], b: b };
  });
  HUB.plan.push(Object.assign({ n: n }, meta, { days: out }));
};
