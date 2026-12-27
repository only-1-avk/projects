// Makes the finished site. No installs needed.
//   node build.js github        -> dist/github      sample on GitHub Pages
//   node build.js cloudflare    -> dist/cloudflare  site + private admin page + lead storage
// SITE_URL = public address, API = where leads are saved, INDEX=1 = allow Google (only for the final domain)
"use strict";
const fs = require("fs"), path = require("path");
const target = process.argv[2] || "github";
const TARGETS = {
  github: { url: "https://only-1-avk.github.io/projects/makemyaggrement/", api: "https://makemyaggrement.pages.dev" },
  cloudflare: { url: "https://makemyaggrement.pages.dev/", api: "" }
};
const conf = TARGETS[target]; if (!conf) throw new Error("unknown target " + target);
const SITE = process.env.SITE_URL || conf.url, API = process.env.API ?? conf.api, INDEX = process.env.INDEX === "1";
const src = path.join(__dirname, "site"), out = path.join(__dirname, "dist", target);
require("./site/config.js"); require("./site/i18n.js"); require("./site/guide-text.js");
const C = MMA_CONFIG, read = f => fs.readFileSync(path.join(src, f), "utf8").replace(/\r\n/g, "\n");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const LANGS = { en: { dir: "", tag: "en", og: "en_IN" }, hi: { dir: "hi/", tag: "hi", og: "hi_IN" }, hl: { dir: "hinglish/", tag: "hi-Latn", og: "en_IN" } };

fs.rmSync(out, { recursive: true, force: true });
const write = (f, s) => { const p = path.join(out, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, s); };
for (const f of ["app.js", "boot.js", "calc.js", "guide.js", "ui.js", "styles.css", "favicon.svg", "share.png"]) if (fs.existsSync(path.join(src, f))) fs.copyFileSync(path.join(src, f), (fs.mkdirSync(out, { recursive: true }), path.join(out, f)));
fs.cpSync(path.join(src, "fonts"), path.join(out, "fonts"), { recursive: true });
write("config.js", read("config.js").replace('api: "",', `api: ${JSON.stringify(API)},`));

const nav = (depth, l, page) => {
  const up = "../".repeat(depth), to = k => (up + LANGS[k].dir + page) || "./";
  return { up, attrs: `lang="${LANGS[l].tag}" data-lang="${l}" data-en="${to("en")}" data-hi="${to("hi")}" data-hl="${to("hl")}"${l === "en" && !page ? ' data-root="1"' : ""}` };
};
const fill = (html, T, G) => html
  .replace(/(<(\w+)[^>]*\sdata-t="(\w+)"[^>]*>)[^<]*(<\/\2>)/g, (_, a, _t, k, z) => { if (!(k in T)) throw new Error("no text " + k); return a.replace(/\sdata-t="\w+"/, "") + esc(T[k]) + z; })
  .replace(/(<(\w+)[^>]*\sdata-g="(\w+)"[^>]*>)[^<]*(<\/\2>)/g, (_, a, _t, k, z) => a.replace(/\sdata-g="\w+"/, "") + esc(G[k]) + z)
  .replace(/data-gp="(\w+)"/g, (_, k) => `placeholder="${esc(G[k])}"`)
  .replace(/data-label="(\w+)"([^>]*?)aria-label="[^"]*"/g, (_, k, mid) => `${mid.trim()} aria-label="${esc(T[k])}"`);
