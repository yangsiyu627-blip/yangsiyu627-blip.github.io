/* ══════════════════════════════════════════════════════════════
   三幕：字卡（墨）→ 正文（墨）→ 门户（纸）
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const host = document.getElementById('acts');
  if (!host) return;

  /* ───── 文案 ───── */
  const A1 = [
    '起初，不过是一次对天地的跪拜。',
    '燔黍捭豚，污尊而抔饮，蒉桴而土鼓——祭品简陋，仪节粗疏，而敬畏已经有了形状。',
    '后来它走出祭坛，进入朝堂、家庭与乡里，成为定亲疏、明是非的规矩。',
    '三千年间，条目屡变，那一念之敬未改。'
  ];
  const A2 = [
    '人类学家在今天的原始部落里见过同样的动作：没有文字，没有经典，却有一套自己认为合理的仪式——拜天、祭地、谢神、求庇。礼在语言成型之前就已经在了。',
    '《礼记·礼运》把它的起点追到一顿饭：燔黍、掬饮、土鼓，祭品与日常饮食无异。郭沫若说，礼起于祀神，其后扩展为对人，再扩展为吉、凶、军、宾、嘉各种仪制。等到阶级与国家出现，这套动作被收进庙堂，变成定亲疏、明是非的规矩。'
  ];
  const HAND = '到了周代，这套动作被整理成五类：吉、嘉、宾、军、凶。';

  const RITES = [
    { id: 'ji',    cn: '吉', en: 'SACRIFICE', img: 'assets/img/yunrao.jpg',       fig: 'assets/img/figures/ji.png' },
    { id: 'jia',   cn: '嘉', en: 'FESTIVITY', img: 'assets/img/palace-music.jpg', fig: 'assets/img/figures/jia.png' },
    { id: 'bin',   cn: '宾', en: 'GUESTS',    img: 'assets/img/court-queue.jpg',  fig: 'assets/img/figures/bin.png' },
    { id: 'jun',   cn: '军', en: 'WAR',       img: 'assets/img/battle.jpg',       fig: 'assets/img/figures/jun.png' },
    { id: 'xiong', cn: '凶', en: 'MOURNING',  img: 'assets/img/funeral-a.jpg',    fig: 'assets/img/figures/xiong.png' }
  ];

  /* ───── 结构 ───── */
  host.innerHTML = `
    <div class="acts-pin" id="actsPin">
      <section class="act3" data-poster="1" aria-label="五礼门户">
        <figure class="win">
          <img class="win-img" data-r="poster" src="assets/img/scroll-bands.jpg" alt="">
          ${RITES.map(r => `<img class="win-img" data-r="${r.id}" src="${r.img}" alt="${r.cn}礼图版" loading="lazy">`).join('')}
          <figcaption class="win-cap">
            <span class="wc-en" id="wcEn">THE FIVE RITES</span>
            <span class="wc-cn" id="wcCn">五礼</span>
          </figcaption>
        </figure>
        <img class="win-big" id="winBig" src="" alt="">
        <ul class="win-row">
          ${RITES.map(r => `
            <li>
              <button class="win-btn" data-id="${r.id}" data-cn="${r.cn}礼" aria-label="${r.cn}礼">
                <img src="${r.fig}" alt="${r.cn}礼" loading="lazy">
              </button>
            </li>`).join('')}
        </ul>
        <p class="a3-hint">移入下方人物，读其礼</p>
      </section>

      <div class="ink" id="ink">
        <div class="a1-char" id="a1char">礼</div>
        <section class="act1">
          <div class="a1-lines">${A1.map(t => `<p>${t}</p>`).join('')}</div>
          <p class="a1-hint">向下滚动</p>
        </section>
        <section class="act2">
          <div class="a2-body">
            ${A2.map(t => `<p class="a2-p">${splitChars(t)}</p>`).join('')}
            <p class="a2-hand">${HAND}</p>
          </div>
        </section>
      </div>
    </div>`;

  function splitChars(t) {
    return t.split('').map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  }

  /* ───── 引用 ───── */
  const pin = document.getElementById('actsPin');
  const ink = document.getElementById('ink');
  const charEl = document.getElementById('a1char');
  const a1Lines = Array.from(host.querySelectorAll('.a1-lines p'));
  const a1Hint = host.querySelector('.a1-hint');
  const act1 = host.querySelector('.act1');
  const act2 = host.querySelector('.act2');
  const hand = host.querySelector('.a2-hand');
  const chars = Array.from(host.querySelectorAll('.a2-p span'));
  const a3 = host.querySelector('.act3');
  const a3hint = host.querySelector('.a3-hint');
  const winBig = document.getElementById('winBig');
  const wcEn = document.getElementById('wcEn');
  const wcCn = document.getElementById('wcCn');
  const winImgs = Array.from(host.querySelectorAll('.win-img'));
  const btns = Array.from(host.querySelectorAll('.win-btn'));

  /* ───── 滚动映射 ───── */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = t => t * t * (3 - 2 * t);

  let raf = 0;
  function frame() {
    raf = 0;
    const r = host.getBoundingClientRect();
    const total = host.offsetHeight - window.innerHeight;
    // 门户留 80vh 停留：usable 之后仍钉住，按钮从容可点
    const usable = Math.max(1, total - window.innerHeight * 0.8);
    const p = total > 0 ? clamp(-r.top / usable, 0, 1) : 0;

    /* 一幕：四排字逐行出现 */
    a1Lines.forEach((el, i) => {
      const a = 0.015 + i * 0.042, b = a + 0.05;
      const t = clamp((p - a) / (b - a), 0, 1);
      el.style.opacity = t;
      el.style.transform = `translateY(${(1 - t) * 12}px)`;
    });
    a1Hint.style.opacity = clamp((p - 0.23) / 0.05, 0, 1);

    /* 一幕退场 */
    const a1out = clamp((p - 0.29) / 0.07, 0, 1);
    act1.style.setProperty('--a1op', String(1 - a1out));
    act1.style.setProperty('--a1y', String(-a1out * 40));
    act1.style.opacity = String(1 - a1out);
    act1.style.transform = `translateY(${-a1out * 40}px)`;

    /* 大字：随滚动放大、变淡 */
    const cg = clamp((p - 0.29) / 0.62, 0, 1);
    charEl.style.transform = `translate(-50%, -50%) scale(${1 + cg * 0.42})`;
    charEl.style.opacity = String(0.5 - cg * 0.36);

    /* 二幕：逐字浮现 */
    const a2in = clamp((p - 0.34) / 0.04, 0, 1);
    act2.style.opacity = String(a2in * (1 - clamp((p - 0.90) / 0.05, 0, 1)));
    const N = chars.length;
    const base = 0.36, span = 0.40;
    chars.forEach((el, i) => {
      const a = base + (span * i) / N;
      const t = clamp((p - a) / 0.035, 0, 1);
      if (t <= 0) { el.style.opacity = 0; el.style.transform = 'translateY(10px) scale(.94)'; return; }
      if (t >= 1) { el.style.opacity = 1; el.style.filter = 'none'; el.style.transform = 'none'; return; }
      const k = 1 - t;
      el.style.opacity = t;
      el.style.filter = `blur(${k * 2.6}px)`;
      el.style.transform = `translateY(${k * 10}px) scale(${1 - k * 0.06})`;
    });
    hand.style.opacity = clamp((p - 0.79) / 0.04, 0, 1);

    /* 墨化开：第三幕以圆形遮罩从中心展开，盖过墨层 */
    const open = clamp((p - 0.80) / 0.16, 0, 1);
    a3.style.setProperty('--r', String(ease(open) * 200) + 'vmax');
    ink.style.opacity = String(1 - open * 0.55);
    pin.classList.toggle('is-revealing', open > 0.002);
    pin.classList.toggle('is-live', open > 0.9);
    a3hint.style.opacity = String(clamp((p - 0.93) / 0.04, 0, 1) * 0.9);

    /* 命中层：哪一幕在场，谁才接收指针（避免透明层挡住下面） */
    act1.style.pointerEvents = p < 0.31 ? 'auto' : 'none';
    act2.style.pointerEvents = (p > 0.33 && p < 0.97) ? 'auto' : 'none';
    a3.style.pointerEvents = open > 0.3 ? 'auto' : 'none';

    /* 门户入场：窗先落、人后出 */
    const winY = (1 - clamp((p - 0.86) / 0.08, 0, 1)) * 28;
    host.style.setProperty('--winY', String(winY));
  }

  function onScroll() {
    if (!raf) raf = requestAnimationFrame(frame);
  }

  /* ───── 门户交互 ───── */
  function activate(id) {
    const r = RITES.find(x => x.id === id);
    if (!r) return;
    a3.dataset.active = id;
    delete a3.dataset.poster;
    winImgs.forEach(im => im.classList.toggle('is-on', im.dataset.r === id));
    winBig.src = r.fig;
    wcEn.textContent = r.en;
    wcCn.textContent = r.cn;
  }
  function poster() {
    delete a3.dataset.active;
    a3.dataset.poster = '1';
    winImgs.forEach(im => im.classList.toggle('is-on', im.dataset.r === 'poster'));
    wcEn.textContent = 'THE FIVE RITES';
    wcCn.textContent = '五礼';
    winBig.removeAttribute('src');
  }

  btns.forEach(b => {
    const id = b.dataset.id;
    b.addEventListener('pointerenter', () => activate(id));
    b.addEventListener('focus', () => activate(id));
    b.addEventListener('click', () => {
      activate(id);
      if (id === 'ji') { location.href = 'ji.html'; return; }
      if (id === 'bin') { location.href = 'bin.html'; return; }
      if (id === 'xiong') { location.href = 'xiong.html'; return; }
      const target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  a3.addEventListener('pointerleave', poster);

  /* ───── 启动 ───── */
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  poster();
  frame();
})();
