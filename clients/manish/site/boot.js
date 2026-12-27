// Runs before first paint so the saved theme and language never flash.
(() => {
  const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const t = get("mma.theme"), l = get("mma.lang"), d = document.documentElement;
  if (t === "dark" || t === "light") d.dataset.theme = t;
  if (["en", "hi", "hl"].includes(l)) d.dataset.lang = l;
})();
