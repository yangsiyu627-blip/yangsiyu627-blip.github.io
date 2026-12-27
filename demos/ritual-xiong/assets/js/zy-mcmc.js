/* ══════════ 中原吉礼 · MCMC 图交互 ══════════
   滚动进入：卡片上浮淡入 + 从左到右「扫描绘制」+ 金色扫光线
   鼠标移动：轻微 3D 倾斜
   点击：重播        */
(function () {
  'use strict';
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  function init() {
    var sec = document.querySelector('.zy-mcmc');
    if (!sec || sec._init) return;
    sec._init = true;

    var fig = sec.querySelector('figure');
    var tilt = sec.querySelector('.zy-mcmc-tilt');
    var scan = sec.querySelector('.zy-mcmc-scan');
    if (!fig) return;

    // 初始状态：裁剪为 0，从左侧开始
    gsap.set(fig, { opacity: 0, y: 56, scale: 0.985, clipPath: 'inset(0 100% 0 0)' });
    gsap.set(scan, { opacity: 0, left: '0%' });

    var tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec,
        start: 'top 76%',
        toggleActions: 'play none none reverse'
      },
      defaults: { ease: 'expo.out' }
    });

    tl.to(scan, { opacity: 1, duration: 0.25 }, 0)
      .to(fig, {
        opacity: 1, y: 0, scale: 1,
        clipPath: 'inset(0 0% 0 0)',
        duration: 1.5, ease: 'expo.inOut'
      }, 0)
      .to(scan, { left: '100%', duration: 1.5, ease: 'power1.inOut' }, 0)
      .to(scan, { opacity: 0, duration: 0.45 }, '-=0.35');

    // 鼠标轻微 3D 倾斜
    var curX = 0, curY = 0, tgtX = 0, tgtY = 0;
    sec.addEventListener('pointermove', function (e) {
      var r = sec.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      tgtY = px * 7;      // rotateY
      tgtX = -py * 5;     // rotateX
    });
    sec.addEventListener('pointerleave', function () { tgtX = 0; tgtY = 0; });

    gsap.ticker.add(function () {
      curX += (tgtX - curX) * 0.08;
      curY += (tgtY - curY) * 0.08;
      if (Math.abs(curX) + Math.abs(curY) > 0.02) {
        tilt.style.transform = 'rotateX(' + curX.toFixed(2) + 'deg) rotateY(' + curY.toFixed(2) + 'deg)';
      } else if (tilt.style.transform) {
        tilt.style.transform = '';
      }
    });

    // 点击重播
    fig.addEventListener('click', function () {
      tl.restart(true);
    });
  }

  setTimeout(init, 260);
  document.addEventListener('rites:regions-ready', function () { setTimeout(init, 200); });
})();
