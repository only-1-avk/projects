"""Build a static dashboard.html from news.db. Open the file in any browser.

    python generate_dashboard.py
"""
import json
from pathlib import Path

from db import get_conn
from taxonomy import CATEGORIES

HERE = Path(__file__).parent
OUT_FILE = HERE / "dashboard.html"

TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>News Radar</title>
<script src="https://cdn.plot.ly/plotly-2.35.2.min.js"></script>
<style>
  :root { color-scheme: dark; }
  body { font-family: system-ui, sans-serif; background:#0f1115; color:#e6e6e6; margin:0; }
  header { padding:14px 20px; border-bottom:1px solid #2a2e37; display:flex; gap:16px; align-items:center; flex-wrap:wrap; }
  header h1 { font-size:18px; margin:0; }
  select, input { background:#1b1e26; color:#e6e6e6; border:1px solid #2a2e37; border-radius:6px; padding:6px 10px; }
  button { background:#1b1e26; color:#e6e6e6; border:1px solid #2a2e37; border-radius:6px; padding:6px 10px; cursor:pointer; font-size:12px; }
  button:hover { background:#24283a; }
  main { display:grid; grid-template-columns: 230px 1fr 1fr; gap:0; height: calc(100vh - 56px); }
  #sidebar { border-right:1px solid #2a2e37; overflow-y:auto; padding:10px; font-size:13px; }
  #map { border-right:1px solid #2a2e37; }
  #feed { overflow-y:auto; padding:12px 16px; }

  .cat-group { margin-bottom:4px; }
  .cat-row { display:flex; justify-content:space-between; align-items:center; padding:6px 8px; border-radius:6px; cursor:pointer; }
  .cat-row:hover { background:#1b1e26; }
  .cat-row.active { background:#24304a; color:#8ab4f8; }
  .cat-row .count { color:#7a8090; font-size:11px; }
  .subcat-row { display:flex; justify-content:space-between; padding:4px 8px 4px 20px; border-radius:6px; cursor:pointer; font-size:12px; color:#b7bcc6; }
  .subcat-row:hover { background:#1b1e26; }
  .subcat-row.active { background:#24304a; color:#8ab4f8; }
  .subcat-row .count { color:#7a8090; font-size:11px; }

  .card { border:1px solid #2a2e37; border-radius:8px; padding:12px 14px; margin-bottom:10px; background:#161922; }
  .card.alarming { border-color:#7a2323; background:#1f1317; box-shadow: 0 0 0 1px #7a2323 inset; }
  .alert-tag { display:inline-block; background:#7a2323; color:#ffd6d6; font-size:11px; font-weight:700;
               border-radius:4px; padding:2px 6px; margin-right:6px; letter-spacing:0.03em; }
  .card h3 { margin:0 0 6px 0; font-size:15px; display:inline; }
  .card a { color:#8ab4f8; text-decoration:none; }
  .meta { font-size:12px; color:#9aa0ac; display:flex; gap:10px; flex-wrap:wrap; margin-top:6px; }
  .pill { border-radius:999px; padding:2px 8px; font-size:11px; font-weight:600; }
  .u5,.i5 { background:#5c1a1a; color:#ff8f8f; }
  .u4,.i4 { background:#5c3a1a; color:#ffb870; }
  .u3,.i3 { background:#5c5319; color:#ffe070; }
  .u2,.i2,.u1,.i1 { background:#1f3a24; color:#8fdc9f; }
  .unclassified { opacity:0.55; }
  @media (max-width: 1100px) { main { grid-template-columns: 1fr; height:auto; } #sidebar, #map { height:360px; } }
</style>
</head>
<body>
<header>
  <h1>News Radar</h1>
  <select id="countryFilter"><option value="">All countries</option></select>
  <label><input type="checkbox" id="onlyClassified"> Only classified</label>
  <label><input type="checkbox" id="onlyAlarming"> Only alarming (urgency 4-5)</label>
  <button id="clearFilters">Clear filters</button>
  <span id="count" style="margin-left:auto;color:#9aa0ac;font-size:13px;"></span>
</header>
<main>
  <div id="sidebar"></div>
  <div id="map"></div>
  <div id="feed"></div>
</main>
<script>
const ARTICLES = __DATA__;
const TAXONOMY = __TAXONOMY__;
let activeCategory = null;
let activeSubcategory = null;
let activeCountry = null;

function impactByCountry(data) {
  const agg = {};
  data.forEach(a => {
    if (!a.country) return;
    agg[a.country] = (agg[a.country] || 0) + (a.impact || 0);
  });
  return agg;
}

function drawMap(data) {
  const agg = impactByCountry(data);
  const countries = Object.keys(agg);
  const values = countries.map(c => agg[c]);
  const trace = {
    type: 'choropleth',
    locationmode: 'country names',
    locations: countries,
    z: values,
    colorscale: [[0,'#1f3a24'],[0.5,'#ffe070'],[1,'#ff4d4d']],
    marker: { line: { color: '#0f1115', width: 0.5 } },
    colorbar: { title: 'Impact', tickfont: {color:'#e6e6e6'}, titlefont:{color:'#e6e6e6'} }
  };
  const layout = {
    geo: { scope:'world', bgcolor:'#0f1115', showframe:false, showcoastlines:true, coastlinecolor:'#3a3f4b',
           projection:{type:'natural earth'},
           lakecolor:'#0f1115', landcolor:'#3a3f4b', oceancolor:'#0f1115', fitbounds:false },
    paper_bgcolor:'#0f1115', margin:{t:0,b:0,l:0,r:0}
  };
  const mapDiv = document.getElementById('map');
  layout.width = mapDiv.clientWidth;
  layout.height = mapDiv.clientHeight;
  Plotly.newPlot('map', [trace], layout, {displayModeBar:false, responsive:true}).then(() => {
    requestAnimationFrame(() => Plotly.Plots.resize(mapDiv));
    mapDiv.on('plotly_click', (evt) => {
      const point = evt.points && evt.points[0];
      if (!point) return;
      const clicked = point.location;
      activeCountry = (activeCountry === clicked) ? null : clicked;
      document.getElementById('countryFilter').value = activeCountry || '';
      applyFilters();
    });
  });
}
window.addEventListener('resize', () => {
  const mapDiv = document.getElementById('map');
  if (mapDiv && mapDiv.data) Plotly.Plots.resize(mapDiv);
});

function pillClass(prefix, n) { return n ? (prefix + n) : ''; }

function renderFeed(data) {
  const feed = document.getElementById('feed');
  feed.innerHTML = '';
  data.sort((a,b) => (b.urgency||0) + (b.impact||0) - ((a.urgency||0) + (a.impact||0)));
  document.getElementById('count').textContent = data.length + ' articles';
  data.forEach(a => {
    const alarming = (a.urgency || 0) >= 4;
    const div = document.createElement('div');
    div.className = 'card' + (a.classified_at ? '' : ' unclassified') + (alarming ? ' alarming' : '');
    div.innerHTML = `
      ${alarming ? '<span class="alert-tag">ALERT</span>' : ''}
      <h3><a href="${a.url}" target="_blank" rel="noopener">${a.title}</a></h3>
      <div class="meta">
        <span>${a.source}</span>
        ${a.category ? `<span class="pill">${a.category}${a.subcategory ? ' / ' + a.subcategory : ''}</span>` : ''}
        ${a.country ? `<span>${a.country}</span>` : ''}
        ${a.urgency ? `<span class="pill ${pillClass('u', a.urgency)}">Urgency ${a.urgency}</span>` : ''}
        ${a.impact ? `<span class="pill ${pillClass('i', a.impact)}">Impact ${a.impact}</span>` : ''}
      </div>
      ${a.opportunity_note ? `<div class="meta" style="margin-top:6px;color:#bcd5ff;">${a.opportunity_note}</div>` : ''}
    `;
    feed.appendChild(div);
  });
}

function countBy(data, category, subcategory) {
  return data.filter(a =>
    (!category || a.category === category) &&
    (!subcategory || a.subcategory === subcategory)
  ).length;
}

function renderSidebar(data) {
  const sidebar = document.getElementById('sidebar');
  sidebar.innerHTML = '';
  Object.keys(TAXONOMY).sort().forEach(cat => {
    const catCount = countBy(data, cat, null);
    const group = document.createElement('div');
    group.className = 'cat-group';

    const row = document.createElement('div');
    row.className = 'cat-row' + (activeCategory === cat ? ' active' : '');
    row.innerHTML = `<span>${cat}</span><span class="count">${catCount}</span>`;
    row.addEventListener('click', () => {
      if (activeCategory === cat) { activeCategory = null; activeSubcategory = null; }
      else { activeCategory = cat; activeSubcategory = null; }
      applyFilters();
    });
    group.appendChild(row);

    if (activeCategory === cat) {
      TAXONOMY[cat].forEach(sub => {
        const subCount = countBy(data, cat, sub);
        if (subCount === 0) return;
        const subRow = document.createElement('div');
        subRow.className = 'subcat-row' + (activeSubcategory === sub ? ' active' : '');
        subRow.innerHTML = `<span>${sub}</span><span class="count">${subCount}</span>`;
        subRow.addEventListener('click', (e) => {
          e.stopPropagation();
          activeSubcategory = (activeSubcategory === sub) ? null : sub;
          applyFilters();
        });
        group.appendChild(subRow);
      });
    }
    sidebar.appendChild(group);
  });
}

function populateCountryFilter(data) {
  const countrySel = document.getElementById('countryFilter');
  const current = countrySel.value;
  countrySel.innerHTML = '<option value="">All countries</option>';
  const countries = [...new Set(data.map(a => a.country).filter(Boolean))].sort();
  countries.forEach(c => { const o = document.createElement('option'); o.value=c; o.textContent=c; countrySel.appendChild(o); });
  countrySel.value = current;
}

function applyFilters() {
  activeCountry = document.getElementById('countryFilter').value || null;
  const onlyClassified = document.getElementById('onlyClassified').checked;
  const onlyAlarming = document.getElementById('onlyAlarming').checked;
  let data = ARTICLES.filter(a =>
    (!activeCategory || a.category === activeCategory) &&
    (!activeSubcategory || a.subcategory === activeSubcategory) &&
    (!activeCountry || a.country === activeCountry) &&
    (!onlyClassified || a.classified_at) &&
    (!onlyAlarming || (a.urgency || 0) >= 4)
  );
  renderFeed(data);
  drawMap(data);
  renderSidebar(ARTICLES.filter(a => (!onlyClassified || a.classified_at) && (!onlyAlarming || (a.urgency||0) >= 4)));
  if (!document.getElementById('countryFilter').dataset.populated) {
    populateCountryFilter(ARTICLES);
    document.getElementById('countryFilter').dataset.populated = '1';
  }
}

document.getElementById('clearFilters').addEventListener('click', () => {
  activeCategory = null; activeSubcategory = null; activeCountry = null;
  document.getElementById('countryFilter').value = '';
  document.getElementById('onlyClassified').checked = false;
  document.getElementById('onlyAlarming').checked = false;
  applyFilters();
});

applyFilters();
['countryFilter','onlyClassified','onlyAlarming'].forEach(id =>
  document.getElementById(id).addEventListener('change', applyFilters));
</script>
</body>
</html>
"""


def main():
    conn = get_conn()
    rows = conn.execute(
        """SELECT source, title, url, summary, published_at, category, subcategory,
                  urgency, impact, country, opportunity_note, classified_at
           FROM articles ORDER BY id DESC"""
    ).fetchall()
    conn.close()

    cols = ["source", "title", "url", "summary", "published_at", "category", "subcategory",
            "urgency", "impact", "country", "opportunity_note", "classified_at"]
    data = [dict(zip(cols, row)) for row in rows]

    html = TEMPLATE.replace("__DATA__", json.dumps(data)).replace("__TAXONOMY__", json.dumps(CATEGORIES))
    OUT_FILE.write_text(html, encoding="utf-8")
    print(f"Wrote {OUT_FILE} with {len(data)} articles.")


if __name__ == "__main__":
    main()
