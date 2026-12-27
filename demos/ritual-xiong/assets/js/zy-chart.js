/* ══════════ 中原吉礼 · 九朝礼制演变 滚动交互 ══════════
   依赖：gsap / ScrollTrigger / MotionPathPlugin（本地已打包） */
(function () {
  'use strict';
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined' || typeof MotionPathPlugin === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

  var DYN = ['西周', '汉', '唐', '宋', '辽', '明', '清前期', '清中后期', '晚清'];
  var VAL = [16, 22, 31, 48, 29, 46, 38, 33, 27];

  var W = 1400, H = 900;
  var baseY = 751, topY = 111, maxV = 50;
  var x0 = 150, x1 = 1250;
  var BARW = 56;

  var pts = VAL.map(function (v, i) {
    return {
      x: Math.round(x0 + i * (x1 - x0) / (VAL.length - 1)),
      y: Math.round(baseY - (v / maxV) * (baseY - topY)),
      v: v, n: DYN[i]
    };
  });

  function buildSvg(svg) {
    var rx = Math.round(BARW / 2); // 椭圆状：圆角 = 半宽
    var p = [];
    pts.forEach(function (o, i) {
      var col = i % 2 ? '#8a6a3a' : '#c9a761';
      p.push('<rect class="bar" x="' + (o.x - BARW / 2) + '" y="' + o.y + '" width="' + BARW + '" height="' + (baseY - o.y) + '" fill="' + col + '" rx="' + rx + '"/>');
    });
    var d = pts.map(function (o, i) { return (i ? 'L' : 'M') + o.x + ' ' + o.y; }).join(' ');
    p.push('<path class="path" d="' + d + '" fill="none" stroke="#e6d9b4" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>');
    p.push('<g class="dots" fill="#f5efe2">' + pts.map(function (o) {
      return '<circle cx="' + o.x + '" cy="' + o.y + '" r="6"/>';
    }).join('') + '</g>');
    pts.forEach(function (o) {
      p.push('<text class="vlabel" x="' + o.x + '" y="' + (o.y - 16) + '" text-anchor="middle" fill="#c9a761" font-size="20">' + o.v + '</text>');
    });
    pts.forEach(function (o) {
      p.push('<text class="nlabel" x="' + o.x + '" y="791" text-anchor="middle" fill="#e6d9b4" font-size="22" letter-spacing="1">' + o.n + '</text>');
    });
    p.push('<circle class="focal-point" cx="' + pts[0].x + '" cy="' + pts[0].y + '" r="9" fill="#fff"/>');
    svg.innerHTML = '<g class="zy-offset"><g class="pov-scale"><g class="pov-pan">' + p.join('') + '</g></g></g>';
  }

  function init() {
    var wrap = document.querySelector('.zy-scrolly');
    if (!wrap || wrap._init) return;
    wrap._init = true;

    var chart = wrap.querySelector('.zy-chart');
    var graph = wrap.querySelector('.graph');
    buildSvg(graph);

    var povScale = graph.querySelector('.pov-scale');
    var povPan = graph.querySelector('.pov-pan');
    var focal = graph.querySelector('.focal-point');
    var path = graph.querySelector('.path');
    var dots = graph.querySelectorAll('.dots circle');
    var bars = graph.querySelectorAll('.bar');
    var vlabels = graph.querySelectorAll('.vlabel');

    var len = path.getTotalLength();
    path.style.strokeDasharray = len;
    path.style.strokeDashoffset = len;

    // 每点到折线起点的弧长占比（柱/数字随折线到达而出现）
    var dist = [0];
    for (var i = 1; i < pts.length; i++) {
      dist[i] = dist[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    }
    var total = dist[pts.length - 1];
    for (var i = 0; i < pts.length; i++) dist[i] = dist[i] / total;

    var xTo = gsap.quickTo(povPan, 'x', { duration: 0.3 });
    var yTo = gsap.quickTo(povPan, 'y', { duration: 0.3 });

    gsap.set(povScale, { svgOrigin: '0 0' });

    var tl = gsap.timeline({
      scrollTrigger: { trigger: chart, start: 'top top', end: 'bottom bottom', pin: graph, scrub: 1 },
      onUpdate: function () {
        xTo(-gsap.getProperty(focal, 'x'));
        yTo(-gsap.getProperty(focal, 'y'));
      },
      defaults: { duration: 1, ease: 'none' }
    });

    tl.fromTo(graph, { opacity: 0 }, { duration: 0.1, opacity: 1 }, 0)
      .to(path, { strokeDashoffset: 0 }, 0)
      .to(focal, { motionPath: { path: path }, immediateRender: true }, 0)
      .from(dots, { attr: { r: 0 }, stagger: 0.102, duration: 0.03 }, 0.13)
      .fromTo(povScale, { x: W / 2, y: H / 2, scale: 1.3 }, { scale: 0.55, x: W / 2 + 550 * 0.55, y: H / 2 - 45 * 0.55, ease: 'expo.inOut' }, 0);

    // 柱 + 数值：随折线到达而出现
    bars.forEach(function (bar, i) {
      tl.from(bar, { opacity: 0, duration: 0.02 }, dist[i]);
      tl.from(vlabels[i], { opacity: 0, duration: 0.02 }, dist[i]);
    });

    gsap.set(povPan, { x: -gsap.getProperty(focal, 'x'), y: -gsap.getProperty(focal, 'y') });
  }

  document.addEventListener('rites:regions-ready', function () { setTimeout(init, 60); });
  setTimeout(init, 150);
})();
