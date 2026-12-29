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
  window.__FZ_FEAT__ = FEAT; window.__FZ_NAME__ = NAME;
  // 64 个共用图标（与后台图标库同一套 Tabler 路径，直接画 SVG，iOS/电脑端不再只有几个字符图标）
  var ICON_SVG={"back":"<path d=\"M5 12l14 0\"/><path d=\"M5 12l6 6\"/><path d=\"M5 12l6 -6\"/>","bag":"<path d=\"M6.331 8h11.339a2 2 0 0 1 1.977 2.304l-1.255 8.152a3 3 0 0 1 -2.966 2.544h-6.852a3 3 0 0 1 -2.965 -2.544l-1.255 -8.152a2 2 0 0 1 1.977 -2.304z\"/><path d=\"M9 11v-5a3 3 0 0 1 6 0v5\"/>","bell":"<path d=\"M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3h-16a4 4 0 0 0 2 -3v-3a7 7 0 0 1 4 -6\"/><path d=\"M9 17v1a3 3 0 0 0 6 0v-1\"/>","book":"<path d=\"M3 19a9 9 0 0 1 9 0a9 9 0 0 1 9 0\"/><path d=\"M3 6a9 9 0 0 1 9 0a9 9 0 0 1 9 0\"/><path d=\"M3 6l0 13\"/><path d=\"M12 6l0 13\"/><path d=\"M21 6l0 13\"/>","bookmark":"<path d=\"M18 7v14l-6 -4l-6 4v-14a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4z\"/>","browser":"<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\"/><path d=\"M3.6 9h16.8\"/><path d=\"M3.6 15h16.8\"/><path d=\"M11.5 3a17 17 0 0 0 0 18\"/><path d=\"M12.5 3a17 17 0 0 1 0 18\"/>","calendar":"<path d=\"M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z\"/><path d=\"M16 3v4\"/><path d=\"M8 3v4\"/><path d=\"M4 11h16\"/><path d=\"M11 15h1\"/><path d=\"M12 15v3\"/>","camera":"<path d=\"M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2\"/><path d=\"M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\"/>","chat":"<path d=\"M8 9h8\"/><path d=\"M8 13h6\"/><path d=\"M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12z\"/>","check":"<path d=\"M5 12l5 5l10 -10\"/>","chevron_right":"<path d=\"M9 6l6 6l-6 6\"/>","clear":"<path d=\"M19 20h-10.5l-4.21 -4.3a1 1 0 0 1 0 -1.41l10 -10a1 1 0 0 1 1.41 0l5 5a1 1 0 0 1 0 1.41l-9.2 9.3\"/><path d=\"M18 13.3l-6.3 -6.3\"/>","clock":"<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\"/><path d=\"M12 7v5l3 3\"/>","close":"<path d=\"M18 6l-12 12\"/><path d=\"M6 6l12 12\"/>","cloud":"<path d=\"M6.657 18c-2.572 0 -4.657 -2.007 -4.657 -4.483c0 -2.475 2.085 -4.482 4.657 -4.482c.393 -1.762 1.794 -3.2 3.675 -3.773c1.88 -.572 3.956 -.193 5.444 1c1.488 1.19 2.162 3.007 1.77 4.769h.99c1.913 0 3.464 1.56 3.464 3.486c0 1.927 -1.551 3.487 -3.465 3.487h-11.878\"/>","compass":"<path d=\"M8 16l2 -6l6 -2l-2 6l-6 2\"/><path d=\"M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0\"/><path d=\"M12 3l0 2\"/><path d=\"M12 19l0 2\"/><path d=\"M3 12l2 0\"/><path d=\"M19 12l2 0\"/>","copy":"<path d=\"M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z\"/><path d=\"M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1\"/>","credit_card":"<path d=\"M3 5m0 3a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3z\"/><path d=\"M3 10l18 0\"/><path d=\"M7 15l.01 0\"/><path d=\"M11 15l2 0\"/>","dots":"<path d=\"M5 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\"/><path d=\"M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\"/><path d=\"M19 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\"/>","download":"<path d=\"M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2\"/><path d=\"M7 11l5 5l5 -5\"/><path d=\"M12 4l0 12\"/>","edit":"<path d=\"M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4\"/><path d=\"M13.5 6.5l4 4\"/>","exit":"<path d=\"M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2\"/><path d=\"M9 12h12l-3 -3\"/><path d=\"M18 15l3 -3\"/>","external":"<path d=\"M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6\"/><path d=\"M11 13l9 -9\"/><path d=\"M15 4h5v5\"/>","eye":"<path d=\"M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0\"/><path d=\"M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6\"/>","file_text":"<path d=\"M14 3v4a1 1 0 0 0 1 1h4\"/><path d=\"M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z\"/><path d=\"M9 9l1 0\"/><path d=\"M9 13l6 0\"/><path d=\"M9 17l6 0\"/>","folder":"<path d=\"M5 4h4l3 3h7a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2\"/>","forward":"<path d=\"M5 12l14 0\"/><path d=\"M13 18l6 -6\"/><path d=\"M13 6l6 6\"/>","gift":"<path d=\"M3 8m0 1a1 1 0 0 1 1 -1h16a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-16a1 1 0 0 1 -1 -1z\"/><path d=\"M12 8l0 13\"/><path d=\"M19 12v7a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-7\"/><path d=\"M7.5 8a2.5 2.5 0 0 1 0 -5a4.8 8 0 0 1 4.5 5a4.8 8 0 0 1 4.5 -5a2.5 2.5 0 0 1 0 5\"/>","headset":"<path d=\"M4 14v-3a8 8 0 1 1 16 0v3\"/><path d=\"M18 19c0 1.657 -2.686 3 -6 3\"/><path d=\"M4 14a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2v-3z\"/><path d=\"M15 14a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-1a2 2 0 0 1 -2 -2v-3z\"/>","heart":"<path d=\"M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572\"/>","help":"<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\"/><path d=\"M12 16v.01\"/><path d=\"M12 13a2 2 0 0 0 .914 -3.782a1.98 1.98 0 0 0 -2.414 .483\"/>","history":"<path d=\"M12 8l0 4l2 2\"/><path d=\"M3.05 11a9 9 0 1 1 .5 4m-.5 5v-5h5\"/>","home":"<path d=\"M5 12l-2 0l9 -9l9 9l-2 0\"/><path d=\"M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7\"/><path d=\"M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6\"/>","image":"<path d=\"M15 8h.01\"/><path d=\"M3 6a3 3 0 0 1 3 -3h12a3 3 0 0 1 3 3v12a3 3 0 0 1 -3 3h-12a3 3 0 0 1 -3 -3v-12z\"/><path d=\"M3 16l5 -5c.928 -.893 2.072 -.893 3 0l5 5\"/><path d=\"M14 14l1 -1c.928 -.893 2.072 -.893 3 0l3 3\"/>","info":"<path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\"/><path d=\"M12 9h.01\"/><path d=\"M11 12h1v4h1\"/>","key":"<path d=\"M16.555 3.843l3.602 3.602a2.877 2.877 0 0 1 0 4.069l-2.643 2.643a2.877 2.877 0 0 1 -4.069 0l-.301 -.301l-6.558 6.558a2 2 0 0 1 -1.239 .578l-.175 .008h-1.172a1 1 0 0 1 -.993 -.883l-.007 -.117v-1.172a2 2 0 0 1 .467 -1.284l.119 -.13l.414 -.414h2v-2h2v-2l2.144 -2.144l-.301 -.301a2.877 2.877 0 0 1 0 -4.069l2.643 -2.643a2.877 2.877 0 0 1 4.069 0z\"/><path d=\"M15 9h.01\"/>","link":"<path d=\"M9 15l6 -6\"/><path d=\"M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464\"/><path d=\"M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463\"/>","lock":"<path d=\"M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z\"/><path d=\"M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0\"/><path d=\"M8 11v-4a4 4 0 1 1 8 0v4\"/>","map_pin":"<path d=\"M9 11a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\"/><path d=\"M17.657 16.657l-4.243 4.243a2 2 0 0 1 -2.827 0l-4.244 -4.243a8 8 0 1 1 11.314 0z\"/>","menu":"<path d=\"M4,6 H20 V8 H4 Z M4,11 H20 V13 H4 Z M4,16 H20 V18 H4 Z\"/>","message_circle":"<path d=\"M3 20l1.3 -3.9c-2.324 -3.437 -1.426 -7.872 2.1 -10.374c3.526 -2.501 8.59 -2.296 11.845 .48c3.255 2.777 3.695 7.266 1.029 10.501c-2.666 3.235 -7.615 4.215 -11.574 2.293l-4.7 1\"/>","music":"<path d=\"M3 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\"/><path d=\"M13 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\"/><path d=\"M9 17v-13h10v13\"/><path d=\"M9 8h10\"/>","phone":"<path d=\"M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2\"/>","plus":"<path d=\"M12 5l0 14\"/><path d=\"M5 12l14 0\"/>","printer":"<path d=\"M17 17h2a2 2 0 0 0 2 -2v-4a2 2 0 0 0 -2 -2h-14a2 2 0 0 0 -2 2v4a2 2 0 0 0 2 2h2\"/><path d=\"M17 9v-4a2 2 0 0 0 -2 -2h-6a2 2 0 0 0 -2 2v4\"/><path d=\"M7 13m0 2a2 2 0 0 1 2 -2h6a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2z\"/>","qr":"<path d=\"M4 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z\"/><path d=\"M7 17l0 .01\"/><path d=\"M14 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z\"/><path d=\"M7 7l0 .01\"/><path d=\"M4 14m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z\"/><path d=\"M17 7l0 .01\"/><path d=\"M14 14l3 0\"/><path d=\"M20 14l0 .01\"/><path d=\"M14 14l0 3\"/><path d=\"M14 20l3 0\"/><path d=\"M17 17l3 0\"/><path d=\"M20 17l0 3\"/>","refresh":"<path d=\"M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4\"/><path d=\"M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4\"/>","search":"<path d=\"M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0\"/><path d=\"M21 21l-6 -6\"/>","send":"<path d=\"M10 14l11 -11\"/><path d=\"M21 3l-6.5 18a.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a.55 .55 0 0 1 0 -1l18 -6.5\"/>","settings":"<path d=\"M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065z\"/><path d=\"M9 12a3 3 0 1 0 6 0a3 3 0 0 0 -6 0\"/>","share":"<path d=\"M6 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\"/><path d=\"M18 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\"/><path d=\"M18 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0\"/><path d=\"M8.7 10.7l6.6 -3.4\"/><path d=\"M8.7 13.3l6.6 3.4\"/>","shield":"<path d=\"M11.46 20.846a12 12 0 0 1 -7.96 -14.846a12 12 0 0 0 8.5 -3a12 12 0 0 0 8.5 3a12 12 0 0 1 -.09 7.06\"/><path d=\"M15 19l2 2l4 -4\"/>","shopping_cart":"<path d=\"M6 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M17 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M17 17h-11v-14h-2\"/><path d=\"M6 5l14 1l-1 7h-13\"/>","star":"<path d=\"M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z\"/>","store":"<path d=\"M3 21l18 0\"/><path d=\"M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4\"/><path d=\"M5 21l0 -10.15\"/><path d=\"M19 21l0 -10.15\"/><path d=\"M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4\"/>","thumb_up":"<path d=\"M7 11v8a1 1 0 0 1 -1 1h-2a1 1 0 0 1 -1 -1v-7a1 1 0 0 1 1 -1h3a4 4 0 0 0 4 -4v-1a2 2 0 0 1 4 0v5h3a2 2 0 0 1 2 2l-1 5a2 3 0 0 1 -2 2h-7a3 3 0 0 1 -3 -3\"/>","trash":"<path d=\"M4 7l16 0\"/><path d=\"M10 11l0 6\"/><path d=\"M14 11l0 6\"/><path d=\"M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12\"/><path d=\"M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3\"/>","truck":"<path d=\"M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0\"/><path d=\"M5 17h-2v-11a1 1 0 0 1 1 -1h9v12m-4 0h6m4 0h2v-6h-8m0 -5h5l3 5\"/>","upload":"<path d=\"M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2\"/><path d=\"M7 9l5 -5l5 5\"/><path d=\"M12 4l0 12\"/>","user":"<path d=\"M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0\"/><path d=\"M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2\"/>","user_plus":"<path d=\"M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0\"/><path d=\"M16 19h6\"/><path d=\"M19 16v6\"/><path d=\"M6 21v-2a4 4 0 0 1 4 -4h4\"/>","video":"<path d=\"M15 10l4.553 -2.276a1 1 0 0 1 1.447 .894v6.764a1 1 0 0 1 -1.447 .894l-4.553 -2.276v-4z\"/><path d=\"M3 6m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z\"/>","wallet":"<path d=\"M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12\"/><path d=\"M20 12v4h-4a2 2 0 0 1 0 -4h4\"/>","wifi":"<path d=\"M12 18l.01 0\"/><path d=\"M9.172 15.172a4 4 0 0 1 5.656 0\"/><path d=\"M6.343 12.343a8 8 0 0 1 11.314 0\"/><path d=\"M3.515 9.515c4.686 -4.687 12.284 -4.687 17 0\"/>"};
  /* 层级表（iOS / 桌面端共用；数字越大越靠上，与 Android elevation 语义一一对应）：
     chrome(顶栏/底栏) 3000 < fab 3001 < gotop(tools.js) 3002 < 悬浮菜单列表 3003 < 进度条 3004
     < 侧边栏遮罩 3010 < 侧边栏面板 3011 < 页内查找条 3020 < 工具面板 3030 < 工具弹窗 3031
     < 加载失败页 3040 < 公告弹窗/更新提示 3050 < 引导页 3060 < toast 3070
     启动页是 iOS 原生视图（在网页之上），引导页/弹层在网页内按上表排；引导页打开期间不弹公告/更新 */
  var DOT_SVG = '<circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/>';

  function css() {
    var s = document.createElement('style');
    s.id = 'fz-shell-style';
    s.textContent = [
      '.fz-top{position:fixed;left:0;right:0;top:0;height:48px;z-index:2147483000;display:flex;align-items:center;padding:0 8px;box-sizing:border-box;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif;box-shadow:0 1px 0 rgba(0,0,0,.06)}',
      '.fz-top button{background:none;border:0;font-size:20px;line-height:1;padding:8px 10px;cursor:pointer;color:inherit}',
      '.fz-top .fz-top-t{flex:1;min-width:0;text-align:center;font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:0 6px}',
      '.fz-bot{position:fixed;left:0;right:0;bottom:0;height:54px;z-index:2147483000;display:flex;align-items:stretch;box-sizing:border-box;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif;box-shadow:0 -1px 0 rgba(0,0,0,.08)}',
      '.fz-bot button{flex:1;min-width:0;background:none;border:0;font-size:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;padding:4px 2px;line-height:1.25;position:relative;color:var(--tc,inherit)}',
      '.fz-bot button b{color:var(--ic,inherit)}',
      '.fz-bot button b{font-size:18px;font-weight:400;line-height:1.1}',
      '.fz-bot button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}',
      '.fz-fab{position:fixed;right:16px;bottom:18px;width:46px;height:46px;border-radius:50%;border:0;z-index:2147483001;color:#fff;font-size:22px;line-height:1;box-shadow:0 8px 20px rgba(0,0,0,.25);cursor:pointer}',
      '.fz-fab.fz-has-bot{bottom:70px}',
      '.fz-mlist{position:fixed;right:16px;z-index:2147483003;background:#fff;border-radius:14px;box-shadow:0 12px 34px rgba(0,0,0,.22);padding:6px;display:none;min-width:136px;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif}',
      '.fz-mlist.on{display:block}',
      '.fz-mlist button{display:flex;align-items:center;width:100%;border:0;background:none;padding:9px 10px;border-radius:9px;font-size:13px;color:#1f2937;cursor:pointer;text-align:left}',
      '.fz-mlist button:hover{background:#eef7f2}',
      '.fz-mlist button b{font-weight:400;width:22px;font-size:15px;text-align:center}',
      '.fz-dmask{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(15,23,42,.45);z-index:2147483010;display:none}',
      '.fz-dmask.on{display:block}',
      '.fz-drawer{position:fixed;left:0;top:0;bottom:0;width:76%;max-width:300px;background:#fff;z-index:2147483011;transform:translateX(-102%);transition:transform .22s ease;display:flex;flex-direction:column;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif}',
      '.fz-dmask.on .fz-drawer{transform:none}',
      '.fz-dhead{position:relative;height:132px;flex:none;background:#F1F5F9;overflow:hidden}',
      '.fz-dhead-bg{position:absolute;inset:0;background-size:cover;background-position:center;opacity:.42;filter:blur(10px) saturate(.7);transform:scale(1.18)}',
      '.fz-dhead-im{position:absolute;inset:0;background-size:contain;background-repeat:no-repeat;background-position:center;z-index:1}',
      '.fz-dhead-ico{position:absolute;inset:0;z-index:1;display:flex;align-items:center;justify-content:center}',
      '.fz-dhead-ico img{width:68px;height:68px;border-radius:16px;object-fit:contain;box-shadow:0 6px 16px rgba(15,23,42,.16)}',
      '.fz-dhead-ico b{width:68px;height:68px;border-radius:16px;background:linear-gradient(160deg,#F7B267,#EF8E3B);color:#fff;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:800}',
      '.fz-dname{flex:none;padding:14px 18px 12px;font-size:16.5px;font-weight:700;color:#111827;background:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.fz-dline{flex:none;height:1px;background:#E2E8F0;margin:0 14px 6px}',
      '.fz-ditems{flex:1;overflow-y:auto;padding:8px}',
      '.fz-ditems button{display:flex;align-items:center;width:100%;border:0;background:none;padding:12px 10px;border-radius:10px;font-size:14px;color:var(--tc,#1f2937);text-align:left;cursor:pointer}',
      '.fz-ditems button:active{background:#eef7f2}',
      '.fz-ditems button b{font-weight:400;width:26px;font-size:17px;text-align:center;color:var(--ic,#129A68)}',
      '.fz-ditems button.on{background:#eef7f2;font-weight:700;color:var(--tc,#0f7a54)}',
      '.fz-ditems button.on b{color:var(--ic,#0f7a54)}',
      '.fz-modal-mask{position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(15,23,42,.55);z-index:2147483050;display:none;align-items:center;justify-content:center;padding:20px;box-sizing:border-box}',
      '.fz-modal-mask.on{display:flex}',
      '.fz-modal{background:#fff;border-radius:16px;width:100%;max-width:360px;max-height:80vh;overflow:auto;padding:0;box-sizing:border-box;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif}',
      '.fz-mhead{padding:15px 18px 12px;background:#F7F9FC;border-bottom:1px solid #E8EDF4}',
      '.fz-modal h3{margin:0;font-size:17px;font-weight:800;color:#111827;text-align:center}',
      '.fz-mbodywrap{padding:14px 18px 16px}',
      '.fz-modal .fz-mbody{font-size:13.5px;line-height:1.75;color:#374151;word-break:break-word}',
      '.fz-modal .fz-mbody p{margin:0 0 6px}',
      '.fz-modal .fz-mbtn{margin-top:16px;width:100%;height:42px;border:0;border-radius:999px;background:linear-gradient(180deg,#20BE80,#13A96B);color:#fff;font-size:15px;font-weight:700;cursor:pointer}',
      '.fz-guide{position:fixed;left:0;top:0;right:0;bottom:0;background:#fff;z-index:2147483060;display:flex;flex-direction:column;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif}',
      '.fz-gsl{flex:1;display:flex;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch}',
      '.fz-gsl>div{flex:0 0 100%;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;text-align:center}',
      '.fz-gsl img{max-width:86%;max-height:60vh;border-radius:14px}',
      '.fz-gfoot{padding:10px 18px 24px;text-align:center}',
      '.fz-gfoot .fz-gdots{margin-bottom:10px}',
      '.fz-gfoot .fz-gdots i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#d7dde6;margin:0 3px}',
      '.fz-gfoot .fz-gdots i.on{background:#18B67A}',
      '.fz-gbtn{height:44px;padding:0 40px;border:0;border-radius:999px;background:linear-gradient(180deg,#20BE80,#13A96B);color:#fff;font-size:15px;font-weight:700;cursor:pointer}',
      '.fz-prog{position:fixed;left:0;top:0;height:3px;width:0;z-index:2147483004;transition:width .25s ease,opacity .4s;pointer-events:none}',
      '.fz-offline{position:fixed;left:0;top:0;right:0;bottom:0;background:#f6f8fb;z-index:2147483040;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;font-family:-apple-system,"PingFang SC","Microsoft YaHei",system-ui,sans-serif;color:#1f2937}',
      '.fz-offline.on{display:flex}',
      '.fz-offline button{height:40px;padding:0 24px;border:0;border-radius:999px;background:#18B67A;color:#fff;font-size:14px;font-weight:700}',
      'html.fz-has-top body{padding-top:48px!important}',
      'html.fz-has-bot body{padding-bottom:54px!important}',
      '.fz-mlist button b{display:inline-flex;width:22px;height:22px;align-items:center;justify-content:center}',
      '.fz-mlist button b svg{width:16px;height:16px;display:block}',
      '.fz-ditems button b{display:inline-flex;width:26px;height:26px;align-items:center;justify-content:center}',
      '.fz-ditems button b svg{width:18px;height:18px;display:block}',
      '.fz-bot button b svg{width:19px;height:19px;display:block}',
      '.fz-prog.st-thick{height:5px;border-radius:0 0 4px 0}',
      '.fz-prog.st-glow{box-shadow:0 0 8px var(--c,#18B67A)}',
      '.fz-prog.st-gradient{background:linear-gradient(90deg,var(--c,#18B67A),rgba(255,255,255,.35))}',
      '.fz-prog.st-dots{height:7px;background:radial-gradient(circle at 3px 50%,var(--c,#18B67A) 2.2px,transparent 2.6px) repeat-x;background-size:9px 100%}',
      '.fz-prog.st-segmented{height:4px;background:repeating-linear-gradient(90deg,var(--c,#18B67A) 0 10px,transparent 10px 14px)}',
      '.fz-prog.st-wave{height:6px;background:var(--c,#18B67A);-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'14\' height=\'8\' viewBox=\'0 0 14 8\'%3E%3Cpath d=\'M0 4 Q3.5 1 7 4 T14 4\' fill=\'none\' stroke=\'%23000\' stroke-width=\'2\' stroke-linecap=\'round\'/%3E%3C/svg%3E") repeat-x;-webkit-mask-size:14px 100%;mask:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'14\' height=\'8\' viewBox=\'0 0 14 8\'%3E%3Cpath d=\'M0 4 Q3.5 1 7 4 T14 4\' fill=\'none\' stroke=\'%23000\' stroke-width=\'2\' stroke-linecap=\'round\'/%3E%3C/svg%3E") repeat-x;mask-size:14px 100%;animation:fzWaveMove 1s linear infinite}',
      '@keyframes fzWaveMove{to{-webkit-mask-position:14px 0;mask-position:14px 0}}',
      '.fz-bot button.on{color:var(--tc,#129a68);font-weight:700}',
      '.fz-bot button.on b{color:var(--ic,#129a68)}',
      '.fz-bot.an-island button.on,.fz-bot.fz-anim-island button.on{background:#EAF7F1;border-radius:10px;transform:translateY(-3px)}',
      '.fz-bot.fz-an-dot button.on::after,.fz-bot.fz-hit-dot::after{content:"";position:absolute;left:50%;bottom:28px;width:2px;height:12px;background:linear-gradient(#18B67A,transparent);transform:translateX(-50%);animation:fzBDotLine .55s ease-out both;pointer-events:none}',
      '@keyframes fzBDotLine{0%{height:0;opacity:0}50%{height:14px;opacity:1}100%{height:0;opacity:0}}',
      '.fz-bot.fz-an-dot button.fz-hit,.fz-bot.fz-an-flip button.fz-hit,.fz-bot.fz-an-spot button.fz-hit,.fz-bot.fz-an-twin button.fz-hit,.fz-bot.fz-an-ripple button.fz-hit,.fz-bot.fz-an-spring button.fz-hit,.fz-bot.fz-an-underline button.fz-hit,.fz-bot.fz-an-bounce button.fz-hit,.fz-bot.fz-an-glow button.fz-hit,.fz-bot.fz-an-spin button.fz-hit{position:relative}',
      '[class*="fz-an-"] button.fz-hit{animation-duration:.62s;animation-timing-function:ease;animation-fill-mode:both}',
      '.fz-an-dot button.fz-hit{animation-name:fzBDot}',
      '@keyframes fzBDot{0%{transform:translateY(0)}35%{transform:translateY(-9px) scale(1.1)}70%{transform:translateY(0)}85%{transform:translateY(-3px)}100%{transform:translateY(0)}}',
      '.fz-an-island button.fz-hit{animation-name:fzBIsland}',
      '@keyframes fzBIsland{0%{transform:translateY(4px)}60%{transform:translateY(-4px)}100%{transform:translateY(-3px)}}',
      '.fz-an-flip button.fz-hit b{animation:fzBFlip .6s ease both}',
      '@keyframes fzBFlip{from{transform:rotateY(0) scale(1)}50%{transform:rotateY(180deg) scale(1.15)}to{transform:rotateY(360deg) scale(1)}}',
      '.fz-an-spot button.fz-hit{animation-name:fzBSpot}',
      '@keyframes fzBSpot{0%{transform:scale(1);box-shadow:0 0 0 0 rgba(24,182,122,.55)}55%{transform:scale(1.22);box-shadow:0 0 0 11px rgba(24,182,122,0)}100%{transform:scale(1);box-shadow:0 0 0 0 rgba(24,182,122,0)}}',
      '.fz-an-twin button.fz-hit::before,.fz-an-twin button.fz-hit::after{content:"";position:absolute;top:6px;bottom:6px;width:16px;border-radius:9px;background:#EAF7F1;pointer-events:none}',
      '.fz-an-twin button.fz-hit::before{right:50%;animation:fzBTwinP .6s ease-out both}',
      '.fz-an-twin button.fz-hit::after{left:50%;animation:fzBTwinP2 .6s ease-out both}',
      '@keyframes fzBTwinP{0%{transform:translateX(4px) scaleX(.5);opacity:0}45%{opacity:1}100%{transform:translateX(-14px) scaleX(1);opacity:0}}',
      '@keyframes fzBTwinP2{to{transform:translateX(14px) scaleX(1);opacity:0}}',
      '.fz-an-ripple button.fz-hit::after{content:"";position:absolute;left:50%;top:42%;width:14px;height:14px;border:2px solid #18B67A;border-radius:50%;transform:translate(-50%,-50%);animation:fzBRipple .72s ease-out both;pointer-events:none}',
      '@keyframes fzBRipple{0%{transform:translate(-50%,-50%) scale(.5);opacity:.9}100%{transform:translate(-50%,-50%) scale(4.4);opacity:0}}',
      '.fz-an-spring button.fz-hit{animation-name:fzBSpring}',
      '@keyframes fzBSpring{0%{transform:scale(1,1)}28%{transform:scale(1.12,.78) translateY(3px)}62%{transform:scale(.96,1.1) translateY(-3px)}100%{transform:scale(1,1)}}',
      '.fz-bot.fz-an-underline button.on::after{content:"";position:absolute;left:22%;right:22%;bottom:2px;height:2px;border-radius:2px;background:#18B67A}',
      '.fz-an-underline button.fz-hit::after{content:"";position:absolute;left:14%;right:14%;bottom:1px;height:2px;border-radius:2px;background:#18B67A;transform-origin:left center;animation:fzBUnder .38s ease both;pointer-events:none}',
      '@keyframes fzBUnder{0%{transform:scaleX(0);opacity:0}100%{transform:scaleX(1);opacity:1}}',
      '.fz-an-bounce button.fz-hit b{animation:fzBBounce .62s cubic-bezier(.28,.84,.42,1) both}',
      '@keyframes fzBBounce{0%{transform:translateY(0)}35%{transform:translateY(-11px) scale(1.08,.94)}62%{transform:translateY(0) scale(1.12,.86)}80%{transform:translateY(-4px)}100%{transform:translateY(0) scale(1,1)}}',
      '.fz-an-glow button.fz-hit b{animation:fzBGlow .9s ease-in-out both}',
      '@keyframes fzBGlow{0%,100%{filter:none;transform:scale(1)}50%{filter:drop-shadow(0 0 5px currentColor);transform:scale(1.16)}}',
      '.fz-an-spin button.fz-hit b{animation:fzBSpin .6s ease-out both}',
      '@keyframes fzBSpin{0%{transform:rotate(-200deg) scale(.2);opacity:0}70%{transform:rotate(12deg) scale(1.18);opacity:1}100%{transform:rotate(0) scale(1);opacity:1}}',
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  // 启动页/引导页期间不弹公告、不弹更新提示：等引导结束 + 页面加载完再弹
  var guideIsOpen = false, onboardQueue = [];
  function afterOnboard(fn) {
    if (guideIsOpen) { onboardQueue.push(fn); return; }
    function fire() {
      if (guideIsOpen) { onboardQueue.push(fn); return; }
      try { fn(); } catch (e) {}
    }
    if (document.readyState === 'complete') setTimeout(fire, 120);
    else window.addEventListener('load', function () { setTimeout(fire, 120); }, { once: true });
  }
  function flushOnboard() {
    var q = onboardQueue.slice(); onboardQueue = [];
    q.forEach(function (f) { try { f(); } catch (e) {} });
  }
  // 同一时间只显示一个「应用弹窗」（公告弹窗 / 更新提示依次弹，不叠在一起）
  var appModalBusy = false, appModalQ = [];
  function showAppModal(create) {
    if (appModalBusy) { appModalQ.push(create); return; }
    appModalBusy = true;
    var finished = false;
    function done() {
      if (finished) return;
      finished = true;
      appModalBusy = false;
      if (appModalQ.length) { var next = appModalQ.shift(); try { showAppModal(next); } catch (e) { appModalBusy = false; } }
    }
    try { create(done); } catch (e) { done(); }
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  function glyph(k) {
    var p = ICON_SVG[k] || DOT_SVG;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }
  function toast(t) {
    var d = el('div', '', t);
    d.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:rgba(17,24,39,.88);color:#fff;padding:8px 16px;border-radius:999px;font-size:13px;z-index:2147483070;font-family:sans-serif';
    document.documentElement.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 1800);
  }
  function copyText(t) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t); toast('已复制'); return; }
    } catch (e) {}
    var ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;left:-9999px;top:0';
    document.documentElement.appendChild(ta); ta.select();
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
  var TOOL_KEYS = ['memo', 'bookmark', 'dark', 'fontsize', 'find', 'autorefresh', 'history', 'qr', 'copyall', 'cleardata', 'alwaystop'];
  function anyTool() { for (var i = 0; i < TOOL_KEYS.length; i++) { if (FEAT[TOOL_KEYS[i]]) return true; } return false; }
  function itemList(section, defs) {
    var arr = (OPTS[section] && OPTS[section].items) || [];
    if (arr && arr.length) return arr.map(function (x) { return { icon: x.icon || 'link', name: x.name || '', url: x.url || '', icolor: x.icolor || '', tcolor: x.tcolor || '' }; });
    return defs;
  }

  function init() {
    css();
    var hasTool = anyTool();
    var hasTop = !!FEAT.topbar || !!FEAT.drawer || hasTool, hasBot = !!FEAT.bottombar;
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
      if (hasTool) {
        var tb2 = el('button', '', '⋮'); tb2.setAttribute('aria-label', '工具');
        tb2.addEventListener('click', function () { if (window.__fzToolsOpen) window.__fzToolsOpen(); });
        bar.appendChild(tb2);
      }
      document.documentElement.appendChild(bar);
    }
    if (hasBot) {
      var bb = (OPTS.bottombar || {});
      var banim = bb.anim || 'dot';
      var bot = el('div', 'fz-bot fz-an-' + banim + (banim === 'island' ? ' an-island' : ''));
      bot.style.background = bb.color || '#ffffff';
      bot.style.color = bb.fgcolor || '#1f2937';
      var defs = [{ icon: 'home', name: '首页', url: '', act: 'home' }];
      var its = itemList('bottombar', defs);
      its.forEach(function (it, i) {
        var b = el('button', '', '<b>' + glyph(it.icon) + '</b><span></span>');
        b.querySelector('span').textContent = it.name || '';
        var oneCol = it.tcolor || it.icolor;
        if (oneCol) { b.style.setProperty('--ic', oneCol); b.style.setProperty('--tc', oneCol); }
        if (i === 0) b.classList.add('on');
        b.addEventListener('click', function () {
          Array.prototype.forEach.call(bot.querySelectorAll('button'), function (x) { x.classList.remove('on', 'fz-hit'); });
          b.classList.add('on');
          void b.offsetWidth; b.classList.add('fz-hit');
          setTimeout(function () { b.classList.remove('fz-hit'); }, 680);
          if (it.url) location.href = it.url; else defaultAct(i, it.act || (its === defs ? 'home' : ''));
        });
        bot.appendChild(b);
      });
      document.documentElement.appendChild(bot);
    }
    if (FEAT.drawer) {
      var mask = el('div', 'fz-dmask'), dr = el('div', 'fz-drawer');
      var dimg = (OPTS.drawer && OPTS.drawer.img) || '';
      // 顶部图：优先用后台传的侧边栏图；没上传就用应用启动图标（壳里注入的 __FZ_ICON__ 或配置里的 icon）
      var headImg = dimg || window.__FZ_ICON__ || CFG.icon || '';
      var head = el('div', 'fz-dhead');
      var showHeadLetter = function () {
        head.innerHTML = '';
        var ic = el('div', 'fz-dhead-ico');
        ic.innerHTML = '<b>' + String(NAME || 'A').slice(0, 1).toUpperCase() + '</b>';
        head.appendChild(ic);
      };
      var showHeadImg = function (url) {
        if (!url) { showHeadLetter(); return; }
        head.innerHTML = '';
        var u2 = String(url).replace(/"/g, '%22');
        var hb = el('div', 'fz-dhead-bg'); hb.style.backgroundImage = 'url("' + u2 + '")';
        var hi = el('div', 'fz-dhead-im'); hi.style.backgroundImage = 'url("' + u2 + '")';
        head.appendChild(hb); head.appendChild(hi);
        var im = new Image();
        im.onerror = function () { showHeadLetter(); };
        im.src = url;
      };
      if (headImg) showHeadImg(headImg); else showHeadLetter();
      dr.appendChild(head);
      // 应用名称 + 分割线（固定在顶部图下面；名称行不能省）
      var nameRow = el('div', 'fz-dname'); nameRow.textContent = NAME; dr.appendChild(nameRow);
      dr.appendChild(el('div', 'fz-dline'));
      var list = el('div', 'fz-ditems');
      var ddefs = [{ icon: 'home', name: '首页', url: '', act: 'home' }];
      var dButtons = [];
      itemList('drawer', ddefs).forEach(function (it, i) {
        if (!it.name && !it.url) return;
        var b = el('button', '', '<b>' + glyph(it.icon) + '</b><span></span>');
        b.querySelector('span').textContent = it.name || '菜单';
        var oneCol = it.tcolor || it.icolor;
        if (oneCol) { b.style.setProperty('--ic', oneCol); b.style.setProperty('--tc', oneCol); }
        if (dButtons.length === 0) b.classList.add('on');
        b.addEventListener('click', function () {
          dButtons.forEach(function (x) { x.classList.remove('on'); });
          b.classList.add('on');
          closeDrawer(); if (it.url) location.href = it.url; else defaultAct(i, it.act || it.icon);
        });
        dButtons.push(b);
        list.appendChild(b);
      });
      dr.appendChild(list);
      mask.appendChild(dr);
      document.documentElement.appendChild(mask);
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
      document.documentElement.appendChild(fab); document.documentElement.appendChild(ml);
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
      var pst = pc.style || 'line';
      var pr = el('div', 'fz-prog st-' + pst);
      pr.style.setProperty('--c', pc.color || '#18B67A');
      pr.style.background = ['wave', 'dots', 'segmented'].indexOf(pst) >= 0 ? '' : (pc.color || '#18B67A');
      document.documentElement.appendChild(pr);
      setTimeout(function () { pr.style.width = '55%'; }, 30);
      window.addEventListener('load', function () { pr.style.width = '100%'; setTimeout(function () { pr.style.opacity = '0'; }, 220); });
    }
    if (FEAT.popup) {
      afterOnboard(function () {
      var po = OPTS.popup || {};
      var seenKey = 'fz_popup_' + (po.id || po.title || APP_VER);
      var seen = false; try { seen = localStorage.getItem(seenKey) === '1'; } catch (e) {}
      if (po.freq === 'always' || !seen) {
        showAppModal(function (closeModal) {
          var mask2 = el('div', 'fz-modal-mask'), card = el('div', 'fz-modal');
          var mh = el('div', 'fz-mhead');
          var h3 = el('h3'); h3.textContent = po.title || NAME; mh.appendChild(h3); card.appendChild(mh);
          var mw = el('div', 'fz-mbodywrap');
          var pb = el('div', 'fz-mbody'); pb.innerHTML = po.body || ''; pb.style.textAlign = (po.align === 'center' || po.align === 'right') ? po.align : 'left';
          Array.prototype.forEach.call(pb.querySelectorAll('p,div'), function (x) { var a = x.getAttribute && x.getAttribute('align'); if (a === 'center' || a === 'right' || a === 'left') x.style.textAlign = a; });
          mw.appendChild(pb);
          var btn = el('button', 'fz-mbtn'); btn.textContent = po.btn || '知道了';
          btn.addEventListener('click', function () {
            try { localStorage.setItem(seenKey, '1'); } catch (e) {}
            mask2.classList.remove('on');
            closeModal();
            if (po.url) openUrl(po.url);
          });
          mw.appendChild(btn); card.appendChild(mw); mask2.appendChild(card); document.documentElement.appendChild(mask2);
          setTimeout(function () {
            mask2.classList.add('on');
            try { localStorage.setItem(seenKey, '1'); } catch (e) {}
          }, 350);
        });
      }
      });
    }
    if (FEAT.guide) {
      var done = false; try { done = localStorage.getItem('fz_guide_done') === '1'; } catch (e) {}
      if (!done) {
        var imgs = (OPTS.guide && OPTS.guide.imgs) || [];
        guideIsOpen = true;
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
        gb.addEventListener('click', function () { try { localStorage.setItem('fz_guide_done', '1'); } catch (e) {} g.parentNode && g.parentNode.removeChild(g); guideIsOpen = false; if (onboardQueue.length) setTimeout(flushOnboard, 160); });
        gf.appendChild(gb); g.appendChild(gf); document.documentElement.appendChild(g);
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
      document.documentElement.appendChild(off);
      function showOff() { off.classList.add('on'); }
      window.addEventListener('offline', showOff);
      if (navigator.onLine === false) showOff();
    }
    // 拉最新配置：自动更新网址 / 检查更新
    if ((FEAT.weburl || FEAT.update) && CFG_URL && window.fetch) {
      setTimeout(function () {
        fetch(CFG_URL + (CFG_URL.indexOf('?') >= 0 ? '&' : '?') + '_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) {
          if (!j || !j.ok) return;
          if (j.web_url) HOME = String(j.web_url);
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
              afterOnboard(function () {
                showAppModal(function (closeModal) {
                  var mask3 = el('div', 'fz-modal-mask'), card3 = el('div', 'fz-modal');
                  var mh3 = el('div', 'fz-mhead');
                  var t3 = el('h3'); t3.textContent = '发现新版本 v' + j.ver; mh3.appendChild(t3); card3.appendChild(mh3);
                  var mw3 = el('div', 'fz-mbodywrap');
                  var b3 = el('div', 'fz-mbody'); b3.innerHTML = ((OPTS.update && OPTS.update.text) || '有新版本可用，建议更新。'); mw3.appendChild(b3);
                  var ok3 = el('button', 'fz-mbtn'); ok3.textContent = '立即更新';
                  ok3.addEventListener('click', function () { mask3.classList.remove('on'); closeModal(); openUrl(j.dl_page || ''); });
                  mw3.appendChild(ok3); card3.appendChild(mw3); mask3.appendChild(card3); document.documentElement.appendChild(mask3);
                  mask3.classList.add('on');
                });
              });
            }
          }
        }).catch(function () {});
      }, 600);
    }
  }
  function openDrawer() {
    var m = document.querySelector('.fz-dmask');
    if (!m) return;
    m.classList.add('on');
    var danim = (OPTS.drawer && OPTS.drawer.anim) || '';
    var dr = m.querySelector('.fz-drawer');
    if (danim && dr && window.FzDrawerFx) {
      setTimeout(function () { window.FzDrawerFx.play(dr, danim, { header: '.fz-dhead', items: '.fz-ditems button' }); }, 80);
    }
  }
  function closeDrawer() { var m = document.querySelector('.fz-dmask'); if (m) m.classList.remove('on'); }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
