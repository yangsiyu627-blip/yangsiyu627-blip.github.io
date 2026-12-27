/* ══════════════════════════════════════════════════════════════
   礼序千年 — 交互
   依赖 data.js（TIMELINE / GATES / CHAPTERS / PLATES）
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth <= 900;

  /* ───────────── 构建 DOM ───────────── */

  // 年表
  const tlList = $('#tlList');
  if (tlList) {
    tlList.innerHTML = TIMELINE.map(t => `
      <li class="tl-item reveal">
        <p class="tl-era">${t.era}</p>
        <p class="tl-tag">${t.tag}</p>
        <p class="tl-text">${t.text}</p>
      </li>`).join('');
  }

  // 五礼之门
  const gates = $('#gates');
  if (gates) {
    gates.innerHTML = GATES.map((g, i) => `
      <a class="gate" href="${g.href}" data-gate="${i}" aria-label="${g.cn}">
        <span class="gate-img" style="background-image:url('${g.img}')"></span>
        <span class="gate-num">0${i + 1}</span>
        <span class="gate-char">${g.char}</span>
        <span class="gate-en">${g.en}</span>
        <span class="gate-meta">
          <span class="gate-cn">${g.cn}</span>
          <span class="gate-line">${g.line}</span>
        </span>
      </a>`).join('');
  }

  // 长卷五章
  const track = $('#journeyTrack');
  if (track) {
    track.innerHTML = CHAPTERS.map((c, i) => {
      const pins = c.pins.map((p, j) => `
        <button class="pin" type="button" data-ch="${i}" data-pin="${j}"
                style="--x:${p.x};--y:${p.y}" aria-label="${p.title}">
          <i></i><span class="pin-label">${p.title}</span>
        </button>`).join('');

      const flags = c.flags ? `
        <div class="flags" aria-hidden="true">
          <span class="flag f1" data-ch="朱"></span>
          <span class="flag f2" data-ch="玄"></span>
          <span class="flag f3" data-ch="青"></span>
          <span class="flag f4" data-ch="白"></span>
        </div>` : '';

      return `
      <article class="chapter" data-id="${c.id}">
        <div class="ch-bg" style="background-image:url('${c.img}')"></div>
        <div class="ch-wash"></div>
        <div class="ch-ghost" aria-hidden="true">${c.char}</div>
        ${flags}
        <div class="ch-copy">
          <span class="ch-no">${c.no} / 05</span>
          <h3 class="ch-title">${c.cn}</h3>
          <p class="ch-en">${c.en}</p>
          <span class="ch-period">${c.period}</span>
          <p class="ch-lead">${c.lead}</p>
          <ul class="ch-tags">${c.tags.map(t => `<li>${t}</li>`).join('')}</ul>
        </div>
        ${pins}
      </article>`;
    }).join('');
  }

  // 礼图
  const plateGrid = $('#plateGrid');
  if (plateGrid) {
    plateGrid.innerHTML = PLATES.map((p, i) => `
      <a class="plate reveal" data-plate="${i}" href="javascript:;">
        <img src="${p.img}" alt="${p.title}" loading="lazy">
        <span class="plate-rite">${p.rite}</span>
        <span class="plate-cap">
          <span class="plate-title">${p.title}</span>
          <span class="plate-note">${p.note}</span>
        </span>
      </a>`).join('');
  }

  /* ───────────── 载入 ───────────── */
  const loader = $('#loader');
  const loaderBar = $('.loader-bar i');
  const loaderPct = $('.loader-pct');
  const loaderGo = $('.loader-go');
  const body = document.body;

  const preloadSrcs = Array.from(new Set([
    ...CHAPTERS.map(c => c.img),
    ...PLATES.slice(0, 6).map(p => p.img),
    'assets/img/court.jpg'
  ]));

  let done = 0, started = false;
  const startedAt = performance.now();

  function tickProgress() {
    const pct = Math.round((done / preloadSrcs.length) * 100);
    if (loaderBar) loaderBar.style.transform = `scaleX(${pct / 100})`;
    if (loaderPct) loaderPct.textContent = String(pct).padStart(2, '0');
    return pct;
  }

  function oneDone() {
    done++;
    const pct = tickProgress();
    if (pct >= 100) finishLoading();
  }

  function finishLoading() {
    if (started) return;
    started = true;
    const wait = Math.max(0, 900 - (performance.now() - startedAt));
    setTimeout(() => {
      if (loaderGo) loaderGo.classList.add('is-on');
    }, wait);
  }

  preloadSrcs.forEach(src => {
    const img = new Image();
    img.onload = oneDone;
    img.onerror = oneDone;
    img.src = src;
  });
  setTimeout(finishLoading, 7000); // 兜底

  function enterSite() {
    body.classList.remove('is-loading');
    body.classList.add('is-ready');
    loader && loader.classList.add('is-done');
    setTimeout(() => { loader && loader.remove(); }, 1200);
    setTimeout(() => {
      const cue = $('#scrollCue'); cue && cue.classList.add('is-on');
      const rail = $('#rail'); rail && rail.classList.add('is-on');
    }, 900);
  }
  loaderGo && loaderGo.addEventListener('click', enterSite);

  /* ───────────── 出场动画 ───────────── */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: .12 })
    : null;

  $$('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('is-in'));

  /* ───────────── 顶栏 / 进度 ───────────── */
  const sections = $$('[data-section]');
  const railLinks = $$('.rail a');
  const topbar = $('#topbar');
  let lastY = window.scrollY;

  if ('IntersectionObserver' in window) {
    const so = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const id = e.target.getAttribute('data-section');
        railLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('data-rail') === id));
        $$('.topnav a').forEach(a => a.classList.toggle('is-active', a.getAttribute('data-nav') === id));
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(s => so.observe(s));
  }

  /* ───────────── 滚动主循环 ───────────── */
  const journey = $('#journey');
  const hudCn = $('#hudCn'), hudEn = $('#hudEn'), hudIdx = $('#hudIdx'), hudFill = $('#hudFill');
  const layers = $$('.mt');
  const heroTitle = $('.hero-title');
  let curIdx = -1;

  function setHud(i) {
    if (i === curIdx) return;
    curIdx = i;
    const c = CHAPTERS[i];
    if (!c) return;
    if (hudCn) hudCn.textContent = c.cn;
    if (hudEn) hudEn.textContent = c.en;
    if (hudIdx) hudIdx.textContent = c.no;
  }

  function onScroll() {
    const y = window.scrollY;

    // 封面视差
    if (!reduceMotion && !isMobile()) {
      if (layers[0]) layers[0].style.transform = `translate3d(0,${y * .05}px,0)`;
      if (layers[1]) layers[1].style.transform = `translate3d(0,${y * .1}px,0)`;
      if (layers[2]) layers[2].style.transform = `translate3d(0,${y * .17}px,0)`;
      if (heroTitle) {
        heroTitle.style.transform = `translate3d(0,${y * .16}px,0)`;
        heroTitle.style.opacity = String(clamp(1 - y / 700, 0, 1));
      }
    }

    // 长卷
    if (journey && track && !isMobile()) {
      const rect = journey.getBoundingClientRect();
      const total = journey.offsetHeight - window.innerHeight;
      const usable = Math.max(1, total - window.innerHeight * 0.35);
      const p = clamp(-rect.top / usable, 0, 1);
      const n = CHAPTERS.length;
      track.style.transform = `translate3d(${-p * (n - 1) * window.innerWidth}px,0,0)`;
      if (hudFill) hudFill.style.transform = `scaleX(${p})`;
      setHud(Math.round(p * (n - 1)));

      // 章内画作微移
      const pos = p * (n - 1);
      $$('.ch-bg').forEach((bg, i) => {
        const off = clamp(pos - i, -1, 1);
        bg.style.transform = `scale(1.08) translate3d(${off * -3}%,0,0)`;
      });

      const tip = $('#journeyTip');
      if (tip && rect.top < -window.innerHeight * .5) tip.classList.add('is-off');
    }

    // 顶栏隐藏
    if (topbar) {
      if (y > window.innerHeight * .8 && y > lastY + 4) topbar.classList.add('is-pulled');
      else if (y < lastY - 4 || y < window.innerHeight * .5) topbar.classList.remove('is-pulled');
    }
    lastY = y;
  }

  let ticking = false;
  function requestScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { onScroll(); ticking = false; });
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', () => { requestScroll(); }, { passive: true });
  onScroll();

  /* ───────────── 长卷定位 ───────────── */
  function scrollToChapter(i) {
    if (!journey) return;
    if (isMobile()) {
      const el = $$('.chapter')[i];
      el && el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const total = journey.offsetHeight - window.innerHeight;
    const usable = Math.max(1, total - window.innerHeight * 0.35);
    const y = journey.offsetTop + (i / (CHAPTERS.length - 1)) * usable;
    window.scrollTo({ top: y, behavior: 'smooth' });
  }

  // 门 → 章节
  $$('.gate').forEach(g => {
    g.addEventListener('click', (e) => {
      const idx = Number(g.getAttribute('data-gate'));
      if (idx === 0) return; // 源 → 默认锚点
      e.preventDefault();
      scrollToChapter(idx - 1);
    });
  });

  const prevBtn = $('#hudPrev'), nextBtn = $('#hudNext');
  prevBtn && prevBtn.addEventListener('click', () => scrollToChapter(clamp(curIdx - 1, 0, CHAPTERS.length - 1)));
  nextBtn && nextBtn.addEventListener('click', () => scrollToChapter(clamp(curIdx + 1, 0, CHAPTERS.length - 1)));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDrawer();
    if (!journey) return;
    const rect = journey.getBoundingClientRect();
    const inView = rect.top <= 0 && rect.bottom >= window.innerHeight;
    if (!inView) return;
    if (e.key === 'ArrowRight') scrollToChapter(clamp(curIdx + 1, 0, CHAPTERS.length - 1));
    if (e.key === 'ArrowLeft') scrollToChapter(clamp(curIdx - 1, 0, CHAPTERS.length - 1));
  });

  /* ───────────── 金点 → 侧栏 ───────────── */
  const drawer = $('#drawer');
  const scrim = $('#scrim');
  const dKicker = $('#drawerKicker'), dTitle = $('#drawerTitle'), dPeriod = $('#drawerPeriod');
  const dImg = $('#drawerImg'), dCap = $('#drawerCap'), dQuote = $('#drawerQuote');
  const dCite = $('#drawerCite'), dBody = $('#drawerBody');

  function openDrawer(chIdx, pinIdx) {
    const c = CHAPTERS[chIdx];
    if (!c) return;
    const p = c.pins[pinIdx];
    if (!p || !drawer) return;

    dKicker.textContent = p.kicker || c.cn;
    dTitle.textContent = p.title;
    dPeriod.textContent = p.period || '';
    dImg.src = p.img || c.img;
    dImg.alt = p.title;
    dCap.textContent = p.cap || '';
    dQuote.textContent = p.quote || '';
    dCite.textContent = p.cite || '';
    dBody.innerHTML = (p.body || []).map(t => `<p>${t}</p>`).join('');

    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('has-drawer');
    scrim && scrim.classList.add('is-on');
    drawer.querySelector('.drawer-scroll').scrollTop = 0;
    const tip = $('#journeyTip'); tip && tip.classList.add('is-off');
  }

  function closeDrawer() {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('has-drawer');
    scrim && scrim.classList.remove('is-on');
  }

  document.addEventListener('click', (e) => {
    const pin = e.target.closest('.pin');
    if (pin) {
      openDrawer(Number(pin.getAttribute('data-ch')), Number(pin.getAttribute('data-pin')));
    }
  });

  $('#drawerClose') && $('#drawerClose').addEventListener('click', closeDrawer);
  scrim && scrim.addEventListener('click', () => { closeDrawer(); closeLightbox(); });

  /* ───────────── 礼图 · 灯箱 ───────────── */
  let lightbox = null;
  function openLightbox(i) {
    const p = PLATES[i];
    if (!p) return;
    if (!lightbox) {
      lightbox = document.createElement('div');
      lightbox.className = 'lightbox';
      lightbox.innerHTML = `
        <div class="lb-inner">
          <img alt="">
          <p class="lb-cap"><span class="lb-title"></span><span class="lb-note"></span></p>
        </div>
        <button class="lb-close" type="button" aria-label="关闭">✕</button>`;
      document.body.appendChild(lightbox);
      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target.closest('.lb-close')) closeLightbox();
      });
    }
    lightbox.querySelector('img').src = p.img;
    lightbox.querySelector('img').alt = p.title;
    lightbox.querySelector('.lb-title').textContent = p.title;
    lightbox.querySelector('.lb-note').textContent = p.rite + '礼 · ' + p.note;
    requestAnimationFrame(() => lightbox.classList.add('is-on'));
    document.body.style.overflow = 'hidden';
    scrim && scrim.classList.add('is-on');
  }
  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-on')) return;
    lightbox.classList.remove('is-on');
    document.body.style.overflow = '';
    scrim && scrim.classList.remove('is-on');
  }
  $$('.plate').forEach(pl => {
    pl.addEventListener('click', () => openLightbox(Number(pl.getAttribute('data-plate'))));
  });

  /* ───────────── 拂尘 ───────────── */
  (function wipe() {
    const stage = $('#wipeStage');
    const canvas = $('#wipeCanvas');
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    const hint = $('#wipeHint');
    const countEl = $('#wipeCount');
    const resetBtn = $('#wipeReset');

    let w = 0, h = 0, dpr = 1;
    let cols = 0, rows = 0, cell = 26;
    let grid = null, cleared = 0;
    let drawing = false, lastX = 0, lastY = 0, revealed = false;

    function paint() {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#241c13');
      g.addColorStop(.45, '#181209');
      g.addColorStop(1, '#0b0906');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      // 墨与尘
      for (let i = 0; i < 220; i++) {
        const x = Math.random() * w, y = Math.random() * h;
        const r = Math.random() * Math.min(w, h) * .16 + 8;
        const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
        const warm = Math.random() > .5;
        rg.addColorStop(0, warm
          ? `rgba(120,92,52,${Math.random() * .16})`
          : `rgba(20,16,11,${Math.random() * .5})`);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
      // 飞白笔痕
      for (let i = 0; i < 90; i++) {
        ctx.strokeStyle = `rgba(226,214,188,${Math.random() * .05 + .01})`;
        ctx.lineWidth = Math.random() * 3 + .3;
        ctx.beginPath();
        const x = Math.random() * w, y = Math.random() * h;
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(
          x + (Math.random() - .5) * 160, y + (Math.random() - .5) * 60,
          x + (Math.random() - .5) * 340, y + (Math.random() - .5) * 120
        );
        ctx.stroke();
      }
      // 尘点
      for (let i = 0; i < 320; i++) {
        ctx.fillStyle = `rgba(236,226,204,${Math.random() * .09})`;
        const s = Math.random() * 1.8 + .3;
        ctx.fillRect(Math.random() * w, Math.random() * h, s, s);
      }
      // 四周压暗
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .2, w / 2, h / 2, Math.max(w, h) * .72);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,.62)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = 'source-over';
    }

    function layout() {
      const rect = stage.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);
      grid = new Uint8Array(cols * rows);
      cleared = 0;
      revealed = false;
      canvas.style.opacity = '1';
      paint();
      if (hint) hint.classList.remove('is-off');
      if (countEl) countEl.textContent = '0%';
    }

    function markCleared(x, y, r) {
      const c0 = Math.max(0, Math.floor((x - r) / cell));
      const c1 = Math.min(cols - 1, Math.floor((x + r) / cell));
      const r0 = Math.max(0, Math.floor((y - r) / cell));
      const r1 = Math.min(rows - 1, Math.floor((y + r) / cell));
      for (let ry = r0; ry <= r1; ry++) {
        for (let cx = c0; cx <= c1; cx++) {
          const i = ry * cols + cx;
          if (!grid[i]) { grid[i] = 1; cleared++; }
        }
      }
      const ratio = cleared / (cols * rows);
      if (countEl) countEl.textContent = Math.round(ratio * 100) + '%';
      if (!revealed && ratio > .6) {
        revealed = true;
        if (hint) hint.classList.add('is-off');
        stage.classList.add('is-done');
        canvas.style.transition = 'opacity 1.2s ease';
        canvas.style.opacity = '0';
        canvas.style.pointerEvents = 'none';
      }
    }

    function erase(x, y) {
      const r = Math.max(28, Math.min(w, h) * .085);
      const g = ctx.createRadialGradient(x, y, r * .2, x, y, r);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(.65, 'rgba(0,0,0,.92)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
      markCleared(x, y, r);
    }

    function pos(e) {
      const rect = stage.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (revealed) return;
      drawing = true;
      canvas.setPointerCapture(e.pointerId);
      const p = pos(e);
      lastX = p.x; lastY = p.y;
      erase(p.x, p.y);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!drawing || revealed) return;
      const p = pos(e);
      const dist = Math.hypot(p.x - lastX, p.y - lastY);
      const steps = Math.max(1, Math.ceil(dist / 12));
      for (let i = 1; i <= steps; i++) {
        erase(lastX + (p.x - lastX) * (i / steps), lastY + (p.y - lastY) * (i / steps));
      }
      lastX = p.x; lastY = p.y;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev =>
      canvas.addEventListener(ev, () => { drawing = false; }));

    resetBtn && resetBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      canvas.style.transition = 'none';
      layout();
      canvas.style.pointerEvents = 'auto';
      stage.classList.remove('is-done');
      requestAnimationFrame(() => { canvas.style.transition = ''; });
    });

    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { if (!revealed) layout(); }, 260);
    });
    layout();
  })();

  /* ───────────── 展卷 · 缩放平移 ───────────── */
  (function viewer() {
    const stage = $('#viewerStage');
    const trackEl = $('#viewerTrack');
    const img = $('#viewerImg');
    const zoomVal = $('#zoomVal');
    if (!stage || !trackEl || !img) return;

    let scale = 1, minScale = 1, x = 0, y = 0;
    let dragging = false, lastX = 0, lastY = 0;

    function bounds() {
      const sw = stage.clientWidth, sh = stage.clientHeight;
      const iw = img.clientWidth * scale, ih = img.clientHeight * scale;
      return { sw, sh, iw, ih };
    }
    function clampXY() {
      const { sw, sh, iw, ih } = bounds();
      x = iw <= sw ? (sw - iw) / 2 : clamp(x, sw - iw, 0);
      y = ih <= sh ? (sh - ih) / 2 : clamp(y, sh - ih, 0);
    }
    function apply() {
      if (!img.clientWidth) return;
      clampXY();
      trackEl.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
      if (zoomVal) zoomVal.textContent = Math.round(scale * 100) + '%';
    }
    function reset() {
      scale = 1; x = 0; y = 0;
      apply();
    }
    function zoomAt(cx, cy, factor) {
      const next = clamp(scale * factor, 1, 4);
      if (next === scale) return;
      x = cx - (cx - x) * (next / scale);
      y = cy - (cy - y) * (next / scale);
      scale = next;
      apply();
    }

    stage.addEventListener('wheel', (e) => {
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, e.deltaY < 0 ? 1.12 : 1 / 1.12);
    }, { passive: false });

    stage.addEventListener('pointerdown', (e) => {
      dragging = true;
      stage.classList.add('is-drag');
      stage.setPointerCapture(e.pointerId);
      lastX = e.clientX; lastY = e.clientY;
    });
    stage.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      x += e.clientX - lastX;
      y += e.clientY - lastY;
      lastX = e.clientX; lastY = e.clientY;
      apply();
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev =>
      stage.addEventListener(ev, () => { dragging = false; stage.classList.remove('is-drag'); }));

    stage.addEventListener('dblclick', reset);
    $$('[data-zoom]').forEach(btn => {
      btn.addEventListener('click', () => {
        const k = btn.getAttribute('data-zoom');
        const cx = stage.clientWidth / 2, cy = stage.clientHeight / 2;
        if (k === 'in') zoomAt(cx, cy, 1.25);
        else if (k === 'out') zoomAt(cx, cy, 1 / 1.25);
        else reset();
      });
    });

    img.addEventListener('load', reset);
    window.addEventListener('resize', () => { reset(); });
    reset();
  })();

  /* ───────────── 进场：锚点平滑（事件委托，兼容后插入的节点） ───────────── */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (!id || id === '#' || a.classList.contains('gate')) return;
    const el = document.querySelector(id);
    if (!el) return;
    e.preventDefault();
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: 'smooth' });
  });

  /* 后插入内容（地域页）接上出场观察 */
  document.addEventListener('rites:regions-ready', () => {
    $$('.reveal').forEach(el => {
      if (el.classList.contains('is-in')) return;
      if (io) io.observe(el); else el.classList.add('is-in');
    });
  });

  /* ───────────── 直达参数：?skip=1&ch=2&y=3200 ───────────── */
  (function direct() {
    let q;
    try { q = new URLSearchParams(location.search); } catch (e) { return; }
    if (q.has('flat')) document.documentElement.classList.add('is-flat');
    const toPin = q.get('pin');
    if (toPin) {
      const [ci, pi] = toPin.split('-').map(Number);
      setTimeout(() => openDrawer(ci, pi), 900);
    }
    const toPortal = q.get('goto');
    if (toPortal === 'portal') {
      setTimeout(() => {
        const acts = document.getElementById('acts');
        if (acts) {
          const y = Math.max(0, acts.offsetTop + acts.offsetHeight - window.innerHeight);
          window.scrollTo(0, y);
          onScroll();
        }
      }, 700);
    }
    const toY = q.get('y');
    const toCh = q.get('ch');
    if (q.has('skip')) {
      setTimeout(enterSite, 120);
      $$('img[loading="lazy"]').forEach(i => { i.loading = 'eager'; });
    }
    if (toCh !== null) setTimeout(() => scrollToChapter(Number(toCh)), 500);
    else if (toY !== null) setTimeout(() => {
      const prev = document.documentElement.style.scrollBehavior;
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, Number(toY));
      onScroll();
      setTimeout(() => { document.documentElement.style.scrollBehavior = prev; }, 60);
    }, 600);
  })();
})();
