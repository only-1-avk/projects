(() => {
  "use strict";
  const { $ } = MMA_UI, items = [...document.querySelectorAll(".qa")], norm = s => s.toLowerCase().normalize("NFC");
  const text = new Map(items.map(i => [i, norm(i.textContent)]));
  $("q").addEventListener("input", () => {
    const words = norm($("q").value).split(/\s+/).filter(Boolean);
    let n = 0;
    for (const i of items) { const hit = words.every(w => text.get(i).includes(w)); i.hidden = !hit; if (hit) n++; }
    for (const g of document.querySelectorAll(".group")) g.hidden = !g.querySelector(".qa:not([hidden])");
    $("none").hidden = n > 0;
  });
  const buttons = [...document.querySelectorAll(".say")], speak = MMA_UI.speaker(...buttons);
  for (const b of buttons) b.addEventListener("click", () => { const q = b.closest(".qa"); speak(`${q.querySelector("h3").textContent} ${q.querySelector("p").textContent}`, b); });
})();
