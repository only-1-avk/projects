// D1 look-alike on Node's own SQLite, and a local server for trying the full site: node server/local.js [port]
"use strict";
const fs = require("fs"), path = require("path"), { DatabaseSync } = require("node:sqlite");
function openDb() {
  const db = new DatabaseSync(":memory:"); db.exec(fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8"));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a), first: async () => db.prepare(sql).get(...args) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...args) }), run: async () => { db.prepare(sql).run(...args); return {}; }
  });
  return { raw: db, prepare: s => stmt(s), batch: async l => { for (const s of l) await s.run(); } };
}
const loadWorker = async () => (await import("data:text/javascript;base64," + fs.readFileSync(path.join(__dirname, "worker.js")).toString("base64"))).default;
module.exports = { openDb, loadWorker };
if (require.main === module) (async () => {
  const crypto = require("crypto"), http = require("http"), port = Number(process.argv[2] || 4173), dir = path.join(__dirname, "..", "dist", "cloudflare"), worker = await loadWorker(), DB = openDb();
  const code = "local-test-setup-code-only", types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain" };
  DB.raw.prepare("INSERT INTO admin VALUES ('salt', ?), ('setup', ?)").run(crypto.randomBytes(16).toString("hex"), Date.now() + 864e5 + ":" + crypto.createHash("sha256").update(code).digest("hex"));
  const ASSETS = { fetch: async r => { let p = path.join(dir, decodeURIComponent(new URL(r.url).pathname)); if (!p.startsWith(dir)) return new Response("no", { status: 404 }); if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html"); return fs.existsSync(p) ? new Response(fs.readFileSync(p), { headers: { "content-type": types[path.extname(p)] || "application/octet-stream", "cache-control": "no-store" } }) : new Response("not found", { status: 404 }); } };
  http.createServer(async (q, s) => {
    const chunks = []; for await (const c of q) chunks.push(c);
    const r = await worker.fetch(new Request(`http://${q.headers.host}${q.url}`, { method: q.method, headers: q.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }), { DB, ASSETS });
    s.writeHead(r.status, Object.fromEntries(r.headers)); s.end(Buffer.from(await r.arrayBuffer()));
  }).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}/  admin: /admin/#setup=${code}`));
})();
