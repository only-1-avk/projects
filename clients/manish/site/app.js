(() => {
  "use strict";
  const C = MMA_CONFIG, { quote, inr, leadMessage, links, parseAmount } = MMA;
  const $ = id => document.getElementById(id), root = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem("mma." + k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem("mma." + k, v); } catch { /* private mode: just do not save */ } }
  };
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
  const radio = n => document.querySelector(`input[name=${n}]:checked`).value;
  const isApple = /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent);
  let lang = root.dataset.lang || "en", stamped = false;
  const t = (k, v = {}) => MMA_TEXT[lang][k].replace(/\{(\w+)\}/g, (_, x) => v[x]);

  /* ---------- drawing: guilloche line work, as on stamp paper ---------- */
  function drawLines() {
    const ns = "http://www.w3.org/2000/svg";
    const path = d => { const p = document.createElementNS(ns, "path"); p.setAttribute("d", d); return p; };
    for (let i = 0; i < 16; i++) {
      let d = "";
      for (let a = 0; a <= 360; a += 1.5) {
        const r = a * Math.PI / 180, R = 330 + 95 * Math.sin(12 * r + i * Math.PI / 8) + 45 * Math.cos(5 * r);
        d += `${a ? "L" : "M"}${(R * Math.cos(r)).toFixed(1)} ${(R * Math.sin(r)).toFixed(1)}`;
      }
      $("guilloche").append(path(d + "Z"));
    }
    for (let i = 0; i < 9; i++) {
      let d = "";
      for (let x = 0; x <= 600; x += 4) d += `${x ? "L" : "M"}${x} ${(23 + 20 * Math.sin(x / 24 + i * Math.PI / 4.5) * Math.cos(x / 95)).toFixed(1)}`;
      $("paperband").append(path(d));
    }
  }

  /* ---------- fixed lists ---------- */
  function buildLists() {
    const svc = $("services"), chosen = svc.querySelector(":checked")?.value || "home";
    svc.replaceChildren(...C.services.map(s => {
      const l = el("label"), i = el("input"); i.type = "radio"; i.name = "service"; i.value = s.id; i.checked = s.id === chosen;
      l.append(i, el("b", t("s_" + s.id)), el("span", s.calc ? t("s_rate", { n: inr(s.fee) }) : t("s_call")));
      return l;
    }));
    $("steplist").replaceChildren(...[1, 2, 3, 4, 5].map(n => { const li = el("li"); li.append(el("b", t("st" + n)), el("p", t(`st${n}p`))); return li; }));
    const ticks = new Set((store.get("docs") || "").split(","));
    $("doclist").replaceChildren(...[["d_owner", "d1", "d2", "d3"], ["d_tenant", "d1", "d2"], ["d_wit", "d4", "d5"]].map(([h, ...items]) => {
      const box = el("div"); box.append(el("h3", t(h)));
      for (const k of items) {
        const l = el("label"), i = el("input"); i.type = "checkbox"; i.id = `${h}-${k}`; i.checked = ticks.has(i.id);
        i.addEventListener("change", () => store.set("docs", [...document.querySelectorAll("#doclist :checked")].map(x => x.id).join(",")));
        l.append(i, el("span", t(k))); box.append(l);
      }
      return box;
    }));
    const open = [...document.querySelectorAll("#faqlist details")].map(d => d.open);
    $("faqlist").replaceChildren(...[1, 2, 3, 4, 5].map(n => { const d = el("details"); d.open = !!open[n - 1]; d.append(el("summary", t("q" + n)), el("p", t("a" + n))); return d; }));
  }

  /* ---------- reading and checking the form ---------- */
  function read() {
    const err = {}, months = /^\d{1,2}$/.test($("months").value.trim()) ? Number($("months").value) : NaN;
    const q = { rent: parseAmount($("rent").value), deposit: parseAmount($("deposit").value), nonRefundable: parseAmount($("nonref").value), months, area: radio("area") };
    if (!(q.rent > 0)) err.rent = "e_rent";
    if (Number.isNaN(q.deposit)) err.deposit = "e_amount";
    if (Number.isNaN(q.nonRefundable)) err.nonref = "e_amount";
    if (!(months >= 1 && months <= 60)) err.months = "e_months";
    const type = radio("inctype"), raw = $("inc").value.replace(/[,\s]/g, "");
    if (raw && months > 12) {
      const v = (type === "percent" ? /^\d{1,3}(\.\d{1,2})?$/ : /^\d{1,7}$/).test(raw) ? Number(raw) : NaN;
      if (Number.isNaN(v) || (type === "percent" && v > 100)) err.inc = "e_inc"; else q.inc = { type, value: v };
    }
    const m = $("mobile").value.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
    if (m && !/^[6-9]\d{9}$/.test(m)) err.mobile = "e_mobile";
    const clean = s => s.replace(/\s+/g, " ").trim();
    return { q, err, name: clean($("name").value), mobile: m, place: clean($("place").value) };
  }
  const touched = new Set();
  function showErrors(err) {
    for (const id of ["rent", "deposit", "nonref", "months", "inc", "mobile"]) {
      const on = err[id] && touched.has(id), msg = on ? t(err[id]) : "";
      if ($(id + "-e").textContent !== msg) $(id + "-e").textContent = msg;
      $(id).setAttribute("aria-invalid", String(!!on));
    }
  }
  function lead() {
    const s = C.services.find(x => x.id === radio("service")), f = read();
    if (!s.calc) for (const k in f.err) if (k !== "mobile") delete f.err[k];
    const { mobile, ...calcErr } = f.err;
    const r = s.calc && !Object.keys(calcErr).length ? quote(f.q, C.fees, s.fee) : null;
    return { ...f, service: s.id, svc: s, r };
  }
  const message = l => leadMessage(l, MMA_MESSAGE[lang === "en" ? "en" : "hl"], new Date());

  /* ---------- showing the result ---------- */
  const row = (k, v, small) => { const d = el("div"), dt = el("dt", k); if (small) dt.append(el("small", small)); d.append(dt, el("dd", v)); return d; };
  function render() {
    const l = lead(), { r, q, svc } = l;
    showErrors(l.err);
    $("calcfields").hidden = !svc.calc;
    $("incfield").hidden = !(q.months > 12);
    for (const b of $("chips").children) b.setAttribute("aria-pressed", String(Number(b.dataset.m) === q.months));
    $("pservice").textContent = t("s_" + svc.id);

    const reg = q.area === "village" ? C.fees.registrationVillage : C.fees.registrationCity;
    const min = C.fees.dutyMin + reg + C.fees.handling + svc.fee, tot = $("total");
    $("rows").replaceChildren(...(svc.calc ? [
      row(t("r_duty"), r ? "₹" + inr(r.duty) : "—", r ? t("r_gov") : t("wait")),
      row(t("r_reg"), "₹" + inr(reg), t("r_gov")),
      row(t("r_dhc"), "₹" + inr(C.fees.handling), t("r_gov")),
      row(t("r_fee"), "₹" + inr(svc.fee))
    ] : [row(t("other_note"), "")]));
    tot.parentElement.hidden = !svc.calc;
    tot.replaceChildren(...(r ? ["₹" + inr(r.total)] : [el("small", t("from")), "₹" + inr(min)]));
    $("bartotal").textContent = svc.calc ? (r ? "₹" + inr(r.total) : `${t("from")} ₹${inr(min)}`) : t("s_call");
    $("half").textContent = r ? t("half", { n: inr(Math.ceil(r.total / 2)) }) : "";
    const grows = r && q.inc && q.inc.value > 0;
    $("sched").hidden = !grows;
    $("sched").replaceChildren(...(grows ? r.schedule.map(s => { const li = el("li"); li.append(el("span", t("year", { a: s.from, b: s.to })), el("span", t("per_month", { n: inr(s.rent) }))); return li; }) : []));

    const seal = $("seal"); seal.classList.toggle("on", !!r);
    if (r && !stamped) seal.classList.add("hit"); if (!r) seal.classList.remove("hit"); stamped = !!r;

    const fq = r ? q : { rent: 20000, deposit: 100000, nonRefundable: 0, months: 11, area: "city" }, fr = r || quote(fq, C.fees, 0);
    $("which").textContent = t(r ? "f_yours" : "f_example");
    $("formula").replaceChildren(row(t("f_rent"), "₹" + inr(fr.totalRent)), row(t("f_int", { n: fr.years }), "₹" + inr(fr.interest)),
      ...(fq.nonRefundable ? [row(t("f_non"), "₹" + inr(fq.nonRefundable))] : []), row(t("f_base"), "₹" + inr(fr.base)), row(t("f_duty"), "₹" + inr(fr.duty)));

    const ready = !svc.calc || r;
    $("previewbox").hidden = !ready;
    if (ready) { const m = message(l); $("preview").textContent = `${m.subject}\n\n${m.body}`; }
  }

  function setLang(next) {
    lang = next; root.lang = { en: "en", hi: "hi", hl: "hi-Latn" }[next]; root.dataset.lang = next; $("lang").value = next;
    for (const n of document.querySelectorAll("[data-t]")) n.textContent = t(n.dataset.t);
    for (const n of document.querySelectorAll("[data-label]")) n.setAttribute("aria-label", t(n.dataset.label));
    document.title = t("title");
    const p = C.phone.slice(-10), tel = $("tel"); tel.href = "tel:+" + C.phone; tel.textContent = `${t("call")} +91 ${p.slice(0, 5)} ${p.slice(5)}`;
    buildLists(); render();
  }
  const say = s => { $("status").textContent = s; clearTimeout(say.t); say.t = setTimeout(() => { $("status").textContent = ""; }, 4000); };

  /* ---------- sending ---------- */
  function prepare() {
    const l = lead(), bad = Object.keys(l.err);
    if (bad.length) {
      bad.forEach(b => touched.add(b)); render();
      const first = $(bad[0]), box = first.closest("details"); if (box) box.open = true;
      first.scrollIntoView({ block: "center" }); first.focus({ preventScroll: true });
      return null;
    }
    return message(l);
  }
  for (const [id, key] of [["wa", "whatsapp"], ["mail", "email"], ["sms", "sms"], ["gmail", "gmail"]]) {
    $(id).addEventListener("click", e => { const m = prepare(); if (!m) { e.preventDefault(); return; } $(id).href = links(m, C, isApple)[key]; });
  }
  async function copyText(s, done) {
    try { await navigator.clipboard.writeText(s); say(done); }
    catch { $("previewbox").open = true; getSelection().selectAllChildren($("preview")); }
  }
  $("copy").addEventListener("click", () => { const m = prepare(); if (m) copyText(`${m.subject}\n\n${m.body}`, t("copied")); });
  $("print").addEventListener("click", () => { if (prepare()) print(); });

  // The shared link carries only the numbers, never the name or mobile.
  $("share").addEventListener("click", async () => {
    if (!prepare()) return;
    const l = lead(), p = new URLSearchParams({ s: l.service });
    if (l.r) {
      p.set("r", l.q.rent); p.set("d", l.q.deposit); p.set("m", l.q.months); p.set("a", l.q.area);
      if (l.q.nonRefundable) p.set("n", l.q.nonRefundable);
      if (l.q.inc) { p.set("i", l.q.inc.value); p.set("it", l.q.inc.type); }
    }
    const url = location.href.split("#")[0] + "#" + p;
    if (navigator.share) { try { await navigator.share({ title: document.title, url }); } catch { /* visitor closed the sheet */ } }
    else copyText(url, t("linkcopied"));
  });
  function loadShared() {
    if (!location.hash.includes("=")) return;
    const p = new URLSearchParams(location.hash.slice(1));
    const pick = (name, v) => { for (const i of document.querySelectorAll(`input[name=${name}]`)) if (i.value === v) i.checked = true; };
    pick("service", p.get("s")); pick("area", p.get("a")); pick("inctype", p.get("it"));
    for (const [k, id] of [["r", "rent"], ["d", "deposit"], ["n", "nonref"]]) if (/^\d{1,9}$/.test(p.get(k) || "")) $(id).value = inr(p.get(k));
    if (/^\d{1,2}$/.test(p.get("m") || "")) $("months").value = p.get("m");
    if (/^[\d.]{1,9}$/.test(p.get("i") || "")) $("inc").value = p.get("i");
    render();
  }

  /* ---------- events ---------- */
  $("form").addEventListener("submit", e => e.preventDefault());
  $("form").addEventListener("input", render);
  $("form").addEventListener("change", render);
  $("form").addEventListener("focusout", e => {
    if (!e.target.id || !e.target.value) return;
    touched.add(e.target.id);
    if (["rent", "deposit", "nonref"].includes(e.target.id)) { const n = parseAmount(e.target.value); if (!Number.isNaN(n)) e.target.value = inr(n); }
    render();
  });
  $("chips").addEventListener("click", e => { if (e.target.dataset.m) { $("months").value = e.target.dataset.m; render(); } });
  $("lang").addEventListener("change", e => { store.set("lang", e.target.value); setLang(e.target.value); });
  $("theme").addEventListener("click", () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark"; store.set("theme", root.dataset.theme);
  });
  $("barsend").addEventListener("click", () => { if (prepare()) $("send").scrollIntoView({ block: "center" }); });
  new IntersectionObserver(([x]) => $("bar").classList.toggle("off", x.isIntersecting)).observe($("send"));
  addEventListener("hashchange", loadShared);

  /* ---------- start ---------- */
  $("brand").textContent = C.brand; $("sample").hidden = !C.sample; $("mailnote").hidden = !!C.email;
  drawLines(); setLang(lang); loadShared();
  if (!store.get("lang")) {
    const w = $("welcome");
    w.addEventListener("click", e => { const b = e.target.closest("[data-l]"); if (b) { setLang(b.dataset.l); w.close(); } });
    w.addEventListener("close", () => store.set("lang", lang));
    w.showModal();
  }
})();
