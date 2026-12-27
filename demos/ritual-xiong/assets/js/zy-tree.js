/* ══════════ 中原吉礼 · 祭祀对象径向树图（滚动展开 + 拉远） ══════════
   依赖：echarts / gsap / ScrollTrigger */
(function () {
  'use strict';
  if (typeof echarts === 'undefined' || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);

  var DATA = {
    name: '中原吉礼',
    children: [
      {
        name: '天神', children: [
          { name: '昊天上帝' },
          { name: '日月星辰', children: [{ name: '日神（朝日）' }, { name: '月神（夕月）' }, { name: '星辰' }] },
          { name: '气象神', children: [{ name: '风师' }, { name: '雨师' }, { name: '司命' }, { name: '司中' }] },
          { name: '五天帝' }
        ]
      },
      {
        name: '地祇', children: [
          { name: '社稷', children: [{ name: '社·土神' }, { name: '稷·谷神' }] },
          { name: '五岳', children: [{ name: '东岳泰山' }, { name: '西岳华山' }, { name: '南岳衡山' }, { name: '北岳恒山' }, { name: '中岳嵩山' }] },
          { name: '四渎川泽', children: [{ name: '黄河' }, { name: '长江' }, { name: '淮河' }, { name: '济水' }] },
          { name: '山林百物小神' }
        ]
      },
      {
        name: '人鬼', children: [
          { name: '先祖宗庙', children: [{ name: '禘祭（远祖大祭）' }, { name: '祫祭（合祭）' }, { name: '春祠' }, { name: '夏礿' }, { name: '秋尝' }, { name: '冬烝' }] },
          { name: '先圣先贤', children: [{ name: '先师孔子' }, { name: '历代帝王' }] },
          { name: '功臣忠烈' }
        ]
      }
    ]
  };

  // 暗底 · 纸墨金三档亮色
  var COLORS = { '天神': '#d9b877', '地祇': '#c07f4f', '人鬼': '#e6d9b4' };

  function init() {
    var wrap = document.querySelector('.zy-tree');
    if (!wrap || wrap._init) return;
    wrap._init = true;

    var canvasEl = wrap.querySelector('.zy-tree-canvas');
    var btns = wrap.querySelector('.zy-tree-btns');
    if (!canvasEl) return;
    var chart = echarts.init(canvasEl);

    var depth = 1, margin = 24, focusName = '';

    function colorize(n, branch) {
      var b = n.depth === 1 ? n.name : branch;
      n.itemStyle = { color: n.depth === 0 ? '#f5efe2' : (COLORS[b] || '#8a7a5a'), borderColor: '#0b0a08', borderWidth: 1 };
      n.lineStyle = { color: COLORS[b] || '#8a7a5a', width: n.depth === 1 ? 1.6 : 1, opacity: 0.65, curveness: 0.5 };
      if (n.children) n.children.forEach(function (c) { c.depth = n.depth + 1; colorize(c, b); });
    }

    function build(d, m, focus) {
      var root = JSON.parse(JSON.stringify(DATA));
      root.depth = 0;
      colorize(root, '');
      var target = root;
      if (focus) {
        var f = root.children.find(function (c) { return c.name === focus; });
        if (f) target = f;
      }
      return {
        animationDurationUpdate: 650,
        animationEasingUpdate: 'cubicOut',
        backgroundColor: 'transparent',
        tooltip: {
          trigger: 'item', confine: true,
          backgroundColor: '#16120c', borderColor: '#4a3f2a',
          textStyle: { color: '#e6d9b4' },
          formatter: function (p) {
            var path = (p.treePathInfo || []).map(function (x) { return x.name; }).filter(Boolean).join(' › ');
            return '<b>' + p.name + '</b><br><span style="color:#9a8a6a">' + (path || '中原吉礼') + '</span>';
          }
        },
        series: [{
          type: 'tree', name: '中原吉礼', data: [target],
          layout: 'radial',
          top: m + '%', bottom: m + '%', left: m + '%', right: m + '%',
          initialTreeDepth: d,
          expandAndCollapse: true, roam: true,
          symbol: 'circle', symbolSize: 9,
          edgeShape: 'curve', edgeForkPosition: '50%',
          emphasis: { focus: 'ancestor', lineStyle: { width: 2, opacity: 1 } },
          label: { position: 'rotate', verticalAlign: 'middle', align: 'right', distance: 5, color: '#e6d9b4', fontSize: 12 },
          leaves: { label: { position: 'rotate', align: 'left', distance: 5, color: '#cfc4a8', fontSize: 11 } },
          levels: [
            { itemStyle: { color: '#f5efe2' }, label: { fontSize: 13, fontWeight: 'bold', color: '#f5efe2' } },
            { itemStyle: { borderWidth: 1 }, label: { fontSize: 12 } },
            { label: { fontSize: 11 } },
            { label: { fontSize: 11, color: '#cfc4a8' } }
          ]
        }]
      };
    }

    function render() {
      chart.setOption(build(depth, Math.round(margin), focusName), true);
    }
    render();

    // 滚动：虚化淡入 → 逐层展开 → 温和拉远 → 按钮浮现
    var proxy = { p: 0 };
    gsap.timeline({
      scrollTrigger: { trigger: wrap, start: 'top top', end: 'bottom bottom', pin: wrap.querySelector('.zy-tree-pin'), scrub: 1 },
      onUpdate: function () {
        var p = proxy.p;
        var inP = Math.min(1, p / 0.06);
        canvasEl.style.opacity = inP;
        canvasEl.style.filter = 'blur(' + (10 * (1 - inP)).toFixed(1) + 'px)';
        var d = p < 0.34 ? 1 : (p < 0.67 ? 2 : 3);
        var m = 24 - 20 * p;
        if (d !== depth || Math.abs(m - margin) > 0.6) { depth = d; margin = m; render(); }
        btns.style.opacity = p > 0.92 ? Math.min(1, (p - 0.92) / 0.08) : 0;
        btns.style.pointerEvents = p > 0.95 ? 'auto' : 'none';
      }
    }).fromTo(proxy, { p: 0 }, { p: 1, duration: 1, ease: 'none' });

    wrap.querySelectorAll('.zt-btn[data-focus]').forEach(function (b) {
      b.addEventListener('click', function () {
        focusName = b.dataset.focus;
        wrap.querySelectorAll('.zt-btn').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        render();
      });
    });
    var allBtn = wrap.querySelector('.zt-btn[data-focus=""]');
    if (allBtn) allBtn.addEventListener('click', function () {
      focusName = '';
      wrap.querySelectorAll('.zt-btn').forEach(function (x) { x.classList.remove('active'); });
      this.classList.add('active');
      render();
    });
    var resetBtn = wrap.querySelector('#ztReset');
    if (resetBtn) resetBtn.addEventListener('click', function () { chart.dispatchAction({ type: 'restore' }); render(); });
  }

  setTimeout(init, 200);
})();
