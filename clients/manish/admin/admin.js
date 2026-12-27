(() => {
  "use strict";
  const $ = id => document.getElementById(id), el = (t, s, c) => { const n = document.createElement(t); if (s != null) n.textContent = s; if (c) n.className = c; return n; };
  const inr = n => "₹" + Number(n).toLocaleString("en-IN");
  const SERVICE = { home: "Flat or house", shop: "Shop or office", room: "Room or PG", renew: "Renewal", other: "Something else" }, AREA = { city: "City", village: "Village" }, LANG = { en: "English", hi: "Hindi", hl: "Hinglish" }, HOW = { whatsapp: "WhatsApp", email: "Email", sms: "SMS", callback: "Call back" };
  const how = c => c.split(", ").map(x => HOW[x] || x).join(", ");
  const day = ms => new Date(ms + 19800000).toISOString().slice(0, 10);                       // date in India
  const when = ms => new Date(ms).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
  let salt = "", leads = [], status = "", code = "";

  async function api(path, method = "GET", data) {
    const r = await fetch("/api/admin/" + path, { method, headers: data ? { "content-type": "application/json" } : {}, body: data ? JSON.stringify(data) : undefined });
    const o = await r.json().catch(() => ({}));
    if (r.status === 401 && o.error === "sign in") gate();
    if (!r.ok) throw Object.assign(new Error(o.error || "failed"), { code: r.status });
    return o;
  }
  async function key(p) {
    const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(p.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
    const b = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 600000 }, k, 256);
    return Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, "0")).join("");
  }
  const why = e => e.code === 429 ? "Too many tries. Wait 15 minutes." : e.message === "wrong password" ? "Wrong password." : e.message === "link expired" ? "This setup link is used or expired. Ask for a new one." : "Could not connect. Try again.";
  const weak = (a, b) => a.length < 10 ? "Use 10 letters or more." : a !== b ? "The two passwords do not match." : "";

  function gate() {
    $("app").hidden = true; $("gate").hidden = false; leads = []; $("list").replaceChildren();
    const s = !!code; $("again").hidden = $("gatehelp").hidden = !s;
    $("gatetitle").textContent = s ? "Choose your password" : "Sign in to see leads"; $("go").textContent = s ? "Save and open leads" : "Sign in";
    $("pass").autocomplete = s ? "new-password" : "current-password"; $("pass").focus();
  }
  $("login").addEventListener("submit", async e => {
    e.preventDefault(); const p = $("pass").value; $("gateerr").textContent = "";
    if (code && weak(p, $("pass2").value)) { $("gateerr").textContent = weak(p, $("pass2").value); return; }
    $("go").disabled = true;
    try {
      const k = await key(p);
      if (code) { await api("setup", "POST", { code, key: k }); code = ""; } else await api("login", "POST", { key: k });
      $("login").reset(); $("pass").type = $("pass2").type = "password"; await open();
    } catch (x) { $("gateerr").textContent = why(x); }
    $("go").disabled = false;
  });
  $("showpass").addEventListener("change", e => { $("pass").type = $("pass2").type = e.target.checked ? "text" : "password"; });

  async function open() { $("gate").hidden = true; $("app").hidden = false; await load(); }
  async function load() {
    try { leads = (await api("leads")).leads; $("msg").textContent = ""; } catch (e) { if (e.code !== 401) $("msg").textContent = "Could not load the leads. Press Refresh."; return; }
    show();
  }

  function inRange() {
    const f = $("from").value, t = $("to").value, words = $("find").value.toLowerCase().split(/\s+/).filter(Boolean);
    return leads.filter(l => { const d = day(l.created), s = `${l.name} ${l.mobile} ${l.place} ${SERVICE[l.service]} ${l.note}`.toLowerCase(); return (!f || d >= f) && (!t || d <= t) && words.every(w => s.includes(w)); });
  }
  const shown = () => inRange().filter(l => !status || l.status === status);
  function show() {
    const base = inRange(), list = shown();
    for (const b of $("tabs").children) { b.setAttribute("aria-pressed", String(b.dataset.s === status)); b.querySelector("b").textContent = base.filter(l => !b.dataset.s || l.status === b.dataset.s).length; }
    $("excel").disabled = !list.length;
    $("list").replaceChildren(...(list.length ? list.map(card) : [el("p", leads.length ? "No leads match these filters." : "No leads yet. New requests from the website will appear here.", "empty")]));
  }
  function card(l) {
    const box = el("article", null, "lead" + (l.status === "completed" ? " done" : "")), who = el("div"), dl = el("dl"), act = el("div", null, "act");
    const tel = el("div", null, "tel"), a = el("a", "+91 " + l.mobile), w = el("a", "WhatsApp"); a.href = "tel:+91" + l.mobile; w.href = "https://wa.me/91" + l.mobile; w.target = "_blank"; w.rel = "noopener noreferrer"; tel.append(a, w);
    who.append(el("h2", l.name || "No name given"), el("p", when(l.created), "when"), tel, el("p", l.status === "completed" ? "Completed" : "Pending", "state"));
    const add = (k, v, c) => { if (v !== null && v !== "" && v !== undefined) dl.append(el("dt", k), el("dd", v, c)); };
    add("Service", SERVICE[l.service] || l.service); add("Area", [l.place, AREA[l.area]].filter(Boolean).join(", "));
    if (l.rent != null) { add("Rent", inr(l.rent) + " a month"); add("Deposit", inr(l.deposit)); if (l.nonref) add("Non-refundable", inr(l.nonref)); add("Period", l.months + " months"); if (l.inc) add("Yearly increase", l.inc);
      add("Government", `${inr(l.duty + l.reg + l.dhc)} (duty ${inr(l.duty)}, registration ${inr(l.reg)}, handling ${inr(l.dhc)})`); add("Our fee", inr(l.fee)); add("Total shown", inr(l.total), "sum"); }
    add("Came by", `${how(l.channel)}, ${LANG[l.lang] || ""}`);
    const n = el("input"); n.value = l.note; n.maxLength = 500; n.placeholder = "Write a note"; n.setAttribute("aria-label", "Note for " + (l.name || l.mobile));
    n.addEventListener("change", () => save(l, { note: n.value }, "Note saved."));
    const done = l.status === "completed", b = el("button", done ? "Mark pending" : "Mark completed", done ? "" : "main"), d = el("button", "Delete", "del"); b.type = d.type = "button";
    b.addEventListener("click", () => save(l, { status: done ? "pending" : "completed" }, done ? "Moved to pending." : "Marked completed."));
    d.addEventListener("click", async () => { if (!confirm(`Delete the lead from ${l.name || l.mobile}? This cannot be undone.`)) return; try { await api("leads/" + l.id, "DELETE"); leads = leads.filter(x => x !== l); $("msg").textContent = "Deleted."; show(); } catch { $("msg").textContent = "Could not delete. Try again."; } });
    const r = el("div", null, "row"); r.append(b, d); act.append(n, r); box.append(who, dl, act);
    return box;
  }
  async function save(l, change, ok) {
    try { Object.assign(l, (await api("leads/" + l.id, "PATCH", change)).lead); $("msg").textContent = ok; show(); } catch { $("msg").textContent = "Could not save. Try again."; }
  }

  $("excel").addEventListener("click", () => {
    const cols = [["Date and time (India)", 24], ["Status", 12], ["Name", 22], ["Mobile", 15], ["Service", 18], ["Area", 22], ["City or village", 14], ["Monthly rent", 14], ["Deposit", 14], ["Non-refundable", 15], ["Months", 9], ["Yearly increase", 15], ["Stamp duty", 12], ["Registration fee", 16], ["Document handling", 18], ["Our fee", 10], ["Total", 12], ["Came by", 20], ["Language", 11], ["Note", 40]];
    const rows = shown().map(l => [new Date(l.created), l.status === "completed" ? "Completed" : "Pending", l.name, l.mobile, SERVICE[l.service] || l.service, l.place, AREA[l.area], l.rent, l.deposit, l.nonref, l.months, l.inc, l.duty, l.reg, l.dhc, l.fee, l.total, how(l.channel), LANG[l.lang], l.note]);
    const u = URL.createObjectURL(new Blob([makeXlsx("Leads", cols, rows)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" })), a = el("a");
    a.href = u; a.download = `leads-${day(Date.now())}.xlsx`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 10000);
    $("msg").textContent = `Downloaded ${rows.length} lead${rows.length === 1 ? "" : "s"}.`;
  });
  $("tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { status = b.dataset.s; show(); } });
  for (const id of ["find", "from", "to"]) $(id).addEventListener("input", show);
  $("clear").addEventListener("click", () => { $("from").value = $("to").value = $("find").value = ""; status = ""; show(); });
  $("refresh").addEventListener("click", load);
  $("logout").addEventListener("click", async () => { try { await api("logout", "POST"); } catch { /* already out */ } gate(); });
  $("change").addEventListener("click", () => { $("pwform").reset(); $("pwerr").textContent = ""; $("pw").showModal(); });
  $("pwcancel").addEventListener("click", () => $("pw").close());
  $("pwform").addEventListener("submit", async e => {
    e.preventDefault(); const bad = weak($("new1").value, $("new2").value); $("pwerr").textContent = bad; if (bad) return;
    try { await api("password", "POST", { old: await key($("old").value), key: await key($("new1").value) }); $("pw").close(); $("msg").textContent = "Password changed. Other devices are signed out."; } catch (x) { $("pwerr").textContent = why(x); }
  });
  // New leads appear by themselves, but never while a note is being written.
  setInterval(() => { if (!document.hidden && !$("app").hidden && !document.activeElement?.closest(".lead")) load(); }, 60000);

  (async () => {
    const m = /^#setup=([\w-]{20,})$/.exec(location.hash); if (m) { code = m[1]; history.replaceState(null, "", location.pathname); }
    try { const s = await api("state"); salt = s.salt || ""; if (s.signedIn && !code) await open(); else gate(); } catch { gate(); $("gateerr").textContent = "Could not connect. Reload the page."; }
  })();
})();
