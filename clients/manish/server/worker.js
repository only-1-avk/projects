// Lead storage and admin login. Database binding: DB. Everything else is served as static files.
const ORIGINS = ["https://only-1-avk.github.io", "https://makemyaggrement.in", "https://www.makemyaggrement.in"];
const MIN = 60000, DAY = 86400000, SESSION = 7 * DAY;
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join("");
const sha = async s => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
const rand = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const json = (o, status = 200, headers = {}) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff", ...headers } });
const fail = (status, error, h) => json({ error }, status, h);
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1)); return d === 0; };

async function body(req) {
  if (!(req.headers.get("content-type") || "").includes("application/json")) return null;
  const s = await req.text(); if (s.length > 4000) return null;
  try { const o = JSON.parse(s); return o && typeof o === "object" && !Array.isArray(o) ? o : null; } catch { return null; }
}
// Counts this try first, then checks, so parallel tries cannot slip past the limit.
async function tooMany(db, key, max, ms) {
  const now = Date.now();
  await db.prepare("INSERT INTO hits (k, t) VALUES (?, ?)").bind(key, now).run();
  return (await db.prepare("SELECT COUNT(*) AS n FROM hits WHERE k = ? AND t > ?").bind(key, now - ms).first()).n > max;
}
const get = async (db, k) => (await db.prepare("SELECT v FROM admin WHERE k = ?").bind(k).first())?.v;
const put = (db, k, v) => db.prepare("INSERT INTO admin (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v").bind(k, v);

const cleanText = (v, n) => typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n) : "";
const int = (v, max) => Number.isInteger(v) && v >= 0 && v <= max ? v : null;
async function addLead(req, db, who) {
  const b = await body(req); if (!b) return fail(400, "bad request");
  if (b.website) return json({ ok: true });                                     // hidden box: only bots fill it
  const mobile = cleanText(b.mobile, 10), pick = (v, list) => list.includes(v) ? v : null;
  const service = pick(b.service, ["home", "shop", "room", "renew", "other"]), channel = pick(b.channel, ["whatsapp", "email", "sms", "callback"]);
  if (!/^[0-9a-f]{32}$/.test(b.id || "") || !/^[6-9]\d{9}$/.test(mobile) || !service || !channel) return fail(400, "bad lead");
  if (await tooMany(db, "lead:" + who, 20, 60 * MIN) || await tooMany(db, "lead:all", 2000, DAY)) return fail(429, "too many");
  const now = Date.now();
  await db.prepare(`INSERT INTO leads (id, created, updated, channel, service, name, mobile, place, lang, rent, deposit, nonref, months, inc, area, duty, reg, dhc, fee, total)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    ON CONFLICT (id) DO UPDATE SET updated = excluded.updated, channel = CASE WHEN instr(leads.channel, excluded.channel) THEN leads.channel ELSE leads.channel || ', ' || excluded.channel END`)
    .bind(b.id, now, now, channel, service, cleanText(b.name, 60), mobile, cleanText(b.place, 80), pick(b.lang, ["en", "hi", "hl"]), int(b.rent, 1e9), int(b.deposit, 1e9), int(b.nonref, 1e9), int(b.months, 60), cleanText(b.inc, 12), pick(b.area, ["city", "village"]),
      int(b.duty, 1e9), int(b.reg, 1e6), int(b.dhc, 1e6), int(b.fee, 1e6), int(b.total, 2e9)).run();
  await db.batch([db.prepare("DELETE FROM hits WHERE t < ?").bind(now - DAY), db.prepare("DELETE FROM sessions WHERE exp < ?").bind(now)]);
  return json({ ok: true });
}

const cookie = (v, age) => ({ "set-cookie": `__Host-mma=${v}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${age}` });
const token = req => /(?:^|;\s*)__Host-mma=([0-9a-f]{64})/.exec(req.headers.get("cookie") || "")?.[1];
async function signedIn(req, db) {
  const v = token(req); if (!v) return false;
  return !!(await db.prepare("SELECT 1 AS y FROM sessions WHERE h = ? AND exp > ?").bind(await sha(v), Date.now()).first());
}
async function start(db) {
  const v = rand(32);
  await db.prepare("INSERT INTO sessions (h, exp) VALUES (?, ?)").bind(await sha(v), Date.now() + SESSION).run();
  return json({ ok: true }, 200, cookie(v, SESSION / 1000));
}
// The browser turns the password into a slow 600,000-round key. Only a salted hash of that key is stored.
const isKey = k => typeof k === "string" && /^[0-9a-f]{64}$/.test(k);
const savePass = async (db, key) => { const s = rand(16); return put(db, "pass", s + ":" + await sha(s + key)); };

