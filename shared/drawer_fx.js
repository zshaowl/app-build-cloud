/* 侧边栏打开动效（canvas 2D，零依赖）— 电影感剪影/液态金属风格
 * 水银巨鲸 / 水银巨鹿 / 液态金属环 / 液态黑龙 / 长毛白虎
 * 用法：window.FzDrawerFx.play(drawerEl, 'whale', {header:'.fz-dhead', items:'.fz-ditems button'})
 * 透明 canvas 盖在侧边栏上播完即移除，不改 DOM（播完按钮原样恢复）
 * 控制台预览、iOS/桌面端壳、Android 壳（透明 WebView 覆盖层）共用这一份脚本 */
(function () {
  if (window.FzDrawerFx) return;

  function clamp01(t) { return t < 0 ? 0 : (t > 1 ? 1 : t); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { t = clamp01(t); return t * t * (3 - 2 * t); }
  function easeOut(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeIn(t) { t = clamp01(t); return t * t * t; }
  function easeInOut(t) { t = clamp01(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  function rnd(seed) { var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function relRect(el, root) {
    if (!el) return null;
    var r = el.getBoundingClientRect(), b = root.getBoundingClientRect();
    return { x: r.left - b.left, y: r.top - b.top, w: r.width, h: r.height };
  }

  function makeCanvas(root) {
    var old = root.querySelector('canvas.fzfxc');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var cv = document.createElement('canvas');
    cv.className = 'fzfxc';
    cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:30';
    var b = root.getBoundingClientRect();
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(b.width * dpr));
    cv.height = Math.max(1, Math.round(b.height * dpr));
    root.appendChild(cv);
    var ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    return { cv: cv, ctx: ctx, w: b.width, h: b.height };
  }

  /* ---------- 材质 / 基础绘制 ---------- */
  function chromeGrad(ctx, x0, y0, x1, y1) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#2f3743'); g.addColorStop(.18, '#9aa7b8'); g.addColorStop(.36, '#f6f9fc');
    g.addColorStop(.5, '#c3cedb'); g.addColorStop(.68, '#6c7889'); g.addColorStop(.86, '#e6edf4'); g.addColorStop(1, '#333c49');
    return g;
  }
  function inkGrad(ctx, x0, y0, x1, y1) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#05080d'); g.addColorStop(.5, '#111a26'); g.addColorStop(1, '#27323f');
    return g;
  }
  function furGrad(ctx, x0, y0, x1, y1) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.55, '#eef2f6'); g.addColorStop(1, '#c3ccd7');
    return g;
  }
  function bead(ctx, x, y, r, a) {
    a = a == null ? 1 : a;
    if (r <= 0.1) return;
    ctx.save();
    ctx.globalAlpha = a;
    var g = ctx.createRadialGradient(x - r * .38, y - r * .42, r * .06, x + r * .12, y + r * .2, r * 1.15);
    g.addColorStop(0, '#ffffff'); g.addColorStop(.22, '#e9eff6'); g.addColorStop(.55, '#9fadbe'); g.addColorStop(.86, '#4a5564'); g.addColorStop(1, '#1c232d');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.04, 0, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = a * .85;
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.beginPath(); ctx.ellipse(x - r * .34, y - r * .4, r * .22, r * .14, -.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function smoothPath(ctx, pts, close) {
    if (!pts || pts.length < 2) return;
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      var c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
      ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2[0], p2[1]);
    }
    if (close) ctx.closePath();
  }
  function rrect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function ribbonPath(ctx, pts, widths, fill) {
    // 沿折线画变宽度带（龙身 / 触须）
    if (!pts || pts.length < 2) return;
    var left = [], right = [];
    for (var i = 0; i < pts.length; i++) {
      var p = pts[i], pa = pts[Math.max(0, i - 1)], pb = pts[Math.min(pts.length - 1, i + 1)];
      var dx = pb[0] - pa[0], dy = pb[1] - pa[1], len = Math.hypot(dx, dy) || 1;
      var nx = -dy / len, ny = dx / len, hw = widths[i] / 2;
      left.push([p[0] + nx * hw, p[1] + ny * hw]);
      right.push([p[0] - nx * hw, p[1] - ny * hw]);
    }
    ctx.beginPath();
    smoothPath(ctx, left.concat(right.reverse()), true);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function dust(ctx, x, y, n, maxR, t, color, seed) {
    for (var i = 0; i < n; i++) {
      var a = rnd(seed + i * 3.1) * Math.PI * 2;
      var rr = maxR * (0.35 + rnd(seed + i * 7.7) * 0.9) * easeOut(t);
      var x2 = x + Math.cos(a) * rr, y2 = y + Math.sin(a) * rr * .8 - easeOut(t) * maxR * .35;
      var al = (1 - t) * (0.35 + rnd(seed + i * 11.3) * .55);
      ctx.globalAlpha = al;
      ctx.fillStyle = color || '#dbe4ee';
      ctx.beginPath(); ctx.arc(x2, y2, 1 + rnd(seed + i * 13.9) * 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ================= 1. 水银巨鲸 ================= */
  function whaleShape(ctx, L, H) {
    ctx.beginPath();
    // 吻端（左）
    ctx.moveTo(-0.54 * L, 0.02 * H);
    // 背线
    ctx.bezierCurveTo(-0.47 * L, -0.2 * H, -0.24 * L, -0.31 * H, 0.02 * L, -0.26 * H);
    ctx.bezierCurveTo(0.2 * L, -0.22 * H, 0.32 * L, -0.13 * H, 0.42 * L, -0.04 * H);
    // 尾柄上叶
    ctx.bezierCurveTo(0.5 * L, -0.2 * H, 0.6 * L, -0.31 * H, 0.72 * L, -0.3 * H);
    ctx.bezierCurveTo(0.66 * L, -0.16 * H, 0.58 * L, -0.04 * H, 0.52 * L, 0.02 * H);
    // 尾柄下叶
    ctx.bezierCurveTo(0.62 * L, 0.08 * H, 0.7 * L, 0.16 * H, 0.7 * L, 0.27 * H);
    ctx.bezierCurveTo(0.57 * L, 0.22 * H, 0.49 * L, 0.12 * H, 0.4 * L, 0.05 * H);
    // 腹线
    ctx.bezierCurveTo(0.2 * L, 0.2 * H, -0.2 * L, 0.25 * H, -0.43 * L, 0.13 * H);
    ctx.bezierCurveTo(-0.5 * L, 0.1 * H, -0.54 * L, 0.06 * H, -0.54 * L, 0.02 * H);
    ctx.closePath();
  }
  function drawWhale(ctx, x, y, L, H, rot, th, alpha, flex) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.translate(x, y); ctx.rotate(rot || 0);
    // 阴影
    ctx.shadowColor = 'rgba(15,23,42,.28)'; ctx.shadowBlur = L * .08; ctx.shadowOffsetY = H * .08;
    // 胸鳍
    ctx.save();
    ctx.translate(-0.12 * L, 0.12 * H);
    ctx.rotate(0.5 + flex * .25);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(0.12 * L, 0.02 * H, 0.2 * L, 0.16 * H, 0.14 * L, 0.24 * H);
    ctx.bezierCurveTo(0.04 * L, 0.2 * H, -0.06 * L, 0.1 * H, -0.04 * L, 0.02 * H);
    ctx.closePath();
    ctx.fillStyle = chromeGrad(ctx, 0, 0, 0.2 * L, 0.24 * H);
    ctx.fill();
    ctx.restore();
    // 身体
    whaleShape(ctx, L, H);
    var g = ctx.createLinearGradient(0, -0.32 * H, 0, 0.27 * H);
    g.addColorStop(0, '#f8fbff'); g.addColorStop(.22, '#d7e0ea'); g.addColorStop(.5, '#98a6b8');
    g.addColorStop(.74, '#596274'); g.addColorStop(1, '#252d3a');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    // 金属高光带
    ctx.save();
    whaleShape(ctx, L, H); ctx.clip();
    ctx.globalAlpha = .55;
    ctx.fillStyle = chromeGrad(ctx, -0.5 * L, -0.28 * H, 0.5 * L, 0.2 * H);
    ctx.beginPath();
    ctx.moveTo(-0.6 * L, -0.2 * H);
    ctx.bezierCurveTo(-0.2 * L, -0.36 * H, 0.2 * L, -0.3 * H, 0.55 * L, -0.12 * H);
    ctx.lineTo(0.4 * L, -0.02 * H);
    ctx.bezierCurveTo(0.1 * L, -0.16 * H, -0.25 * L, -0.2 * H, -0.55 * L, -0.1 * H);
    ctx.closePath(); ctx.fill();
    // 腹褶
    ctx.globalAlpha = .35;
    ctx.strokeStyle = '#f2f6fb'; ctx.lineWidth = Math.max(.8, H * .012); ctx.lineCap = 'round';
    for (var i = 0; i < 5; i++) {
      var yy = (0.04 + i * 0.035) * H;
      ctx.beginPath();
      ctx.moveTo(-0.46 * L, yy * .6);
      ctx.bezierCurveTo(-0.2 * L, yy * 1.1, 0.12 * L, yy * 1.1, 0.3 * L, yy * .55);
      ctx.stroke();
    }
    // 鳍肢高光
    ctx.globalAlpha = .3;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, H * .018);
    ctx.beginPath();
    ctx.moveTo(-0.36 * L, 0.04 * H);
    ctx.bezierCurveTo(-0.18 * L, 0.12 * H, 0.05 * L, 0.15 * H, 0.24 * L, 0.09 * H);
    ctx.stroke();
    // 尾柄摆动（用渐变暗部模拟）
    ctx.restore();
    ctx.restore();
  }
  function fxWhale(E, t, header) {
    var ctx = E.ctx, w = E.w, h = E.h;
    var surfY = header ? header.y + header.h : h * .3;
    var cx = w * .5, cy = surfY;
    if (t < .26) {
      // 水珠聚拢（从四周/下方汇聚成一小团水银）
      var p = easeInOut(seg(t, 0, .26));
      for (var i = 0; i < 42; i++) {
        var a = i * 2.399 + rnd(i) * .6;
        var r0 = (0.35 + rnd(i + 5) * .75) * Math.min(w, h) * .5;
        var rx = cx + Math.cos(a) * r0 * (1 - p * .96);
        var ry = cy + Math.sin(a) * r0 * .62 * (1 - p * .94) - (1 - p) * h * .08;
        bead(ctx, rx, ry, 1.4 + rnd(i + 9) * 2.6 * (1 - p * .35), .55 + p * .45);
      }
      // 聚合水面涟漪
      ctx.globalAlpha = p * .5;
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(cx, surfY, w * .1 + p * w * .24, 3 + p * 5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
      bead(ctx, cx, surfY - 2, 5 + p * 9, .9);
      return;
    }
    if (t < .62) {
      // 破水而出：从水面下钻出，弧线跃起
      var p2 = easeOut(seg(t, .26, .62));
      var L = w * 1.12, H = L * .42;
      var y2 = surfY + L * .55 - p2 * (L * .78) - Math.sin(p2 * Math.PI) * h * .06;
      var rot = lerp(0.55, -0.12, p2);
      // 水面（裁住身体下半，做出“出水”感）
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, w, surfY + 4); ctx.clip();
      drawWhale(ctx, cx, y2, L, H, rot, 0, 1, Math.sin(p2 * Math.PI * 2));
      ctx.restore();
      // 破水浪花
      var sp = seg(t, .26, .44);
      if (sp > 0 && sp < 1) {
        for (var k = 0; k < 16; k++) {
          var sx = cx + (rnd(k + 3) - .5) * w * .62;
          var sy = surfY - Math.sin(sp * Math.PI) * (12 + rnd(k + 7) * 34);
          bead(ctx, sx, sy, 1 + rnd(k + 11) * 2.2 * (1 - sp * .5), 1 - sp);
        }
      }
      // 水面亮线
      ctx.globalAlpha = .55;
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, surfY); ctx.bezierCurveTo(w * .3, surfY - 4, w * .65, surfY + 4, w, surfY - 1); ctx.stroke();
      ctx.globalAlpha = 1;
      return;
    }
    if (t < .82) {
      // 摆尾游过（横向滑过高光，尾鳍摆动）
      var p3 = seg(t, .62, .82);
      var ex = easeInOut(p3);
      var wx = lerp(-w * .35, w * 1.25, ex);
      var wy = surfY - Math.sin(ex * Math.PI) * h * .12 + h * .04;
      var L2 = w * .95, H2 = L2 * .4;
      var flex = Math.sin(p3 * Math.PI * 6);
      ctx.save();
      ctx.translate(wx, wy); ctx.rotate(lerp(.16, -.2, ex));
      // 尾摆：整体横向剪切
      ctx.transform(1, 0, flex * .05, 1, 0, 0);
      drawWhale(ctx, 0, 0, L2, H2, 0, 0, 1, flex);
      ctx.restore();
      // 拖尾水珠
      for (var j = 0; j < 14; j++) {
        var tx = wx - L2 * .5 - rnd(j + 2) * 60 * p3;
        var ty = wy + (rnd(j + 8) - .5) * H2 + rnd(j + 4) * 26 * p3;
        bead(ctx, tx, ty, 1 + rnd(j + 13) * 1.6, (1 - p3) * .75);
      }
      return;
    }
    // 散成水珠落下
    var q = seg(t, .82, 1);
    for (var d = 0; d < 36; d++) {
      var a2 = rnd(d + 1) * Math.PI * 2;
      var sp2 = 0.3 + rnd(d + 6) * .7;
      var dx = cx + Math.cos(a2) * w * .32 * sp2 * easeOut(q);
      var dy = surfY - h * .02 + Math.sin(a2) * h * .06 + (110 + rnd(d + 12) * 150) * q * q;
      bead(ctx, dx, dy, 1.4 + rnd(d + 21) * 3.2 * (1 - q * .3), 1 - q * .85);
    }
    ctx.globalAlpha = .35 * (1 - q);
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx, surfY + 4, w * .07 + q * w * .3, 3 + q * 6, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 1;
  }

  /* ================= 2. 水银巨鹿 ================= */
  function drawStag(ctx, x, y, sc, phase, alpha, awaken) {
    // 优雅的剪影鹿：长腿、长颈、细长头、分叉鹿角
    ctx.save();
    ctx.translate(x, y); ctx.scale(sc, sc);
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    var bodyG = ctx.createLinearGradient(0, -70, 0, 50);
    bodyG.addColorStop(0, '#f6f9fc'); bodyG.addColorStop(.35, '#cdd7e3'); bodyG.addColorStop(.7, '#7d8a9c'); bodyG.addColorStop(1, '#39424f');
    // 腿（两段带膝/踝）
    function leg(lx, ly, sw, front) {
      var a1 = Math.sin(phase + sw) * (front ? .32 : .24) + (front ? .05 : -.06);
      var a2 = Math.cos(phase + sw) * (front ? .24 : .18);
      var kx = lx + Math.sin(a1) * 26, ky = ly + Math.cos(a1) * 26;
      var fx2 = kx + Math.sin(a1 + a2) * 26, fy2 = ky + Math.cos(a1 + a2) * 26;
      ctx.strokeStyle = '#5a6578'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(kx, ky); ctx.lineTo(fx2, fy2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(kx, ky); ctx.stroke();
      // 蹄
      ctx.fillStyle = '#2a323d';
      ctx.beginPath(); ctx.moveTo(fx2, fy2); ctx.lineTo(fx2 + 5, fy2 + 3); ctx.lineTo(fx2 - 1, fy2 + 4); ctx.closePath(); ctx.fill();
    }
    // 后腿 / 前腿
    leg(-24, 12, 0, false); leg(-12, 14, 2.2, false);
    leg(24, 10, Math.PI, true); leg(34, 12, Math.PI + 2.2, true);
    // 身体
    ctx.fillStyle = bodyG;
    ctx.beginPath();
    ctx.moveTo(-38, -8);
    ctx.bezierCurveTo(-34, -26, -8, -32, 14, -28);
    ctx.bezierCurveTo(34, -25, 44, -14, 46, -4);
    ctx.bezierCurveTo(46, 8, 34, 16, 16, 16);
    ctx.bezierCurveTo(-4, 16, -26, 16, -38, 6);
    ctx.closePath(); ctx.fill();
    // 尾
    ctx.fillStyle = '#e8eef5';
    ctx.beginPath(); ctx.moveTo(-38, -12); ctx.quadraticCurveTo(-50, -18, -47, -2); ctx.quadraticCurveTo(-42, -4, -38, -4); ctx.closePath(); ctx.fill();
    // 颈 + 头
    var neckG = ctx.createLinearGradient(28, -60, 58, 0);
    neckG.addColorStop(0, '#f2f6fb'); neckG.addColorStop(.6, '#aab6c6'); neckG.addColorStop(1, '#4a5465');
    ctx.strokeStyle = neckG; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(32, -18); ctx.quadraticCurveTo(44, -36, 54, -52); ctx.stroke();
    ctx.save();
    ctx.translate(56, -54); ctx.rotate(-.25);
    ctx.fillStyle = neckG;
    ctx.beginPath();
    ctx.moveTo(-8, 4);
    ctx.bezierCurveTo(-10, -6, -2, -12, 10, -11);
    ctx.bezierCurveTo(20, -10, 24, -4, 19, 1);
    ctx.bezierCurveTo(13, 6, 0, 9, -8, 4);
    ctx.closePath(); ctx.fill();
    // 耳
    ctx.beginPath(); ctx.moveTo(-2, -10); ctx.quadraticCurveTo(-10, -18, -1, -15); ctx.quadraticCurveTo(3, -10, 0, -8); ctx.closePath(); ctx.fill();
    ctx.restore();
    // 鹿角（多叉 + 唤醒发光）
    var ag = ctx.createLinearGradient(50, -110, 90, -40);
    ag.addColorStop(0, '#ffffff'); ag.addColorStop(.5, '#cbd5e1'); ag.addColorStop(1, '#7c8a9c');
    ctx.strokeStyle = awaken > 0 ? '#f8fbff' : ag; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (awaken > 0) { ctx.shadowColor = 'rgba(186,230,253,' + (.9 * awaken) + ')'; ctx.shadowBlur = 12 * awaken; }
    function tine(pts, wd) {
      ctx.lineWidth = wd;
      ctx.beginPath();
      ctx.moveTo(54 + pts[0][0], -62 + pts[0][1]);
      for (var i = 1; i < pts.length; i++) ctx.lineTo(54 + pts[i][0], -62 + pts[i][1]);
      ctx.stroke();
    }
    tine([[0, 0], [-6, -22], [-18, -40], [-30, -52]], 3.2);
    tine([[-6, -22], [6, -36], [14, -50]], 2.2);
    tine([[-18, -40], [-34, -44]], 1.8);
    tine([[0, 0], [10, -20], [24, -34], [30, -50]], 2.8);
    tine([[10, -20], [22, -18], [34, -16]], 1.8);
    tine([[24, -34], [38, -40]], 1.6);
    ctx.shadowBlur = 0;
    // 唤醒光纹（沿鹿角上升的光点）
    if (awaken > 0) {
      for (var k = 0; k < 8; k++) {
        var ph = (k / 8 + awaken * 2) % 1;
        bead(ctx, 54 + lerp(-26, 26, k / 7), -62 - 46 * ph, 1.3 * (1 - ph * .5), awaken * (1 - ph * .6));
      }
    }
    ctx.restore();
  }
  function fxDeer(E, t) {
    var ctx = E.ctx, w = E.w, h = E.h;
    var groundY = h * .76;
    var sc = Math.max(.62, Math.min(1, w / 300)) * Math.min(w, h) * .0034;
    if (t < .22) {
      // 蹄印与踏尘
      var n = 6;
      for (var i = 0; i < n; i++) {
        var ti = seg(t, i * .028, i * .028 + .12);
        if (ti <= 0) continue;
        var px = w * .16 + i * w * .12, py = groundY + Math.sin(i * 1.7) * 8;
        ctx.globalAlpha = ti * .55;
        ctx.strokeStyle = '#b8c4d3'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(px, py, 8 + ti * 10, 3 + ti * 4, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = ti * .8;
        ctx.fillStyle = '#8b98aa';
        ctx.beginPath(); ctx.ellipse(px, py, 3.2, 3.8, -.2, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        dust(ctx, px, py, 6, 16, ti, '#cbd5e1', i * 17);
      }
      return;
    }
    if (t < .62) {
      var p = easeInOut(seg(t, .22, .62));
      var walkPhase = seg(t, .22, .62) * Math.PI * 6;
      var x = lerp(w * 1.08, w * .58, p);
      // 地面阴影
      ctx.globalAlpha = .22; ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.ellipse(x + 4 * sc, groundY + 18 * sc, 54 * sc, 8 * sc, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      drawStag(ctx, x, groundY - 4 * sc, sc, walkPhase, 1, 0);
      return;
    }
    if (t < .82) {
      // 站定 → 抬头 → 鹿角唤醒发光
      var q = seg(t, .62, .82);
      var awaken = smooth(seg(t, .64, .8));
      var x2 = w * .58;
      var lift = Math.sin(q * Math.PI) * 4 * sc;
      ctx.globalAlpha = .22; ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.ellipse(x2 + 4 * sc, groundY + 18 * sc, 54 * sc, 8 * sc, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      drawStag(ctx, x2, groundY - 4 * sc - lift, sc, 0, 1, awaken);
      // 唤醒光环
      if (awaken > 0) {
        ctx.globalAlpha = awaken * .35;
        ctx.strokeStyle = '#bae6fd'; ctx.lineWidth = 1.2;
        for (var r = 0; r < 2; r++) {
          ctx.beginPath(); ctx.ellipse(x2 + 18 * sc, groundY - 100 * sc, 34 * sc + r * 22 * sc * awaken, 12 * sc + r * 8 * sc, -.2, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        dust(ctx, x2 + 18 * sc, groundY - 110 * sc, 14, 42 * sc, q, '#e0f2fe', 31);
      }
      return;
    }
    // 化作光尘
    var f = seg(t, .82, 1);
    var x3 = w * .58;
    ctx.globalAlpha = 1 - f;
    drawStag(ctx, x3, groundY - 4 * sc - f * 18 * sc, sc, 0, 1 - f * .4, 1 - f);
    ctx.globalAlpha = 1;
    for (var d = 0; d < 28; d++) {
      var ax = x3 + (rnd(d + 2) - .5) * 90 * sc;
      var ay = groundY - (20 + rnd(d + 5) * 120) * sc - f * (30 + rnd(d + 8) * 60) * sc;
      ctx.globalAlpha = (1 - f) * .75;
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.arc(ax, ay, 1 + rnd(d + 9) * 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  /* ================= 3. 液态金属环 ================= */
  function fxRing(E, t, items, header) {
    var ctx = E.ctx, w = E.w, h = E.h;
    var targets = [];
    if (header) targets.push({ r: header, kind: 'h' });
    for (var i = 0; i < items.length; i++) targets.push({ r: items[i], kind: 'i' });
    if (!targets.length) return;
    var total = targets.length;
    var per = .62 / total;
    if (t < .16) {
      // 水银滴聚成金属环
      var p = easeOut(seg(t, 0, .16));
      var x0 = w * .5, y0 = -6;
      ctx.save();
      ctx.globalAlpha = p;
      ctx.translate(x0, y0);
      ctx.rotate(-.3);
      ctx.beginPath(); ctx.ellipse(0, 0, 8 + p * w * .34, 6 + p * 6, 0, 0, Math.PI * 2);
      ctx.strokeStyle = chromeGrad(ctx, -w * .3, 0, w * .3, 0);
      ctx.lineWidth = 3 + p * 6; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-4, -3, (8 + p * w * .34) * .8, (6 + p * 6) * .6, 0, Math.PI * 1.05, Math.PI * 1.6);
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.restore();
      return;
    }
    // 逐个穿过 header / 按钮：金属环张成对应形状 → 液态高光扫过文字 → 收拢继续下行
    var idx = Math.min(total - 1, Math.floor(seg(t, .16, .78) * total));
    var local = seg(t, .16 + idx * per, .16 + (idx + 1) * per);
    var tg = targets[idx], r = tg.r;
    var enter = smooth(seg(local, 0, .34)), mid = smooth(seg(local, .3, .68)), leave = smooth(seg(local, .66, 1));
    var cx = r.x + r.w * .5, cy = r.y + r.h * .5;
    var rx = lerp(w * .32, r.w * .5 + 6, enter) * lerp(1, .32, leave);
    var ry = lerp(8, r.h * .52 + 4, enter) * lerp(1, .28, leave);
    // 液态金属扫光（穿过按钮/字体）
    var sweep = seg(local, .22, .8);
    if (sweep > 0) {
      ctx.save();
      rrect(ctx, r.x - 2, r.y - 1, r.w + 4, r.h + 2, 10); ctx.clip();
      var bx = r.x - r.w * .55 + sweep * r.w * 2.1;
      var lg = ctx.createLinearGradient(bx - r.w * .45, 0, bx + r.w * .45, 0);
      lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(.35, 'rgba(203,213,225,.35)');
      lg.addColorStop(.5, 'rgba(255,255,255,.85)'); lg.addColorStop(.65, 'rgba(148,163,184,.4)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = lg;
      ctx.fillRect(r.x - 2, r.y - 1, r.w + 4, r.h + 2);
      // 细波纹
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(bx, r.y); ctx.lineTo(bx, r.y + r.h); ctx.stroke();
      ctx.restore();
    }
    // 金属环本体（可变椭圆）
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(t * Math.PI * 4) * .05);
    var rg = chromeGrad(ctx, -rx, 0, rx, 0);
    ctx.strokeStyle = rg; ctx.lineWidth = Math.max(3, 8 * (1 - leave * .5));
    ctx.shadowColor = 'rgba(148,163,184,.55)'; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.ellipse(0, 0, Math.max(2, rx), Math.max(2, ry), 0, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    // 高光弧
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(0, 0, Math.max(2, rx * .94), Math.max(2, ry * .9), 0, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, Math.max(2, rx * .94), Math.max(2, ry * .9), 0, Math.PI * .1, Math.PI * .35); ctx.stroke();
    ctx.restore();
    // 沿途水珠
    for (var d = 0; d < 5; d++) {
      bead(ctx, cx + (rnd(d + idx * 5) - .5) * r.w * .8, cy + r.h * .3 + leave * r.h * .5 + d * 4, 1.2 + rnd(d + 2) * 1.4, (1 - leave) * .7);
    }
    // 收尾：环塌缩成水珠消失
    if (t > .82) {
      var q = seg(t, .82, 1);
      bead(ctx, w * .5, h * .5 + q * 20, 5 * (1 - q) + 1, 1 - q);
    }
  }

  /* ================= 4. 液态黑龙 ================= */
  function dragonPoints(items, p, w, dir) {
    // 沿每个菜单绕圈，逐步推进（p 0..1）
    var pts = [], widths = [];
    var total = Math.max(1, items.length);
    var steps = 96;
    var upto = p * (total * 1.02);
    for (var k = 0; k < steps; k++) {
      var u = (k / (steps - 1)) * upto;
      if (u > total + .02) break;
      var idx = Math.min(total - 1, Math.floor(u));
      var it = items[idx] || { x: 6, y: 60, w: w - 12, h: 38 };
      var lc = u - idx;
      var cy = it.y + it.h * .5;
      var ang = lc * Math.PI * 2 * 1.25 + idx * .9;
      var x = it.x + it.w * .5 + Math.cos(ang) * (it.w * .46);
      var y = cy + Math.sin(ang) * (it.h * 1.02);
      pts.push([x, y]);
      widths.push(4 + 5.2 * Math.sin(Math.PI * Math.min(1, u / 1.4)) + 1.2 * Math.sin(u * 9));
    }
    return { pts: pts, widths: widths };
  }
  function drawDragonHead(ctx, x, y, ang, s, mouth, alpha) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.globalAlpha = alpha == null ? 1 : alpha;
    // 角
    ctx.strokeStyle = '#0b121c'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, -7); ctx.bezierCurveTo(-10, -16, -18, -18, -24, -13); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -8); ctx.bezierCurveTo(-2, -19, -8, -24, -16, -23); ctx.stroke();
    // 须
    ctx.strokeStyle = 'rgba(148,163,184,.5)'; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(16, 3); ctx.bezierCurveTo(34, 8, 44, 2, 52, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, 6); ctx.bezierCurveTo(34, 14, 46, 12, 54, 8); ctx.stroke();
    // 上颚
    ctx.fillStyle = inkGrad(ctx, -20, -12, 28, 12);
    ctx.beginPath();
    ctx.moveTo(-18, -2);
    ctx.bezierCurveTo(-8, -12, 12, -12, 30, -4);
    ctx.bezierCurveTo(34, -2, 34, 1, 28, 2);
    ctx.bezierCurveTo(12, 0, -4, 2, -18, 4);
    ctx.closePath(); ctx.fill();
    // 下颚（张合）
    ctx.save(); ctx.rotate(mouth * .5);
    ctx.beginPath();
    ctx.moveTo(-16, 3);
    ctx.bezierCurveTo(-4, 6, 12, 8, 26, 6);
    ctx.bezierCurveTo(20, 12, 4, 14, -12, 10);
    ctx.closePath(); ctx.fill();
    // 牙
    ctx.fillStyle = 'rgba(226,232,240,.85)';
    ctx.beginPath(); ctx.moveTo(18, 1); ctx.lineTo(20, 5); ctx.lineTo(22, 2); ctx.closePath(); ctx.fill();
    ctx.restore();
    // 鳞片高光
    ctx.strokeStyle = 'rgba(148,197,255,.35)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(-12, -6); ctx.bezierCurveTo(0, -10, 12, -8, 24, -3); ctx.stroke();
    ctx.restore();
  }
  function fxDragon(E, t, items, w, h, dir) {
    var ctx = E.ctx;
    if (!items.length) items = [{ x: 8, y: h * .3, w: w - 16, h: 38 }];
    var first = items[0];
    // 随机方向入场偏移
    var ox = 0, oy = 0;
    if (dir === 'l') ox = -w * .2; else if (dir === 'r') ox = w * .2; else if (dir === 't') oy = -h * .2; else oy = h * .2;
    if (t < .16) {
      // 从边缘探入
      var p0 = easeOut(seg(t, 0, .16));
      var dp0 = dragonPoints(items, .22 * p0, w, dir);
      ctx.save(); ctx.translate(ox * (1 - p0), oy * (1 - p0));
      ribbonPath(ctx, dp0.pts, dp0.widths, inkGrad(ctx, 0, 0, w, h));
      if (dp0.pts.length) drawDragonHead(ctx, dp0.pts[dp0.pts.length - 1][0], dp0.pts[dp0.pts.length - 1][1], 0, 1, .2, 1);
      ctx.restore();
      return;
    }
    if (t < .62) {
      // 缠绕每个菜单
      var p = easeOut(seg(t, .16, .62)) * .98 + .02;
      var dp = dragonPoints(items, p, w, dir);
      ctx.save(); ctx.translate(ox * .1 * (1 - p), oy * .1 * (1 - p));
      // 先画暗影（后方绕圈）
      ctx.save(); ctx.globalAlpha = .5;
      for (var i = 0; i < dp.pts.length; i++) {
        if (i % 2 === 0) { ctx.fillStyle = '#0b121c'; ctx.beginPath(); ctx.arc(dp.pts[i][0], dp.pts[i][1] + 4, dp.widths[i] * .42, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.restore();
      ribbonPath(ctx, dp.pts, dp.widths, inkGrad(ctx, 0, 0, w, h));
      // 鳞光
      ctx.strokeStyle = 'rgba(148,197,255,.28)'; ctx.lineWidth = 1;
      for (var j = 0; j < dp.pts.length - 1; j += 2) {
        ctx.beginPath();
        ctx.arc(dp.pts[j][0], dp.pts[j][1] - dp.widths[j] * .18, dp.widths[j] * .34, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      }
      if (dp.pts.length > 1) {
        var a = dp.pts[dp.pts.length - 1], b = dp.pts[dp.pts.length - 2];
        drawDragonHead(ctx, a[0], a[1], Math.atan2(a[1] - b[1], a[0] - b[0]), 1, .25 + Math.sin(t * 9) * .08, 1);
      }
      ctx.restore();
      return;
    }
    if (t < .74) {
      // 拉远镜头（整体缩小）
      var q = easeInOut(seg(t, .62, .74));
      var sc = 1 - q * .24;
      ctx.save();
      ctx.translate(w * .5, h * .5); ctx.scale(sc, sc); ctx.translate(-w * .5, -h * .5);
      var dp2 = dragonPoints(items, 1, w, dir);
      ribbonPath(ctx, dp2.pts, dp2.widths, inkGrad(ctx, 0, 0, w, h));
      if (dp2.pts.length) drawDragonHead(ctx, dp2.pts[dp2.pts.length - 1][0], dp2.pts[dp2.pts.length - 1][1], -1.2, 1, .3, 1);
      ctx.restore();
      return;
    }
    // 扑向第一个按钮 → 吞掉 → 吐出 → 消散
    var q2 = seg(t, .74, 1);
    var fly = smooth(seg(q2, 0, .22)), coverIn = seg(q2, .2, .34), hold = seg(q2, .36, .52), spit = smooth(seg(q2, .56, .78)), fade = seg(q2, .8, 1);
    var cx = first.x + first.w * .5, cy = first.y + first.h * .5;
    var fx2 = lerp(w * .5, cx, fly) + (1 - fly) * ox * .2, fy2 = lerp(-h * .1, cy, fly) + (1 - fly) * oy * .1;
    // 残余身体（从远处拉过来）
    if (fly < 1) {
      var trail = [];
      var tw = [];
      for (var k3 = 0; k3 < 22; k3++) {
        var u3 = k3 / 21;
        trail.push([lerp(fx2 - 130 * (1 - u3), fx2, u3 * .9), lerp(fy2 - 70 * (1 - u3), fy2, u3 * .9) + Math.sin(u3 * 8 + t * 20) * 12]);
        tw.push(10 * (1 - u3 * .8));
      }
      ribbonPath(ctx, trail, tw, inkGrad(ctx, fx2 - 130, fy2 - 70, fx2, fy2));
    }
    // 吞掉的白色遮罩（和抽屉底同色），吐出时擦掉
    var cover = coverIn * (1 - spit);
    if (cover > 0) {
      ctx.save(); ctx.globalAlpha = cover;
      ctx.fillStyle = '#ffffff';
      rrect(ctx, first.x - 6, first.y - 3, first.w + 12, first.h + 6, Math.min(14, first.h / 2)); ctx.fill();
      // 咬痕
      ctx.globalAlpha = cover * .5;
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(first.x + 8, first.y + 3); ctx.bezierCurveTo(first.x + first.w * .45, first.y + first.h * .5, first.x + first.w * .55, first.y + first.h * .5, first.x + first.w - 8, first.y + first.h - 3); ctx.stroke();
      ctx.restore();
    }
    // 龙头
    var mouth = 1 - hold * .92 + spit * .5;
    drawDragonHead(ctx, fx2, fy2, 0, 1.15, mouth, 1 - fade);
    // 吞吐时的墨珠 / 墨雾
    if (q2 > .5) {
      for (var d = 0; d < 14; d++) {
        var a2 = rnd(d + 3) * Math.PI * 2, rr2 = (6 + spit * 34) * (0.5 + rnd(d + 7));
        ctx.globalAlpha = (1 - fade) * .8;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(cx + Math.cos(a2) * rr2, cy + Math.sin(a2) * rr2 * .55, 1.3 + rnd(d + 5) * 1.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    if (fade > 0) {
      ctx.save(); ctx.globalAlpha = fade * .35;
      dust(ctx, fx2, fy2, 24, 46, fade, '#0f172a', 71);
      ctx.restore();
    }
  }

  /* ================= 5. 长毛白虎 ================= */
  function drawTiger(ctx, x, y, sc, alpha, pose, roar) {
    // 白虎剪影：厚实肩背、长毛颈圈、虎纹、长尾；无卡通五官
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = alpha == null ? 1 : alpha;
    var fur = furGrad(ctx, 0, -70, 0, 40);
    var dark = '#2b3440';
    // 尾
    ctx.strokeStyle = 'rgba(226,232,240,.9)'; ctx.lineCap = 'round'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-44, -16); ctx.bezierCurveTo(-74, -30, -82, -4, -66, 14 + pose * 4); ctx.stroke();
    ctx.strokeStyle = dark; ctx.lineWidth = 2;
    for (var s = 0; s < 4; s++) {
      var tx = -50 - s * 7, ty = -20 + s * 8;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx - 5, ty + 3); ctx.stroke();
    }
    // 腿（两段）
    function leg2(lx, ly, sw, f) {
      var a1 = Math.sin(pose + sw) * .28 + (f ? .08 : -.05);
      var a2 = Math.cos(pose + sw) * .22;
      var kx = lx + Math.sin(a1) * 22, ky = ly + Math.cos(a1) * 22;
      var px = kx + Math.sin(a1 + a2) * 20, py = ky + Math.cos(a1 + a2) * 20;
      ctx.strokeStyle = '#dbe3ec'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(kx, ky); ctx.lineTo(px, py); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx - 1, ly); ctx.lineTo(kx - 1, ky); ctx.stroke();
      // 掌
      ctx.fillStyle = '#e8eef5';
      ctx.beginPath(); ctx.ellipse(px + 3, py + 2, 9, 5, .1, 0, Math.PI * 2); ctx.fill();
      // 爪
      ctx.fillStyle = '#ffffff';
      for (var c = 0; c < 3; c++) {
        ctx.beginPath(); ctx.moveTo(px + 2 + c * 4, py + 4); ctx.lineTo(px + 5 + c * 4, py + 9); ctx.lineTo(px + 7 + c * 4, py + 4); ctx.closePath(); ctx.fill();
      }
    }
    leg2(-30, 12, 0, false); leg2(-14, 14, 2.4, false); leg2(26, 10, Math.PI, true); leg2(38, 12, Math.PI + 2.4, true);
    // 躯干 + 肩
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.moveTo(-40, -8);
    ctx.bezierCurveTo(-38, -34, -10, -40, 16, -34);
    ctx.bezierCurveTo(40, -29, 50, -12, 48, 4);
    ctx.bezierCurveTo(46, 16, 30, 20, 10, 18);
    ctx.bezierCurveTo(-12, 18, -34, 16, -40, 4);
    ctx.closePath(); ctx.fill();
    // 颈部鬃毛（锯齿毛簇）
    ctx.beginPath();
    var nx0 = 30, ny0 = -20;
    for (var f2 = 0; f2 <= 10; f2++) {
      var ang = -1.15 + f2 * .23;
      var rr = (f2 % 2 === 0) ? 34 : 25;
      ctx.lineTo(nx0 + Math.cos(ang) * rr, ny0 + Math.sin(ang) * rr * .8);
    }
    ctx.lineTo(nx0, ny0); ctx.closePath(); ctx.fillStyle = '#f6f9fc'; ctx.fill();
    // 头
    ctx.save();
    ctx.translate(nx0 + 8, ny0 - 6); ctx.rotate(roar ? -.18 : .05);
    ctx.fillStyle = fur;
    ctx.beginPath();
    ctx.moveTo(-12, -10);
    ctx.bezierCurveTo(-4, -18, 12, -16, 18, -6);
    ctx.bezierCurveTo(22, 0, 18, 9, 8, 11);
    ctx.bezierCurveTo(-2, 13, -12, 8, -14, 0);
    ctx.closePath(); ctx.fill();
    // 耳
    ctx.beginPath(); ctx.moveTo(-8, -12); ctx.lineTo(-12, -22); ctx.lineTo(-1, -15); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, -15); ctx.lineTo(10, -24); ctx.lineTo(15, -13); ctx.closePath(); ctx.fill();
    // 虎纹（脸颊/额头）
    ctx.strokeStyle = 'rgba(30,41,59,.75)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-2, -11); ctx.lineTo(-1, -5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3, -12); ctx.lineTo(4, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -12); ctx.lineTo(9, -7); ctx.stroke();
    // 嘴（咆哮时张开）
    if (roar) {
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.moveTo(6, 3); ctx.bezierCurveTo(14, 4, 22, 6, 26, 10); ctx.bezierCurveTo(18, 14, 8, 12, 4, 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(12, 5); ctx.lineTo(14, 9); ctx.lineTo(16, 5); ctx.closePath(); ctx.fill();
    } else {
      ctx.strokeStyle = 'rgba(71,85,105,.8)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(6, 5); ctx.lineTo(14, 5); ctx.stroke();
    }
    ctx.restore();
    // 躯干虎纹
    ctx.strokeStyle = 'rgba(30,41,59,.72)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    for (var k = 0; k < 6; k++) {
      var sx = -28 + k * 11, sy = -30 + (k % 2) * 5;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx + 3, sy + 10, sx + 2, sy + 18, sx - 2, sy + 24); ctx.stroke();
    }
    // 背部高光
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-32, -26); ctx.bezierCurveTo(-10, -36, 18, -34, 38, -22); ctx.stroke();
    ctx.restore();
  }
  function fxTiger(E, t, items, header) {
    var ctx = E.ctx, w = E.w, h = E.h;
    var hd = header || { x: 0, y: 0, w: w, h: Math.min(132, h * .34) };
    var list = items.length ? items : [];
    var cxH = hd.x + hd.w * .52, cyH = hd.y + hd.h * .5;
    if (t < .16) {
      // 三道爪痕撕开顶部图片
      var p = seg(t, 0, .16);
      ctx.save();
      for (var i = 0; i < 3; i++) {
        var lp = seg(p, i * .1, i * .1 + .55);
        if (lp <= 0) continue;
        var x0 = hd.x + hd.w * (.1 + i * .22), y0 = hd.y + hd.h * .08;
        var x1 = x0 + hd.w * .46, y1 = y0 + hd.h * .92;
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(15,23,42,.35)'; ctx.lineWidth = 11 - i * 2;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, lp), lerp(y0, y1, lp)); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 5 - i;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(lerp(x0, x1, lp), lerp(y0, y1, lp)); ctx.stroke();
      }
      // 撕口（白底裂开 + 碎屑）
      var g = smooth(seg(p, .35, 1));
      if (g > 0) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(cxH - hd.w * .26, cyH - hd.h * .1);
        ctx.lineTo(cxH + hd.w * .2, cyH - hd.h * .2);
        ctx.lineTo(cxH + hd.w * .26, cyH + hd.h * .34 * g);
        ctx.lineTo(cxH - hd.w * .2, cyH + hd.h * .42 * g);
        ctx.closePath(); ctx.fill();
        // 撕裂边缘
        ctx.strokeStyle = 'rgba(148,163,184,.6)'; ctx.lineWidth = 1;
        ctx.stroke();
      }
      dust(ctx, cxH, cyH + hd.h * .1, 10, 20, g, '#cbd5e1', 5);
      ctx.restore();
      return;
    }
    if (t < .28) {
      // 白虎从撕口爬出来
      var p2 = smooth(seg(t, .16, .28));
      var sy = lerp(cyH - hd.h * .2, h * .42, p2);
      var sc2 = Math.max(.55, Math.min(1, w / 300)) * Math.min(w, h) * .0036;
      drawTiger(ctx, cxH, sy - 30 * sc2, sc2 * (.7 + p2 * .3), p2, p2 * 3.5, false);
      // 撕口白边残留
      ctx.fillStyle = 'rgba(255,255,255,' + (1 - p2 * .6) + ')';
      ctx.beginPath();
      ctx.moveTo(cxH - hd.w * .22, cyH - hd.h * .1); ctx.lineTo(cxH + hd.w * .18, cyH - hd.h * .16);
      ctx.lineTo(cxH + hd.w * .1, cyH + hd.h * .05); ctx.closePath(); ctx.fill();
      return;
    }
    if (t < .76) {
      // 一脚一个踩碎按钮
      var step = seg(t, .28, .76);
      var n = Math.max(1, list.length);
      var u = step * n;
      var cur = Math.min(n - 1, Math.floor(u));
      var sc = Math.max(.52, Math.min(1, w / 300)) * Math.min(w, h) * .0032;
      for (var j = 0; j < list.length; j++) {
        if (u < j) break;
        var it = list[j];
        var lp2 = clamp01(u - j);
        var cover = smooth(seg(lp2, .18, .42));
        if (cover > 0) {
          ctx.save(); ctx.globalAlpha = cover;
          ctx.fillStyle = '#ffffff';
          rrect(ctx, it.x - 5, it.y - 3, it.w + 10, it.h + 6, Math.min(14, it.h / 2)); ctx.fill();
          // 裂纹
          ctx.globalAlpha = cover * .5;
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1;
          ctx.beginPath();
          var mx = it.x + it.w * .5, my = it.y + it.h * .5;
          for (var c = 0; c < 5; c++) {
            var a = c * 1.3 + .4;
            ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a) * it.w * .45 * cover, my + Math.sin(a) * it.h * .5 * cover);
          }
          ctx.stroke();
          // 碎屑
          for (var s2 = 0; s2 < 7; s2++) {
            var a3 = s2 * .9 + j;
            var d = 8 + cover * 22;
            ctx.globalAlpha = cover * .8;
            ctx.fillStyle = '#e2e8f0';
            ctx.save(); ctx.translate(mx + Math.cos(a3) * d, my + Math.sin(a3) * d * .6); ctx.rotate(a3 * 2);
            ctx.fillRect(-2.5, -2.5, 5, 5); ctx.restore();
          }
          ctx.restore();
        }
        // 虎站在当前按钮上踏步
        if (j === cur) {
          var stomp = Math.sin(lp2 * Math.PI * 2) * 3 * sc;
          ctx.globalAlpha = .2; ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.ellipse(it.x + it.w * .5, it.y + it.h + 4, 34 * sc, 5 * sc, 0, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 1;
          drawTiger(ctx, it.x + it.w * .5, it.y - 16 * sc + stomp, sc, 1, lp2 * 8 + j * 2, false);
        }
      }
      return;
    }
    if (t < .92) {
      // 咆哮
      var q = seg(t, .76, .92);
      var rx0 = w * .5, ry0 = h * .44;
      var sc3 = Math.max(.6, Math.min(1, w / 300)) * Math.min(w, h) * .0038;
      drawTiger(ctx, rx0, ry0 + 26 * sc3, sc3, 1, 0, 1);
      for (var r = 0; r < 3; r++) {
        var lr = seg(q, r * .15, r * .15 + .65);
        if (lr <= 0) continue;
        ctx.strokeStyle = 'rgba(203,213,225,' + (1 - lr) * .65 + ')'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(rx0, ry0 - 8, 18 + lr * w * .8, 10 + lr * w * .55, 0, 0, Math.PI * 2); ctx.stroke();
      }
      dust(ctx, rx0, ry0 - 8, 26, 70, q, '#e2e8f0', 19);
      return;
    }
    // 白虎退去、按钮恢复（白遮罩淡出）
    var f3 = seg(t, .92, 1);
    for (var k2 = 0; k2 < list.length; k2++) {
      var it2 = list[k2];
      if (f3 < .7) {
        ctx.globalAlpha = 1 - smooth(f3 / .7);
        ctx.fillStyle = '#ffffff';
        rrect(ctx, it2.x - 5, it2.y - 3, it2.w + 10, it2.h + 6, Math.min(14, it2.h / 2)); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    // 残留白雾
    ctx.globalAlpha = (1 - f3) * .35;
    dust(ctx, w * .5, h * .42, 18, 60, f3, '#ffffff', 37);
    ctx.globalAlpha = 1;
  }

  window.FzDrawerFx = {
    play: function (drawerEl, kind, opt) {
      if (!drawerEl || !kind) return;
      opt = opt || {};
      if (drawerEl.__fzFxTimer) { cancelAnimationFrame(drawerEl.__fzFxTimer); drawerEl.__fzFxTimer = 0; }
      var oldCv = drawerEl.querySelector('canvas.fzfxc');
      if (oldCv && oldCv.parentNode) oldCv.parentNode.removeChild(oldCv);
      var E = makeCanvas(drawerEl);
      var headerEl = drawerEl.querySelector(opt.header || '.fz-dhead');
      var itemEls = Array.prototype.slice.call(drawerEl.querySelectorAll(opt.items || '.fz-ditems button'));
      var header = relRect(headerEl, drawerEl);
      var items = [];
      for (var i = 0; i < itemEls.length; i++) {
        var last = itemEls[i].classList && itemEls[i].classList.contains('exit');
        if (last && itemEls.length > 1) continue;
        var rr = relRect(itemEls[i], drawerEl);
        if (rr && rr.h > 0) items.push(rr);
      }
      var dur = { whale: 3600, deer: 4000, ring: 2800, dragon: 4600, tiger: 4800 }[kind] || 2800;
      var dirs = ['l', 'r', 't', 'b'];
      var rndDir = dirs[Math.floor(Math.random() * dirs.length)];
      var t0 = performance.now();
      function frame(now) {
        var p = clamp01((now - t0) / dur);
        E.ctx.clearRect(0, 0, E.w, E.h);
        try {
          if (kind === 'whale') fxWhale(E, p, header);
          else if (kind === 'deer') fxDeer(E, p);
          else if (kind === 'ring') fxRing(E, p, items, header);
          else if (kind === 'dragon') fxDragon(E, p, items, E.w, E.h, rndDir);
          else if (kind === 'tiger') fxTiger(E, p, items, header);
        } catch (err) { }
        if (p < 1) {
          drawerEl.__fzFxTimer = requestAnimationFrame(frame);
        } else {
          drawerEl.__fzFxTimer = 0;
          if (E.cv.parentNode) E.cv.parentNode.removeChild(E.cv);
          if (typeof opt.onDone === 'function') { try { opt.onDone(); } catch (e) { } }
        }
      }
      drawerEl.__fzFxTimer = requestAnimationFrame(frame);
    }
  };
})();
