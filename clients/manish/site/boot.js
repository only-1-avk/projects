// Runs before first paint so the saved theme, text size and language never flash.
(() => {
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const t = get("mma.theme"), l = get("mma.lang"), d = document.documentElement;
  if (t === "dark" || t === "light") d.dataset.theme = t;
  if (get("mma.big") === "1") d.dataset.big = "1";
  // A returning visitor who opens the plain address goes to the language they chose before.
  if (d.dataset.root && (l === "hi" || l === "hl")) location.replace(d.dataset[l] + location.hash);
})();