const seo = (l, page, title, desc) => {
  const abs = k => SITE + LANGS[k].dir + page;
  return `<title>${esc(title)} | ${C.brand}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="${INDEX ? "index, follow, max-image-preview:large" : "noindex"}">
<link rel="canonical" href="${abs(l)}">
${Object.keys(LANGS).map(k => `<link rel="alternate" hreflang="${LANGS[k].tag}" href="${abs(k)}">`).join("\n")}
<link rel="alternate" hreflang="x-default" href="${abs("en")}">
<meta property="og:type" content="website"><meta property="og:site_name" content="${C.brand}"><meta property="og:locale" content="${LANGS[l].og}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${abs(l)}">
<meta property="og:image" content="${SITE}share.png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`;
};
const ld = o => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": o }).replace(/</g, "\\u003c")}</script>`;
const faq = (l, qs) => ({ "@type": "FAQPage", inLanguage: LANGS[l].tag, mainEntity: qs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
const depthFix = (html, up) => html.replace(/(src|href)="(?!https?:|#|\/|\.\.?\/|data:|tel:|mailto:)([\w./-]+)"/g, (m, a, u) => /\.(js|css|svg|png|woff2)$/.test(u) ? `${a}="${up}${u}"` : m);

const home = read("index.html"), guide = read("guide.html"), pages = [];
const between = (s, a, b) => s.slice(s.indexOf(a), s.indexOf(b) + b.length);
for (const [l, L] of Object.entries(LANGS)) {
  const T = MMA_TEXT[l], G = MMA_GUIDE_UI[l], p = C.phone.slice(-10), tel = `href="tel:+${C.phone}">${esc(T.call)} +91 ${p.slice(0, 5)} ${p.slice(5)}</a>`;
  write(L.dir + "text.js", `globalThis.MMA_TEXT = ${JSON.stringify(T)};\nglobalThis.MMA_MESSAGE = ${JSON.stringify(MMA_MESSAGE[l === "en" ? "en" : "hl"])};\n`);

  let n = nav(L.dir ? 1 : 0, l, ""), langPrefix = L.dir ? "" : "";
  const biz = { "@type": "ProfessionalService", "@id": SITE + "#business", name: C.brand, url: SITE, telephone: "+" + C.phone, image: SITE + "share.png", description: MMA_TEXT.en.desc,
    areaServed: { "@type": "State", name: "Maharashtra" }, availableLanguage: ["en", "hi"],
    hasOfferCatalog: { "@type": "OfferCatalog", name: "Agreement services", itemListElement: C.services.filter(s => s.calc).map(s => ({ "@type": "Offer", price: s.fee, priceCurrency: "INR", description: "Service charge. Government charges are extra.", itemOffered: { "@type": "Service", name: MMA_MESSAGE.en.services[s.id] } })) } };
  let h = home.replace(/<html[^>]*>/, `<html ${n.attrs}>`).replace("<!--SEO-->", seo(l, "", T.title, T.desc))
    .replace("<!--JSONLD-->", ld([biz, { "@type": "WebSite", name: C.brand, url: SITE, inLanguage: L.tag }, faq(l, [1, 2, 3, 4, 5].map(i => [T["q" + i], T["a" + i]]))]))
    .replace(/<a class="btn big" id="tel" href="#top"><\/a>/, `<a class="btn big" id="tel" ${tel}`)
    .replace('<ol id="steplist"></ol>', `<ol id="steplist">${[1, 2, 3, 4, 5].map(i => `<li><b>${esc(T["st" + i])}</b><p>${esc(T[`st${i}p`])}</p></li>`).join("")}</ol>`)
    .replace('<div id="faqlist"></div>', `<div id="faqlist">${[1, 2, 3, 4, 5].map(i => `<details><summary>${esc(T["q" + i])}</summary><p>${esc(T["a" + i])}</p></details>`).join("")}</div>`)
    .replace(/data-href="guide" /g, "").replace(/\?v=\w+/g, "");
  h = depthFix(fill(h, T, G), n.up).replace(`src="${n.up}text.js"`, 'src="text.js"');
  if (/data-t=|<!--(SEO|JSONLD)/.test(h)) throw new Error("template not filled: " + h.match(/.{40}(data-t=|<!--[A-Z]+).{40}/)[0]);
  write(L.dir + "index.html", h); pages.push(["", l]);

  n = nav(L.dir ? 2 : 1, l, "guide/");
  const header = between(home, "<header>", "</header>").replace(/<nav[\s\S]*<\/nav>/, `<nav aria-label="Page"><a href="../">${esc(G.home)}</a><a href="../#cost">${esc(G.cost)}</a></nav>`).replace('href="#top"', 'href="../"');
  const footer = between(home, "<footer>", "</footer>").replace(/<a class="btn big" id="tel" href="#top"><\/a>/, `<a class="btn big" id="tel" ${tel}`);
  const headBase = between(home, '<meta charset="utf-8">', '<script src="boot.js"></script>').replace("<!--SEO-->", seo(l, "guide/", G.title, G.desc));
  const wa = `https://wa.me/${C.phone}?text=${encodeURIComponent(G.askmsg)}`;
  const items = MMA_GUIDE.map(g => `<section class="group" id="${g.id}"><h2>${esc(g.h[l])}</h2>${g.items.map(([id, en, hi, hl]) => { const [q, a] = { en, hi, hl }[l]; return `<article class="qa" id="${id}"><h3>${esc(q)}</h3><p>${esc(a)}</p><button class="say" type="button" hidden>${esc(T.listen)}</button></article>`; }).join("")}</section>`).join("\n    ");
  const toc = `<aside class="toc"><nav aria-label="Guide">${MMA_GUIDE.map(g => `<a href="#${g.id}">${esc(g.h[l])}</a>`).join("")}</nav><a class="btn" href="../#cost">${esc(G.cost)}</a><a class="btn wa" href="${wa}" target="_blank" rel="noopener noreferrer">${esc(G.ask)}</a></aside>`;
  let s = guide.replace(/<html[^>]*>/, `<html ${n.attrs}>`).replace("<!--HEAD-->", headBase).replace("<!--HEADER-->", header).replace("<!--FOOTER-->", footer).replace("<!--TOC-->", toc).replace("<!--ITEMS-->", items)
    .replace("</main>", "</main>\n" + ld([faq(l, MMA_GUIDE.flatMap(g => g.items.map(i => ({ en: i[1], hi: i[2], hl: i[3] })[l]))), { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: C.brand, item: SITE + L.dir }, { "@type": "ListItem", position: 2, name: G.h1, item: SITE + L.dir + "guide/" }] }]));
  s = depthFix(fill(s, T, G), n.up).replace(`src="${n.up}text.js"`, 'src="../text.js"');
  if (/data-[tg]p?=|<!--[A-Z]+-->/.test(s)) throw new Error("guide not filled");
  write(L.dir + "guide/index.html", s); pages.push(["guide/", l]);
}
for (const f of fs.readdirSync(out, { recursive: true })) if (String(f).endsWith("index.html")) {
  const p = path.join(out, f); fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace("connect-src 'none'", `connect-src ${API ? "'self' " + API : "'self'"}`));
}
const day = "2026-12-27";
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${pages.map(([pg, l]) => `<url><loc>${SITE + LANGS[l].dir + pg}</loc><lastmod>${day}</lastmod>${Object.keys(LANGS).map(k => `<xhtml:link rel="alternate" hreflang="${LANGS[k].tag}" href="${SITE + LANGS[k].dir + pg}"/>`).join("")}</url>`).join("\n")}\n</urlset>\n`);
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}sitemap.xml\n`);

