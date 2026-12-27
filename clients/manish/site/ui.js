// Shared by the home page and the help guide: language, theme, text size, read aloud, saving a lead.
globalThis.MMA_UI = (() => {
  "use strict";
  const C = MMA_CONFIG, $ = id => document.getElementById(id), root = document.documentElement, lang = root.dataset.lang;
  const store = {
    get(k) { try { return localStorage.getItem("mma." + k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem("mma." + k, v); } catch { /* private mode: just do not save */ } }
  };
  const t = (k, v = {}) => MMA_TEXT[k].replace(/\{(\w+)\}/g, (_, x) => v[x]);
  const say = (s, ms = 4000) => { $("status").textContent = s; clearTimeout(say.t); if (ms) say.t = setTimeout(() => { $("status").textContent = ""; }, ms); };

  async function saveLead(data, channel) {
    try {
      const r = await fetch(C.api + "/api/leads", { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, channel }) });
      return r.ok;
    } catch { return false; }
  }

  // Reads text aloud with the phone's own voice. The button stays hidden when the phone has no suitable voice.
  function speaker(...buttons) {
    if (!("speechSynthesis" in window)) return () => {};
    const synth = speechSynthesis, want = lang === "hi" ? "hi" : "en";
    const voice = () => { const v = synth.getVoices().filter(x => x.lang.toLowerCase().startsWith(want)); return v.find(x => /in$/i.test(x.lang)) || v[0]; };
    const show = () => { if (voice()) for (const b of buttons) b.hidden = false; };
    show(); synth.addEventListener?.("voiceschanged", show);
    let active = null;
    const reset = () => { if (active) active.textContent = t("listen"); active = null; };
    addEventListener("pagehide", () => synth.cancel());
    return (text, b = buttons[0]) => {
      const same = active === b; synth.cancel(); reset();
      if (same) return;
      const u = new SpeechSynthesisUtterance(text); u.voice = voice(); u.lang = u.voice.lang; u.rate = .92;
      u.onend = u.onerror = () => { if (active === b) reset(); };
      active = b; b.textContent = t("stop"); synth.speak(u);
    };
  }

  // Line work as on stamp paper.
  const line = (box, d) => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); box.append(p); };
  for (let i = 0; i < 16; i++) {
    let d = "";
    for (let a = 0; a <= 360; a += 1.5) {
      const r = a * Math.PI / 180, R = 330 + 95 * Math.sin(12 * r + i * Math.PI / 8) + 45 * Math.cos(5 * r);
      d += `${a ? "L" : "M"}${(R * Math.cos(r)).toFixed(1)} ${(R * Math.sin(r)).toFixed(1)}`;
    }
    line($("guilloche"), d + "Z");
  }
  if ($("paperband")) for (let i = 0; i < 9; i++) {
    let d = "";
    for (let x = 0; x <= 600; x += 4) d += `${x ? "L" : "M"}${x} ${(23 + 20 * Math.sin(x / 24 + i * Math.PI / 4.5) * Math.cos(x / 95)).toFixed(1)}`;
    line($("paperband"), d);
  }

  const go = l => { store.set("lang", l); if (l !== lang) location.href = root.dataset[l] + location.hash; };
  $("lang").value = lang;
  $("lang").addEventListener("change", e => go(e.target.value));
  $("theme").addEventListener("click", () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark"; store.set("theme", root.dataset.theme);
  });
  const big = on => { if (on) root.dataset.big = "1"; else delete root.dataset.big; $("big").setAttribute("aria-pressed", String(on)); };
  big(!!root.dataset.big);
  $("big").addEventListener("click", () => { big(!root.dataset.big); store.set("big", root.dataset.big ? "1" : "0"); });
  $("sample").hidden = !C.sample;

  const w = $("welcome");
  if (w && root.dataset.root && !store.get("lang")) {
    w.addEventListener("click", e => { const b = e.target.closest("[data-l]"); if (b) { w.close(); go(b.dataset.l); } });
    w.addEventListener("close", () => { if (!store.get("lang")) store.set("lang", lang); });
    w.showModal();
  }
  return { $, store, lang, t, say, saveLead, speaker };
})();
