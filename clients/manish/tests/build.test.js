"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), { execFileSync } = require("node:child_process");
const root = path.join(__dirname, ".."), dist = t => path.join(root, "dist", t);
for (const t of ["github", "cloudflare"]) execFileSync(process.execPath, [path.join(root, "build.js"), t]);
const pages = ["index.html", "hi/index.html", "hinglish/index.html", "guide/index.html", "hi/guide/index.html", "hinglish/guide/index.html"];
const read = (t, p) => fs.readFileSync(path.join(dist(t), p), "utf8");
test("every page has search details and every local link exists", () => {
  for (const t of ["github", "cloudflare"]) for (const p of pages) {
    const h = read(t, p), dir = path.dirname(path.join(dist(t), p));
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1, p); assert.equal((h.match(/<title>/g) || []).length, 1);
    assert.match(h, /<h1[^>]*>[^<]{10,}/); assert.match(h, /name="description" content="[^"]{60,}/); assert.equal((h.match(/hreflang/g) || []).length, 4);
    assert.ok(!/<(h1|h2|h3|label|legend)[^>]*>\s*<\/\1>/.test(h), p + " has an empty heading or label");
    for (const [, j] of h.matchAll(/ld\+json">(.*?)<\/script>/g)) JSON.parse(j);
    for (const [, u] of h.matchAll(/(?:src|href)="([^"#:]+)(?:#[^"]*)?"/g)) { const f = path.join(dir, u); assert.ok(fs.existsSync(fs.existsSync(f) && fs.statSync(f).isDirectory() ? path.join(f, "index.html") : f), `${t} ${p} -> ${u}`); }
  }
});
test("no personal name, and the admin page is not hinted at", () => {
  for (const t of ["github", "cloudflare"]) for (const f of fs.readdirSync(dist(t), { recursive: true }).map(String)) {
    if (!/\.(html|js|css|txt|xml)$/.test(f) || f.startsWith("admin") || f === "_worker.js") continue;
    const s = read(t, f); assert.ok(!/manish|मनीष/i.test(s), f + " has the name"); assert.ok(!/\/?admin\b/i.test(s), f + " mentions admin");
  }
  assert.ok(!fs.existsSync(path.join(dist("github"), "admin")));
  assert.match(read("cloudflare", "admin/index.html"), /noindex/);
});
test("the public worker address and the pages agree", () => {
  assert.match(read("github", "config.js"), /api: "https:\/\/makemyaggrement\.pages\.dev"/); assert.match(read("github", "index.html"), /connect-src 'self' https:\/\/makemyaggrement\.pages\.dev;/);
  assert.match(read("cloudflare", "config.js"), /api: "",/);
});
test("Excel file has a valid layout", () => {
  require("../admin/xlsx.js");
  const b = Buffer.from(makeXlsx("Leads", [["When", 20], ["Name", 20], ["Rs", 9]], [[new Date("2026-12-27T18:30:00Z"), '=1+1 <b>&"', 20000], [null, "आशा", 0]]));
  assert.equal(b.readUInt32LE(0), 0x04034b50); const s = b.toString("utf8");
  assert.match(s, /<v>46384<\/v>/); assert.ok(s.includes("=1+1 &lt;b&gt;&amp;&quot;")); assert.ok(s.includes("आशा")); assert.match(s, /<c r="C3" s="3"><v>0<\/v>/);
});
