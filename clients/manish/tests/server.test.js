"use strict";
const test = require("node:test"), assert = require("node:assert/strict"), crypto = require("node:crypto");
const { openDb, loadWorker } = require("../server/local.js");
const O = "https://x.test", K1 = "a".repeat(64), K2 = "b".repeat(64), sha = s => crypto.createHash("sha256").update(s).digest("hex");
const lead = o => ({ id: crypto.randomBytes(16).toString("hex"), service: "home", channel: "whatsapp", name: "Asha", mobile: "9876543210", place: "Andheri", lang: "hi", rent: 20000, deposit: 100000, nonref: 0, months: 11, inc: "", area: "city", duty: 575, reg: 1000, dhc: 300, fee: 1000, total: 2875, ...o });
async function make() {
  const w = await loadWorker(), DB = openDb(); let ip = "1.1.1.1", ck = "";
  DB.raw.prepare("INSERT INTO admin VALUES ('salt','s'),('setup',?)").run(Date.now() + 1e6 + ":" + sha("code-1"));
  const call = async (path, method = "GET", data, h = {}) => {
    const r = await w.fetch(new Request(O + path, { method, headers: { origin: O, "cf-connecting-ip": ip, cookie: ck, ...(data ? { "content-type": "application/json" } : {}), ...h }, body: data ? JSON.stringify(data) : undefined }), { DB, ASSETS: { fetch: async () => new Response("page") } });
    const c = r.headers.get("set-cookie"); if (c && r.ok) ck = c.split(";")[0];
    return { status: r.status, h: r.headers, body: await r.json().catch(() => null) };
  };
  return { DB, call, setIp: v => { ip = v; }, setCk: v => { ck = v; }, getCk: () => ck };
}
test("a lead is saved once, and later buttons are added to it", async () => {
  const s = await make(), l = lead();
  assert.equal((await s.call("/api/leads", "POST", l)).status, 200); await s.call("/api/leads", "POST", { ...l, channel: "sms" }); await s.call("/api/leads", "POST", { ...l, channel: "sms" });
  const rows = s.DB.raw.prepare("SELECT * FROM leads").all();
  assert.equal(rows.length, 1); assert.equal(rows[0].channel, "whatsapp, sms"); assert.equal(rows[0].status, "pending"); assert.equal(rows[0].total, 2875);
});
test("bad leads, bots, other sites and floods are refused", async () => {
  const s = await make();
  for (const b of [lead({ mobile: "12345" }), lead({ service: "x" }), lead({ channel: "x" }), lead({ id: "1" }), [1]]) assert.equal((await s.call("/api/leads", "POST", b)).status, 400);
  assert.equal((await s.call("/api/leads", "POST", lead({ website: "spam" }))).status, 200);
  assert.equal((await s.call("/api/leads", "POST", lead(), { origin: "https://evil.test" })).status, 403);
  assert.equal(s.DB.raw.prepare("SELECT COUNT(*) n FROM leads").get().n, 0);
  let last; for (let i = 0; i < 21; i++) last = await s.call("/api/leads", "POST", lead()); assert.equal(last.status, 429);
  s.setIp("2.2.2.2"); assert.equal((await s.call("/api/leads", "POST", lead())).status, 200);
});
test("the GitHub sample may post leads but may not reach the admin side", async () => {
  const s = await make(), g = "https://only-1-avk.github.io";
  const o = await s.call("/api/leads", "OPTIONS", null, { origin: g }); assert.equal(o.status, 204); assert.equal(o.h.get("access-control-allow-origin"), g);
  assert.equal((await s.call("/api/leads", "POST", lead(), { origin: g })).h.get("access-control-allow-origin"), g);
  assert.equal((await s.call("/api/admin/login", "POST", { key: K1 }, { origin: g })).status, 403);
});
test("nothing is readable without signing in", async () => {
  const s = await make(); await s.call("/api/leads", "POST", lead()); const id = s.DB.raw.prepare("SELECT id FROM leads").get().id;
  for (const [p, m, b] of [["leads", "GET"], ["leads/" + id, "PATCH", { status: "completed" }], ["leads/" + id, "DELETE"], ["password", "POST", { key: K1, old: K1 }], ["logout", "POST"]]) assert.equal((await s.call("/api/admin/" + p, m, b)).status, 401, p);
  s.setCk("__Host-mma=" + "0".repeat(64)); assert.equal((await s.call("/api/admin/leads")).status, 401);
  assert.equal((await s.call("/api/leads")).status, 405);
});
test("setup link works once; login, mark, note, delete, sign out", async () => {
  const s = await make(); await s.call("/api/leads", "POST", lead());
  assert.equal((await s.call("/api/admin/setup", "POST", { code: "nope", key: K1 })).status, 401);
  const r = await s.call("/api/admin/setup", "POST", { code: "code-1", key: K1 }); assert.equal(r.status, 200);
  assert.match(r.h.get("set-cookie"), /HttpOnly; Secure; SameSite=Strict/);
  assert.equal((await s.call("/api/admin/setup", "POST", { code: "code-1", key: K2 })).status, 401);
  const [l] = (await s.call("/api/admin/leads")).body.leads; assert.equal(l.name, "Asha");
  assert.equal((await s.call("/api/admin/leads/" + l.id, "PATCH", { status: "completed" })).body.lead.status, "completed");
  const n = (await s.call("/api/admin/leads/" + l.id, "PATCH", { note: "Met on Sunday" })).body.lead; assert.equal(n.note, "Met on Sunday"); assert.equal(n.status, "completed");
  assert.equal((await s.call("/api/admin/leads/" + l.id, "PATCH", { status: "x" })).status, 400);
  await s.call("/api/admin/leads/" + l.id, "DELETE"); assert.equal((await s.call("/api/admin/leads")).body.leads.length, 0);
  const old = s.getCk(); await s.call("/api/admin/logout", "POST"); s.setCk(old); assert.equal((await s.call("/api/admin/leads")).status, 401);
  assert.equal((await s.call("/api/admin/login", "POST", { key: K2 })).status, 401); assert.equal((await s.call("/api/admin/login", "POST", { key: K1 })).status, 200);
  const dump = JSON.stringify(s.DB.raw.prepare("SELECT * FROM admin").all()) + JSON.stringify(s.DB.raw.prepare("SELECT * FROM sessions").all());
  assert.ok(!dump.includes(K1) && !dump.includes(s.getCk().split("=")[1]));
});
test("changing the password signs out old devices", async () => {
  const s = await make(); await s.call("/api/admin/setup", "POST", { code: "code-1", key: K1 }); const old = s.getCk();
  assert.equal((await s.call("/api/admin/password", "POST", { old: K2, key: K2 })).status, 401);
  assert.equal((await s.call("/api/admin/password", "POST", { old: K1, key: K2 })).status, 200); assert.equal((await s.call("/api/admin/leads")).status, 200);
  s.setCk(old); assert.equal((await s.call("/api/admin/leads")).status, 401); assert.equal((await s.call("/api/admin/login", "POST", { key: K1 })).status, 401);
});
test("guessing passwords is stopped, even in parallel", async () => {
  const s = await make(); await s.call("/api/admin/setup", "POST", { code: "code-1", key: K1 });
  const r = await Promise.all(Array.from({ length: 20 }, () => s.call("/api/admin/login", "POST", { key: K2 })));
  assert.ok(r.filter(x => x.status === 401).length <= 8); assert.equal((await s.call("/api/admin/login", "POST", { key: K1 })).status, 429);
});
test("an expired setup link and a login before setup fail", async () => {
  const s = await make(); s.DB.raw.prepare("UPDATE admin SET v = ? WHERE k = 'setup'").run("1000:" + sha("code-1"));
  assert.equal((await s.call("/api/admin/setup", "POST", { code: "code-1", key: K1 })).status, 401); assert.equal((await s.call("/api/admin/login", "POST", { key: K1 })).status, 401);
});