async function admin(req, db, path, who) {
  const m = req.method;
  if (path === "state" && m === "GET") return json({ salt: await get(db, "salt"), ready: !!(await get(db, "pass")), signedIn: await signedIn(req, db) });
  if (m !== "GET" && req.headers.get("origin") !== new URL(req.url).origin) return fail(403, "wrong origin");
  if (path === "login" && m === "POST") {
    const b = await body(req); if (!b || !isKey(b.key)) return fail(400, "bad request");
    if (await tooMany(db, "login:" + who, 8, 15 * MIN)) return fail(429, "too many");
    const [s, h] = (await get(db, "pass") || ":").split(":");
    if (!h || !same(await sha(s + b.key), h)) return fail(401, "wrong password");
    await db.prepare("DELETE FROM hits WHERE k = ?").bind("login:" + who).run();
    return start(db);
  }
  if (path === "setup" && m === "POST") {
    const b = await body(req); if (!b || !isKey(b.key) || typeof b.code !== "string") return fail(400, "bad request");
    if (await tooMany(db, "setup:" + who, 8, 15 * MIN)) return fail(429, "too many");
    const [exp, h] = (await get(db, "setup") || "0:").split(":");
    if (!h || Number(exp) < Date.now() || !same(await sha(b.code), h)) return fail(401, "link expired");
    const used = await db.prepare("DELETE FROM admin WHERE k = 'setup' AND v = ? RETURNING k").bind(exp + ":" + h).first();   // one use only
    if (!used) return fail(401, "link expired");
    await db.batch([await savePass(db, b.key), db.prepare("DELETE FROM sessions")]);
    return start(db);
  }
  if (!(await signedIn(req, db))) return fail(401, "sign in");
  if (path === "logout" && m === "POST") {
    await db.prepare("DELETE FROM sessions WHERE h = ?").bind(await sha(token(req))).run();
    return json({ ok: true }, 200, cookie("", 0));
  }
  if (path === "password" && m === "POST") {
    const b = await body(req); if (!b || !isKey(b.key) || !isKey(b.old)) return fail(400, "bad request");
    if (await tooMany(db, "login:" + who, 8, 15 * MIN)) return fail(429, "too many");
    const [s, h] = (await get(db, "pass")).split(":");
    if (!same(await sha(s + b.old), h)) return fail(401, "wrong password");
    await db.batch([await savePass(db, b.key), db.prepare("DELETE FROM sessions")]);
    return start(db);
  }
  if (path === "leads" && m === "GET") return json({ leads: (await db.prepare("SELECT * FROM leads ORDER BY created DESC LIMIT 20000").all()).results });
  const id = /^leads\/([0-9a-f]{32})$/.exec(path)?.[1];
  if (id && m === "PATCH") {
    const b = await body(req); if (!b) return fail(400, "bad request");
    const status = ["pending", "completed"].includes(b.status) ? b.status : null, note = typeof b.note === "string" ? cleanText(b.note, 500) : null;
    if (status === null && note === null) return fail(400, "bad request");
    const r = await db.prepare("UPDATE leads SET status = COALESCE(?, status), note = COALESCE(?, note), updated = ? WHERE id = ? RETURNING *").bind(status, note, Date.now(), id).first();
    return r ? json({ lead: r }) : fail(404, "not found");
  }
  if (id && m === "DELETE") { await db.prepare("DELETE FROM leads WHERE id = ?").bind(id).run(); return json({ ok: true }); }
  return fail(404, "not found");
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!u.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    try {
      const who = (await sha("mma" + (req.headers.get("cf-connecting-ip") || "local"))).slice(0, 24);
      if (u.pathname === "/api/leads") {
        const o = req.headers.get("origin"), ok = o === u.origin || ORIGINS.includes(o);
        const cors = ok ? { "access-control-allow-origin": o, vary: "Origin" } : {};
        if (req.method === "OPTIONS") return new Response(null, { status: ok ? 204 : 403, headers: { ...cors, "access-control-allow-methods": "POST", "access-control-allow-headers": "content-type", "access-control-max-age": "86400" } });
        if (req.method !== "POST") return fail(405, "not allowed");
        if (!ok) return fail(403, "wrong origin");
        const r = await addLead(req, env.DB, who); for (const [k, v] of Object.entries(cors)) r.headers.set(k, v);
        return r;
      }
      if (u.pathname.startsWith("/api/admin/")) return await admin(req, env.DB, u.pathname.slice(11), who);
      return fail(404, "not found");
    } catch (e) { console.error(e); return fail(500, "server error"); }
  }
};