if (target === "cloudflare") {
  // Without this file every wrong address would show the home page, which search engines treat as an error.
  write("404.html", `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | ${C.brand}</title><link rel="stylesheet" href="/styles.css"></head><body><main class="wrap"><section><h1>Page not found</h1><p>यह पेज नहीं मिला।</p><a class="out" href="/">Go to the home page</a></section></main></body></html>\n`);
  fs.cpSync(path.join(__dirname, "admin"), path.join(out, "admin"), { recursive: true });
  const sec = ["X-Content-Type-Options: nosniff", "X-Frame-Options: DENY", "Referrer-Policy: strict-origin-when-cross-origin", "Permissions-Policy: camera=(), microphone=(), geolocation=()", "Strict-Transport-Security: max-age=31536000"];
  write("_headers", `/*\n${sec.map(x => "  " + x).join("\n")}\n/admin/*\n  X-Robots-Tag: noindex, nofollow\n  Cache-Control: no-store\n`);
  write("_routes.json", JSON.stringify({ version: 1, include: ["/api/*"], exclude: [] }));
  fs.copyFileSync(path.join(__dirname, "server", "worker.js"), path.join(out, "_worker.js"));
}
console.log(`${target}: ${pages.length} pages, ${INDEX ? "open to Google" : "hidden from Google"}, ${SITE}`);
