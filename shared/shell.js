/* 云壳共享前端能力：iOS(WKWebView) 与 桌面端(Tauri) 都注入这一份脚本
 * 读取 window.__FZ_CFG__ / __FZ_CFG_URL__ / __FZ_VER__ / __FZ_NAME__
 * 实现：顶部标题栏、底部工具栏、侧边栏、悬浮菜单、公告弹窗、引导页、顶部进度条、离线条、返回快捷键、复制/分享/默认动作、自动拉最新网址、检查更新
 */
(function () {
  if (window.__FZ_SHELL_READY) return;
  window.__FZ_SHELL_READY = 1;
  var CFG = window.__FZ_CFG__ || {};
  var FEAT = CFG.feat || {};
  var OPTS = CFG.opts || {};
  var NAME = window.__FZ_NAME__ || CFG.name || document.title || 'App';
  var HOME = CFG.web_url || window.__FZ_APP_URL__ || (location.origin + '/');
  var CFG_URL = window.__FZ_CFG_URL__ || '';
  var APP_VER = window.__FZ_VER__ || CFG.ver || '1.0.0';
  var ICON = { home: '⌂', back: '‹', forward: '›', refresh: '↻', share: '↗', copy: '⧉', browser: '◎', clear: '⌫', exit: '⏻', link: '🔗', star: '★', user: '☺', search: '⌕', menu: '≡', dot: '•' };

  function css() {
    var s = document.createElement('style');
    s.id = 'fz-shell-style';
    s.textContent = [
      '.fz-top{position:fixed;left:0;right:0;top:0;height:48px;z-index:2147483000;display:flex;align-items:center;padding:0 8px;box-sizing:border-box;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif;box-shadow:0 1px 0 rgba(0,0,0,.06)}',
      '.fz-top button{background:none;border:0;font-size:20px;line-height:1;padding:8px 10px;cursor:pointer;color:inherit}',
      '.fz-top .fz-top-t{flex:1;min-width:0;text-align:center;font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 6px}',
      '.fz-bot{position:fixed;left:0;right:0;bottom:0;height:54px;z-index:2147483000;display:flex;align-items:stretch;box-sizing:border-box;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif;box-shadow:0 -1px 0 rgba(0,0,0,.08)}',
      '.fz-bot button{flex:1;min-width:0;background:none;border:0;font-size:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;padding:4px 2px;line-height:1.25}',
      '.fz-bot button b{font-size:18px;font-weight:400;line-height:1.1}',
      '.fz-bot button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}',
      '.fz-fab{position:fixed;right:16px;bottom:18px;width:46px;height:46px;border-radius:50%;border:0;z-index:2147483000;color:#fff;font-size:22px;line-height:1;box-shadow:0 8px 20px rgba(0,0,0,.25);cursor:pointer}',
      '.fz-fab.fz-has-bot{bottom:70px}',
      '.fz-mlist{position:fixed;right:16px;z-index:2147483000;background:#fff;border-radius:14px;box-shadow:0 12px 34px rgba(0,0,0,.22);padding:6px;display:none;min-width:136px;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif}',
      '.fz-mlist.on{display:block}',
      '.fz-mlist button{display:flex;align-items:center;width:100%;border:0;background:none;padding:9px 10px;border-radius:9px;font-size:13px;color:#1f2937;cursor:pointer;text-align:left}',
      '.fz-mlist button:hover{background:#eef7f2}',
      '.fz-mlist button b{font-weight:400;width:22px;font-size:15px;text-align:center}',
      '.fz-dmask{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(15,23,42,.45);z-index:2147483000;display:none}',
      '.fz-dmask.on{display:block}',
      '.fz-drawer{position:fixed;left:0;top:0;bottom:0;width:76%;max-width:300px;background:#fff;z-index:2147483001;transform:translateX(-102%);transition:transform .22s ease;display:flex;flex-direction:column;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif}',
      '.fz-dmask.on .fz-drawer{transform:none}',
      '.fz-dhead{height:132px;flex:none;background:linear-gradient(135deg,#FFC178,#F39C4A);color:#fff;display:flex;align-items:flex-end;padding:14px 16px;box-sizing:border-box;font-size:17px;font-weight:700;background-size:cover;background-position:center}',
      '.fz-ditems{flex:1;overflow-y:auto;padding:8px}',
      '.fz-ditems button{display:flex;align-items:center;width:100%;border:0;background:none;padding:12px 10px;border-radius:10px;font-size:14px;color:#1f2937;text-align:left;cursor:pointer}',
      '.fz-ditems button:active{background:#eef7f2}',
      '.fz-ditems button b{font-weight:400;width:26px;font-size:17px;text-align:center;color:#129A68}',
      '.fz-modal-mask{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(15,23,42,.55);z-index:2147483002;display:none;align-items:center;justify-content:center;padding:20px;box-sizing:border-box}',
      '.fz-modal-mask.on{display:flex}',
      '.fz-modal{background:#fff;border-radius:16px;width:100%;max-width:360px;max-height:80vh;overflow:auto;padding:20px 18px 16px;box-sizing:border-box;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif}',
      '.fz-modal h3{margin:0 0 10px;font-size:17px;font-weight:800;color:#111827;text-align:center}',
      '.fz-modal .fz-mbody{font-size:13.5px;line-height:1.75;color:#374151;word-break:break-word}',
      '.fz-modal .fz-mbody p{margin:0 0 6px}',
      '.fz-modal .fz-mbtn{margin-top:16px;width:100%;height:42px;border:0;border-radius:999px;background:linear-gradient(180deg,#20BE80,#13A96B);color:#fff;font-size:15px;font-weight:700;cursor:pointer}',
      '.fz-guide{position:fixed;left:0;top:0;right:0;bottom:0;background:#fff;z-index:2147483003;display:flex;flex-direction:column;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif}',
      '.fz-gsl{flex:1;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch}',
      '.fz-gsl>div{flex:0 0 100%;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;text-align:center}',
      '.fz-gsl img{max-width:86%;max-height:60vh;border-radius:14px}',
      '.fz-gfoot{padding:10px 18px 24px;text-align:center}',
      '.fz-gfoot .fz-gdots{margin-bottom:10px}',
      '.fz-gfoot .fz-gdots i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#d7dde6;margin:0 3px}',
      '.fz-gfoot .fz-gdots i.on{background:#18B67A}',
      '.fz-gbtn{height:44px;padding:0 40px;border:0;border-radius:999px;background:linear-gradient(180deg,#20BE80,#13A96B);color:#fff;font-size:15px;font-weight:700;cursor:pointer}',
      '.fz-prog{position:fixed;left:0;top:0;height:3px;width:0;z-index:2147483004;transition:width .25s ease,opacity .4s;pointer-events:none}',
      '.fz-offline{position:fixed;left:0;top:0;right:0;bottom:0;background:#f6f8fb;z-index:2147483005;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif;color:#1f2937}',
      '.fz-offline.on{display:flex}',
      '.fz-offline button{height:40px;padding:0 24px;border:0;border-radius:999px;background:#18B67A;color:#fff;font-size:14px;font-weight:700}'
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function glyph(k) { return ICON[k] || ICON.dot; }
  function toast(t) {
    var d = el('div', '', t);
    d.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:rgba(17,24,39,.88);color:#fff;padding:8px 16px;border-radius:999px;font-size:13px;z-index:2147483006;font-family:sans-serif';
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1800);
  }
  function copyText(t) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t); toast('已复制'); return; }
    } catch (e) {}
    var ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('已复制'); } catch (e) {}
    document.body.removeChild(ta);
  }
  function openUrl(u) {
    if (!u) return;
    try {
      if (window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.fzOpen) { window.webkit.messageHandlers.fzOpen.postMessage(u); return; }
    } catch (e) {}
    if (typeof window.__fzOpen === 'function') { window.__fzOpen(u); return; }
    var w = window.open(u, '_blank');
    if (!w) location.href = u;
  }
  function sharePage() {
    try {
      if (navigator.share) { navigator.share({ title: NAME, url: location.href }); return; }
    } catch (e) {}
    copyText(location.href);
  }
  function goHome() { location.href = HOME || (location.origin + '/'); }
  function defaultAct(idx, key) {
    if (key) {
      if (key === 'home') { goHome(); return; }
      if (key === 'back') { history.back(); return; }
      if (key === 'forward') { history.forward(); return; }
      if (key === 'refresh') { location.reload(); return; }
      if (key === 'copy') { copyText(location.href); return; }
      if (key === 'share') { sharePage(); return; }
      if (key === 'browser') { openUrl(location.href); return; }
      if (key === 'clear') { try { localStorage.clear(); sessionStorage.clear(); } catch (e) {} location.reload(); return; }
      return;
    }
    if (idx === 0) history.back();
    else if (idx === 1) history.forward();
    else if (idx === 2) location.reload();
    else if (idx === 3) goHome();
  }
  function itemList(section, defs) {
    var arr = (OPTS[section] && OPTS[section].items) || [];
    if (arr && arr.length) return arr.map(function (x) { return { icon: x.icon || 'link', name: x.name || '', url: x.url || '' }; });
    return defs;
  }

  function init() {
    css();
    var hasTop = !!FEAT.topbar, hasBot = !!FEAT.bottombar;
    if (hasTop) document.documentElement.className += ' fz-has-top';
    if (hasBot) document.documentElement.className += ' fz-has-bot';
    if (hasTop) {
      var tb = (OPTS.topbar || {});
      var bar = el('div', 'fz-top');
      bar.style.background = tb.color || '#ffffff';
      bar.style.color = tb.fgcolor || '#1f2937';
      if (FEAT.drawer) {
        var mb = el('button', '', '☰'); mb.setAttribute('aria-label', '菜单'); mb.addEventListener('click', function () { openDrawer(); });
        bar.appendChild(mb);
      } else {
        bar.appendChild(el('span', '', ''));
        bar.firstChild.style.width = '36px';
      }
      var title = el('div', 'fz-top-t', ''); title.textContent = tb.title || NAME; bar.appendChild(title);
      var rb = el('button', '', '↻'); rb.addEventListener('click', function () { location.reload(); });
      bar.appendChild(rb);
      document.body.appendChild(bar);
    }
    if (hasBot) {
      var bb = (OPTS.bottombar || {});
      var bot = el('div', 'fz-bot');
      bot.style.background = bb.color || '#ffffff';
      bot.style.color = bb.fgcolor || '#1f2937';
      var defs = [
        { icon: 'back', name: '后退', url: '' }, { icon: 'forward', name: '前进', url: '' },
        { icon: 'refresh', name: '刷新', url: '' }, { icon: 'home', name: '首页', url: '' }
      ];
      var its = itemList('bottombar', defs);
      its.forEach(function (it, i) {
        var b = el('button', '', '<b>' + glyph(it.icon) + '</b><span></span>');
        b.querySelector('span').textContent = it.name || '';
        b.addEventListener('click', function () { if (it.url) location.href = it.url; else defaultAct(i); });
        bot.appendChild(b);
      });
      document.body.appendChild(bot);
    }
    if (FEAT.drawer) {
      var mask = el('div', 'fz-dmask'), dr = el('div', 'fz-drawer');
      var dimg = (OPTS.drawer && OPTS.drawer.img) || '';
      var head = el('div', 'fz-dhead'); head.textContent = NAME;
      if (dimg) { head.style.backgroundImage = 'url("' + dimg + '")'; head.textContent = ''; }
      dr.appendChild(head);
      var list = el('div', 'fz-ditems');
      var ddefs = [
        { icon: 'home', name: '首页', url: '' }, { icon: 'refresh', name: '刷新页面', url: '' },
        { icon: 'copy', name: '复制链接', url: '' }, { icon: 'share', name: '分享', url: '' },
        { icon: 'browser', name: '浏览器打开', url: '' }
      ];
      itemList('drawer', ddefs).forEach(function (it, i) {
        if (!it.name && !it.url) return;
        var b = el('button', '', '<b>' + glyph(it.icon) + '</b><span></span>');
        b.querySelector('span').textContent = it.name || '菜单';
        b.addEventListener('click', function () { closeDrawer(); if (it.url) location.href = it.url; else defaultAct(i, it.icon); });
        list.appendChild(b);
      });
      dr.appendChild(list);
      mask.appendChild(dr);
      document.body.appendChild(mask);
      mask.addEventListener('click', function (e) { if (e.target === mask) closeDrawer(); });
    }
    if (FEAT.menu) {
      var fab = el('button', 'fz-fab' + (hasBot ? ' fz-has-bot' : ''), '≡');
      fab.style.background = (OPTS.menu && OPTS.menu.color) || '#18B67A';
      var ml = el('div', 'fz-mlist');
      var mdefs = [
        { icon: 'refresh', name: '刷新', url: '' }, { icon: 'home', name: '回首页', url: '' },
        { icon: 'copy', name: '复制链接', url: '' }, { icon: 'share', name: '分享', url: '' },
        { icon: 'browser', name: '浏览器打开', url: '' }
      ];
      itemList('menu', mdefs).forEach(function (it, i) {
        if (!it.name && !it.url) return;
        var b = el('button', '', '<b>' + glyph(it.icon) + '</b><span></span>');
        b.querySelector('span').textContent = it.name || '';
        b.addEventListener('click', function () { ml.classList.remove('on'); if (it.url) location.href = it.url; else defaultAct(i, it.icon); });
        ml.appendChild(b);
      });
      document.body.appendChild(fab); document.body.appendChild(ml);
      fab.addEventListener('click', function (e) {
        e.stopPropagation();
        var r = fab.getBoundingClientRect();
        ml.style.bottom = (window.innerHeight - r.top + 8) + 'px';
        ml.classList.toggle('on');
      });
      document.addEventListener('click', function () { ml.classList.remove('on'); });
    }
    if (FEAT.progress) {
      var pc = (OPTS.progress || {});
      var pr = el('div', 'fz-prog');
      pr.style.background = pc.color || '#18B67A';
      if (pc.style === 'thick') { pr.style.height = '5px'; pr.style.borderRadius = '0 0 4px 0'; }
      else if (pc.style === 'glow') { pr.style.boxShadow = '0 0 8px ' + (pc.color || '#18B67A'); }
      else if (pc.style === 'gradient') { pr.style.background = 'linear-gradient(90deg,#18B67A,#1677FF,#18B67A)'; }
      document.body.appendChild(pr);
      setTimeout(function () { pr.style.width = '55%'; }, 30);
      window.addEventListener('load', function () { pr.style.width = '100%'; setTimeout(function () { pr.style.opacity = '0'; }, 220); });
    }
    if (FEAT.popup) {
      var po = OPTS.popup || {};
      var seenKey = 'fz_popup_' + (po.id || po.title || APP_VER);
      var seen = false; try { seen = localStorage.getItem(seenKey) === '1'; } catch (e) {}
      if (po.freq === 'always' || !seen) {
        var mask2 = el('div', 'fz-modal-mask'), card = el('div', 'fz-modal');
        var h3 = el('h3'); h3.textContent = po.title || NAME; card.appendChild(h3);
        var pb = el('div', 'fz-mbody'); pb.innerHTML = po.body || ''; card.appendChild(pb);
        var btn = el('button', 'fz-mbtn'); btn.textContent = po.btn || '知道了';
        btn.addEventListener('click', function () {
          try { localStorage.setItem(seenKey, '1'); } catch (e) {}
          mask2.classList.remove('on');
          if (po.url) openUrl(po.url);
        });
        card.appendChild(btn); mask2.appendChild(card); document.body.appendChild(mask2);
        setTimeout(function () {
          mask2.classList.add('on');
          try { localStorage.setItem(seenKey, '1'); } catch (e) {}
        }, 350);
      }
    }
    if (FEAT.guide) {
      var done = false; try { done = localStorage.getItem('fz_guide_done') === '1'; } catch (e) {}
      if (!done) {
        var imgs = (OPTS.guide && OPTS.guide.imgs) || [];
        var g = el('div', 'fz-guide');
        var sl = el('div', 'fz-gsl');
        var pages = [];
        if (imgs.length) pages = imgs;
        if (!pages.length) {
          var d0 = el('div', '', '<div style="font-size:22px;font-weight:800;color:#111827">欢迎使用</div><div style="margin-top:10px;color:#64748b;font-size:14px">' + NAME + '</div>');
          sl.appendChild(d0);
        } else {
          pages.forEach(function (u) { var d = el('div', '', '<img src="' + u + '" alt="">'); sl.appendChild(d); });
        }
        g.appendChild(sl);
        var gf = el('div', 'fz-gfoot');
        var dots = el('div', 'fz-gdots', '');
        if (pages.length > 1) pages.forEach(function (_, i) { var dot = el('i'); if (!i) dot.className = 'on'; dots.appendChild(dot); });
        gf.appendChild(dots);
        var gb = el('button', 'fz-gbtn'); gb.textContent = '开始使用';
        gb.addEventListener('click', function () { try { localStorage.setItem('fz_guide_done', '1'); } catch (e) {} g.parentNode && g.parentNode.removeChild(g); });
        gf.appendChild(gb); g.appendChild(gf); document.body.appendChild(g);
        sl.addEventListener('scroll', function () {
          var idx = Math.round(sl.scrollLeft / Math.max(1, sl.clientWidth));
          var ds = dots.querySelectorAll('i');
          for (var i = 0; i < ds.length; i++) ds[i].className = (i === idx) ? 'on' : '';
          gb.textContent = (idx >= pages.length - 1) ? '开始使用' : '下一页';
        });
        gb.addEventListener('click', function (ev) {
          if (pages.length > 1 && gb.textContent === '下一页') { ev.stopImmediatePropagation(); sl.scrollBy ? sl.scrollBy({ left: sl.clientWidth, behavior: 'smooth' }) : (sl.scrollLeft += sl.clientWidth); }
        }, true);
      }
    }
    if (FEAT.back) {
      document.addEventListener('keydown', function (e) {
        if (e.altKey && e.key === 'ArrowLeft') { history.back(); }
        if (e.altKey && e.key === 'ArrowRight') { history.forward(); }
      });
      window.addEventListener('mouseup', function (e) { if (e.button === 3) history.back(); else if (e.button === 4) history.forward(); });
    }
    if (FEAT.error) {
      var off = el('div', 'fz-offline', '<div style="font-size:17px;font-weight:700">网络连接失败</div><div style="color:#64748b;font-size:13px">请检查网络后重试</div><button>重新加载</button>');
      off.querySelector('button').addEventListener('click', function () { off.classList.remove('on'); location.reload(); });
      document.body.appendChild(off);
      function showOff() { off.classList.add('on'); }
      window.addEventListener('offline', showOff);
      if (navigator.onLine === false) showOff();
    }
    // 拉最新配置：自动更新网址 / 检查更新
    if ((FEAT.weburl || FEAT.update) && CFG_URL && window.fetch) {
      setTimeout(function () {
        fetch(CFG_URL + (CFG_URL.indexOf('?') >= 0 ? '&' : '?') + '_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
          if (!j || !j.ok) return;
          if (FEAT.weburl && j.web_url) {
            try {
              var cur = location.href.replace(/#.*$/, '');
              var nxt = String(j.web_url).replace(/#.*$/, '');
              if (cur.replace(/\/+$/, '') !== nxt.replace(/\/+$/, '') && sessionStorage.getItem('fz_jump') !== nxt) {
                sessionStorage.setItem('fz_jump', nxt);
                location.replace(nxt);
                return;
              }
            } catch (e) {}
          }
          if (FEAT.update && j.ver) {
            var a = String(j.ver).split('.'), b = String(APP_VER).split('.');
            var gt = false;
            for (var i = 0; i < Math.max(a.length, b.length); i++) {
              var x = parseInt(a[i] || '0', 10), y = parseInt(b[i] || '0', 10);
              if (x > y) { gt = true; break; }
              if (x < y) { break; }
            }
            if (gt) {
              var mask3 = el('div', 'fz-modal-mask'), card3 = el('div', 'fz-modal');
              var t3 = el('h3'); t3.textContent = '发现新版本 v' + j.ver; card3.appendChild(t3);
              var b3 = el('div', 'fz-mbody'); b3.innerHTML = ((OPTS.update && OPTS.update.text) || '有新版本可用，建议更新。'); card3.appendChild(b3);
              var ok3 = el('button', 'fz-mbtn'); ok3.textContent = '立即更新';
              ok3.addEventListener('click', function () { mask3.classList.remove('on'); openUrl(j.dl_page || ''); });
              card3.appendChild(ok3); mask3.appendChild(card3); document.body.appendChild(mask3);
              mask3.classList.add('on');
            }
          }
        }).catch(function () {});
      }, 600);
    }
  }
  function openDrawer() { var m = document.querySelector('.fz-dmask'); if (m) m.classList.add('on'); }
  function closeDrawer() { var m = document.querySelector('.fz-dmask'); if (m) m.classList.remove('on'); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
