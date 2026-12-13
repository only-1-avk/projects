// Checks every resource link in data/w*.js. Run: node tools/check-links.js
// Needs Node 18+ and internet access. Some sites block bots and report 403/429; open those by hand.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const dir = path.join(__dirname, "..", "data");
const sandbox = { window: {}, RM: { weeks: [] } };
sandbox.window.RM = sandbox.RM;
vm.createContext(sandbox);
fs.readdirSync(dir).filter((f) => /^w\d+\.js$/.test(f)).sort()
  .forEach((f) => vm.runInContext(fs.readFileSync(path.join(dir, f), "utf8"), sandbox));

const urls = new Map();
sandbox.RM.weeks.forEach((w) => {
  ["m1", "m2", "m3", "m4"].forEach((m) => {
    ((w[m] || {}).links || []).forEach(([name, url]) => {
      if (!urls.has(url)) urls.set(url, []);
      urls.get(url).push(`W${w.n} ${m}: ${name}`);
    });
  });
});

async function check(url) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const r = await fetch(url, { method, redirect: "follow", signal: AbortSignal.timeout(15000),
        headers: { "user-agent": "Mozilla/5.0 roadmap-link-check" } });
      if (r.ok) return { ok: true, status: r.status };
      if (method === "GET") return { ok: false, status: r.status };
    } catch (e) {
      if (method === "GET") return { ok: false, status: String(e.cause && e.cause.code || e.message) };
    }
  }
}

(async () => {
  const list = [...urls.keys()];
  console.log(`Checking ${list.length} unique links...\n`);
  let bad = 0, i = 0;
  const workers = Array.from({ length: 6 }, async () => {
    while (i < list.length) {
      const u = list[i++];
      const r = await check(u);
      if (!r.ok) { bad++; console.log(`FAIL ${r.status}  ${u}\n      used in: ${urls.get(u).join("; ")}`); }
    }
  });
  await Promise.all(workers);
  console.log(bad ? `\n${bad} link(s) need a look.` : "\nAll links responded OK.");
})();
