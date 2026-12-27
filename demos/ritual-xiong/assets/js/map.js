/* ══════════════════════════════════════════════════════════════
   舆图 · 礼分南北
   依赖：map-geo.js（window.MAP_GEO）、data.js（MAP / REGIONS）
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const stage = document.getElementById('mapStage');
  const svgBox = document.getElementById('mapSvg');
  const side = document.getElementById('mapSide');
  const regionsBox = document.getElementById('regions');
  if (!stage || !svgBox || !window.MAP_GEO || typeof MAP === 'undefined') return;

  const G = window.MAP_GEO;
  const ns = 'http://www.w3.org/2000/svg';

  /* ───── 投影 ───── */
  const mx = lon => (lon * Math.PI) / 180;
  const my = lat => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
  const P = (lon, lat) => [(mx(lon) - mx(G.lon0)) * G.k, (my(G.lat0) - my(lat)) * G.k];

  const ringPath = (pts, close = true) => {
    let d = '';
    pts.forEach((p, i) => {
      const [x, y] = P(p[0], p[1]);
      d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
    });
    return d + (close ? 'Z' : '');
  };
  const linePath = pts => ringPath(pts, false);

  /* Catmull-Rom → 三次贝塞尔，墨线更柔 */
  const smooth = (pts, close = false) => {
    const p = pts.map(q => P(q[0], q[1]));
    if (p.length < 3) return linePath(pts);
    const at = i => p[(i + p.length) % p.length];
    let d = `M${p[0][0].toFixed(1)},${p[0][1].toFixed(1)}`;
    const n = close ? p.length : p.length - 1;
    for (let i = 0; i < n; i++) {
      const p0 = close ? at(i - 1) : (p[i - 1] || p[i]);
      const p1 = p[i];
      const p2 = close ? at(i + 1) : p[i + 1];
      const p3 = close ? at(i + 2) : (p[i + 2] || p2);
      const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      d += `C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + (close ? 'Z' : '');
  };

  /* ───── 图面 ───── */
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${G.w} ${G.h}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', '中国舆图：辽、中原、西夏三大地域示意');

  const allProv = G.provinces.map(p => p.d).join('');
  const g = (cls, html) => {
    const el = document.createElementNS(ns, 'g');
    el.setAttribute('class', cls);
    el.innerHTML = html;
    return el;
  };

  svg.appendChild(g('geo-fill', `<path d="${allProv}"/>`));
  svg.appendChild(g('wash', `
    <path class="terr t-xia" data-r="xia" d="${smooth(MAP.washes.xia, true)}" tabindex="0" role="link" aria-label="西夏"><title>西夏</title></path>
    <path class="terr t-liao" data-r="liao" d="${smooth(MAP.washes.liao, true)}" tabindex="0" role="link" aria-label="辽朝"><title>辽朝</title></path>
    <path class="terr t-song" data-r="song" d="${smooth(MAP.washes.song, true)}" tabindex="0" role="link" aria-label="中原（北宋）"><title>中原（北宋）</title></path>
  `));
  svg.appendChild(g('water', `
    <path class="river r-huang" d="${smooth(MAP.huanghe)}"/>
    <path class="river r-chang" d="${smooth(MAP.changjiang)}"/>
  `));
  svg.appendChild(g('wall', `<path d="${smooth(MAP.wall)}"/>`));
  svg.appendChild(g('geo-line', `<path d="${allProv}"/>`));

  const cities = document.createElementNS(ns, 'g');
  cities.setAttribute('class', 'cities');
  const KEY = new Set(['上京临潢府', '南京析津府', '东京开封府', '西京大同府', '兴庆府']);
  MAP.cities.forEach(c => {
    const [x, y] = P(c.lon, c.lat);
    const grp = document.createElementNS(ns, 'g');
    grp.setAttribute('class', 'city r-' + c.r);
    grp.setAttribute('data-r', c.r);
    grp.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)})`);
    grp.innerHTML =
      `<circle class="halo" r="7"/><circle class="dot" r="2.6"/>` +
      (KEY.has(c.n)
        ? `<text x="${c.dx}" y="${c.dy}" text-anchor="${c.anchor}">${c.n}</text>`
        : '');
    grp.dataset.name = c.n;
    cities.appendChild(grp);
  });
  svg.appendChild(cities);

  const labels = document.createElementNS(ns, 'g');
  labels.setAttribute('class', 'labels');
  MAP.labels.forEach(l => {
    const [x, y] = P(l.lon, l.lat);
    const t = document.createElementNS(ns, 'text');
    t.setAttribute('class', 'biglabel r-' + l.r);
    t.setAttribute('x', x.toFixed(1));
    t.setAttribute('y', y.toFixed(1));
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('font-size', l.size);
    t.textContent = l.cn;
    labels.appendChild(t);
    if (l.sub) {
      const s = document.createElementNS(ns, 'text');
      s.setAttribute('class', 'sublabel r-' + l.r);
      s.setAttribute('x', x.toFixed(1));
      s.setAttribute('y', (y + l.size * 0.62).toFixed(1));
      s.setAttribute('text-anchor', 'middle');
      s.textContent = l.sub;
      labels.appendChild(s);
    }
  });
  svg.appendChild(labels);

  const notes = document.createElementNS(ns, 'g');
  notes.setAttribute('class', 'mapnotes');
  (MAP.notes || []).forEach(nt => {
    const [x, y] = P(nt.lon, nt.lat);
    const t = document.createElementNS(ns, 'text');
    t.setAttribute('x', x.toFixed(1));
    t.setAttribute('y', y.toFixed(1));
    t.setAttribute('text-anchor', 'middle');
    t.setAttribute('transform', `rotate(${nt.rot || 0} ${x.toFixed(1)} ${y.toFixed(1)})`);
    t.textContent = nt.t;
    notes.appendChild(t);
  });
  svg.appendChild(notes);

  svgBox.appendChild(svg);

  const lg = document.createElement('div');
  lg.className = 'map-legend';
  lg.innerHTML = `
    <span><i style="background:#28343d"></i>辽</span>
    <span><i style="background:#2a2018"></i>中原</span>
    <span><i style="background:#1f1a14"></i>西夏</span>
    <span><i class="dash"></i>长城</span>`;
  stage.appendChild(lg);

  /* ───── 右侧：单一信息面板（只显悬停的那一方） ───── */
  side.innerHTML = `
    <div class="map-info">
      <p class="mi-hint">移入地图<br>读其礼</p>
      <div class="mi-body" id="miBody" hidden>
        <span class="mi-char" id="miChar"></span>
        <p class="mi-en" id="miEn"></p>
        <h2 class="mi-cn" id="miCn"></h2>
        <p class="mi-lead" id="miLead"></p>
        <ul class="mi-points" id="miPoints"></ul>
        <a class="mi-go" id="miGo" href="#">入 · 读其礼 <em>→</em></a>
      </div>
    </div>`;

  /* ───── 悬停联动 ───── */
  function setHot(r) {
    stage.dataset.hot = r || '';
    const p = r ? MAP.panel[r] : null;
    const body = document.getElementById('miBody');
    const hint = side.querySelector('.mi-hint');
    if (p) {
      document.getElementById('miChar').textContent = p.char;
      document.getElementById('miEn').textContent = p.en;
      document.getElementById('miCn').textContent = p.cn;
      document.getElementById('miLead').textContent = p.lead;
      document.getElementById('miPoints').innerHTML = p.points.map(t => `<li>${t}</li>`).join('');
      document.getElementById('miGo').setAttribute('href', p.href);
      hint.style.display = 'none';
      body.hidden = false;
    } else {
      hint.style.display = '';
      body.hidden = true;
    }
  }
  setHot(null);

  svgBox.addEventListener('pointerover', e => {
    const t = e.target.closest('[data-r]');
    if (t) setHot(t.dataset.r);
  });
  svgBox.addEventListener('pointerleave', () => setHot(null));
  svgBox.addEventListener('focusin', e => {
    const t = e.target.closest('[data-r]');
    if (t) setHot(t.dataset.r);
  });
  svgBox.addEventListener('focusout', () => setHot(null));

  /* ───── 点地域 / 城市 / 入 → 去对应的支 ───── */
  function gotoRegion(r) {
    if (r === 'liao') { location.href = 'liao.html'; return; }
    if (r === 'song') { location.href = 'zhongyuan.html'; return; }
    const el = document.getElementById('zhongyuan');
    el && el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  svgBox.addEventListener('click', e => {
    const t = e.target.closest('.terr, .city');
    if (!t) return;
    const r = t.dataset.r;
    if (r === 'liao' || r === 'song') gotoRegion(r);
  });

  /* ───── 两个地域页 ───── */
  if (regionsBox) {
    regionsBox.innerHTML = REGIONS.map((r, i) => `
      <article class="region region-${r.id}" id="${r.id}" data-section="map">
        <header class="region-head shell reveal">
          <p class="region-no">${r.no}</p>
          <h2 class="region-title">${r.cn}</h2>
          <p class="region-en">${r.en}</p>
          <p class="region-period">${r.period}</p>
        </header>
        <div class="region-body shell">
          <div class="region-main">
            <p class="lead reveal">${r.lead}</p>
            <blockquote class="quote reveal">
              <p>${r.quote}</p>
              <cite>${r.cite}</cite>
            </blockquote>
            <ol class="region-list">
              ${r.items.map((it, j) => `
                <li class="region-item reveal">
                  <span class="ri-k">${it.k}</span>
                  <div class="ri-body">
                    <h3>${it.t}</h3>
                    <p>${it.d}</p>
                  </div>
                </li>`).join('')}
            </ol>
            ${r.sankey ? `<figure class="region-sankey reveal">${r.sankey}</figure>` : ''}
            <p class="region-tail reveal">${r.tail}</p>
            <nav class="region-nav reveal">
              ${i === 0
                ? `<a class="rn-next" href="#liao">下一站 · 辽朝吉礼 <em>→</em></a>`
                : `<a class="rn-next" href="#map">回到舆图 <em>↺</em></a>`}
              <a class="rn-back" href="#map">← 舆图</a>
            </nav>
          </div>
          <aside class="region-aside reveal">
            <figure class="plate">
              <img src="${r.img}" alt="${r.cap}" loading="lazy">
              <figcaption>${r.cap}</figcaption>
            </figure>
            <p class="region-stamp">${r.char}</p>
          </aside>
        </div>
      </article>`).join('');

    // 新增内容需要接上下场的 reveal 观察
    document.dispatchEvent(new CustomEvent('rites:regions-ready'));
  }
})();
