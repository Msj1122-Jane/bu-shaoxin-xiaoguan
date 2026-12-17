// 浏览器平台适配：画布、存储、输入、音频、生命周期、保存图片。核心玩法不依赖 DOM 按钮。
BSX.define('platform/web', function () {
  function create() {
    var canvas = document.getElementById('game');
    // 地址参数：自己解析，不依赖 URLSearchParams（旧内核没有）
    var query = {};
    location.search.replace(/^\?/, '').split('&').forEach(function (kv) { if (!kv) return; var i = kv.indexOf('='); query[i < 0 ? kv : kv.slice(0, i)] = i < 0 ? '' : kv.slice(i + 1); });
    var params = { get: function (k) { return Object.prototype.hasOwnProperty.call(query, k) ? query[k] : null; }, has: function (k) { return Object.prototype.hasOwnProperty.call(query, k); } };
    // 画布像素上限：教室一体机多是 4K 屏配核显，按原分辨率画会卡。弱机器从 1080P 起步，帧率还不够时 App 再调低（degrade）
    var weak = (navigator.hardwareConcurrency || 2) <= 4 || (navigator.deviceMemory || 8) <= 4;
    var maxW = weak ? 1920 : 2560;
    var mem = {};
    var storage = {
      get: function (k) { try { return localStorage.getItem(k); } catch (e) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; } },
      set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { if (e && /quota/i.test(String(e.name || e))) throw e; mem[k] = v; } },
      remove: function (k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
    };
    var inputFns = [], keyFns = [], hideFns = [], showFns = [], resizeFns = [], gestureFns = [], silentEl = null, SILENT = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
    // 模拟微信胶囊/刘海安全区：?safe=wechat
    var simSafe = params.get('safe') === 'wechat';
    // 伪横屏：触屏设备竖着拿（或开了竖屏锁定）时，把画布旋转 90° 铺满屏幕，一打开就是横屏；
    // 手机真的横过来时自动还原。桌面窄窗口不旋转，仍提示“请横过手机”。?rotate=0 关闭，?rotate=1 在桌面上强制试用。
    var touch = ('ontouchstart' in window) || (navigator.maxTouchPoints || 0) > 0 || params.get('rotate') === '1';
    var rotated = false;
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var vw = window.innerWidth, vh = window.innerHeight;
      rotated = touch && params.get('rotate') !== '0' && vh > vw;
      var w = rotated ? vh : vw, h = rotated ? vw : vh;
      dpr = Math.min(dpr, maxW / Math.max(1, w));
      canvas.style.position = 'fixed'; canvas.style.left = '0px'; canvas.style.top = '0px';
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      canvas.style.transformOrigin = '0 0';
      canvas.style.transform = rotated ? 'translateX(' + vw + 'px) rotate(90deg)' : 'none';
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      P.dpr = dpr; P.cssW = w; P.cssH = h; P.rotated = rotated;
      resizeFns.forEach(function (f) { f(); });
    }
    // 旋转后：屏幕点 (sx, sy) 对应画布点 (sy, vw - sx)
    function pos(e) {
      if (rotated) return { x: e.clientY * P.dpr, y: (window.innerWidth - e.clientX) * P.dpr };
      var r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * P.dpr, y: (e.clientY - r.top) * P.dpr };
    }
    // 触摸结束 / 点击这类“真正的用户手势”里再解锁一次音频（iOS Safari 只认这些）
    ['touchend', 'click', 'keydown', 'pointerup'].forEach(function (ev) { window.addEventListener(ev, function () { gestureFns.forEach(function (f) { f(); }); }, true); });
    var down = false;
    function emit(type, e, id) { var p = pos(e); inputFns.forEach(function (f) { f(type, p.x, p.y, id); }); }
    if (!window.PointerEvent) legacyInput();
    // 没有 Pointer Events 的旧内核（Chrome 55 以前）：用触摸＋鼠标事件拼出同样的输入；触摸后浏览器补发的鼠标事件忽略掉
    function legacyInput() {
      var lastTouch = -1e9, mdown = false;
      function touches(type) {
        return function (e) {
          e.preventDefault(); lastTouch = Date.now();
          gestureFns.forEach(function (f) { f(); });
          for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i]; emit(type, t, t.identifier + 2); }
        };
      }
      canvas.addEventListener('touchstart', touches('down')); canvas.addEventListener('touchmove', touches('move'));
      canvas.addEventListener('touchend', touches('up')); canvas.addEventListener('touchcancel', touches('cancel'));
      function ghost() { return Date.now() - lastTouch < 800; }
      canvas.addEventListener('mousedown', function (e) { if (ghost() || e.button) return; e.preventDefault(); mdown = true; emit('down', e, 1); });
      window.addEventListener('mousemove', function (e) { if (ghost()) return; emit(mdown ? 'move' : 'hover', e, 1); });
      window.addEventListener('mouseup', function (e) { if (!mdown) return; mdown = false; emit('up', e, 1); });
      hideFns.push(function () { mdown = false; });
    }
    canvas.addEventListener('pointerdown', function (e) { e.preventDefault(); try { canvas.setPointerCapture(e.pointerId); } catch (x) {} down = true; var p = pos(e); inputFns.forEach(function (f) { f('down', p.x, p.y, e.pointerId); }); });
    canvas.addEventListener('pointermove', function (e) { var p = pos(e); inputFns.forEach(function (f) { f(down ? 'move' : 'hover', p.x, p.y, e.pointerId); }); });
    canvas.addEventListener('pointerup', function (e) { down = false; var p = pos(e); inputFns.forEach(function (f) { f('up', p.x, p.y, e.pointerId); }); });
    canvas.addEventListener('pointercancel', function (e) { down = false; var p = pos(e); inputFns.forEach(function (f) { f('cancel', p.x, p.y, e.pointerId); }); });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('keydown', function (e) {
      // 按键名统一：旧内核没有 e.key，中文输入法开着时是 Process，大写锁定时是大写字母
      var c = e.keyCode, k = { 13: 'Enter', 27: 'Escape', 32: ' ', 9: 'Tab' }[c] || e.key;
      if ((!k || k === 'Process' || k === 'Unidentified') && /^Key[A-Z]$/.test(e.code || '')) k = e.code.charAt(3);
      if (!k && c >= 65 && c <= 90) k = String.fromCharCode(c);
      k = k || ''; if (k.length === 1) k = k.toLowerCase();
      keyFns.forEach(function (f) { f(k, e); }); if ([' ', 'Tab', 'Enter', 'Escape'].indexOf(k) >= 0) e.preventDefault();
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden) down = false; (document.hidden ? hideFns : showFns).forEach(function (f) { f(); }); });
    window.addEventListener('blur', function () { down = false; hideFns.forEach(function (f) { f(); }); });
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', function () { setTimeout(resize, 120); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
    var actx = null;
    var P = {
      name: 'web', canvas: canvas, ctx: canvas.getContext('2d'), params: params, dpr: 1, cssW: 0, cssH: 0, devMode: params.has('dev'),
      now: function () { return performance.now(); },
      raf: function (fn) { return requestAnimationFrame(fn); },
      storage: storage,
      // 离线单文件版把图片内嵌在 BSX_FILES 里。联网版 25 秒没下完算失败，交给上层重试（校园网常有连上了却不动的情况）
      loadImage: function (path, cb) {
        var img = new Image(), over = false, timer = 0, data = window.BSX_FILES && window.BSX_FILES[path.split('?')[0]];
        function end(err) { if (over) return; over = true; clearTimeout(timer); cb(err, err ? null : img); }
        img.onload = function () { end(null); }; img.onerror = function () { end(new Error('加载失败 ' + path)); };
        if (!data) timer = setTimeout(function () { end(new Error('加载超时 ' + path)); }, 25000);
        img.src = data || path;
      },
      loadBytes: function (path, cb) { try { fetch(path).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(function (b) { cb(null, b); }, function (e) { cb(e); }); } catch (e) { cb(e); } },
      createCanvas: function (w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; },
      onGesture: function (f) { gestureFns.push(f); }, onInput: function (f) { inputFns.push(f); }, onKey: function (f) { keyFns.push(f); },
      onHide: function (f) { hideFns.push(f); }, onShow: function (f) { showFns.push(f); }, onResize: function (f) { resizeFns.push(f); },
      safeInsets: function () { return simSafe ? { l: 44 * P.dpr, t: 0, r: 34 * P.dpr, b: 21 * P.dpr } : { l: 0, t: 0, r: 0, b: 0 }; },
      capsule: function () { return simSafe ? { x: P.canvas.width - 97 * P.dpr - 7 * P.dpr, y: 8 * P.dpr, w: 87 * P.dpr, h: 32 * P.dpr } : null; },
      vibrate: function (kind) { try { if (navigator.vibrate) navigator.vibrate(kind === 'heavy' ? 30 : 12); } catch (e) {} },
      audio: function () { if (!actx) { var A = window.AudioContext || window.webkitAudioContext; if (A) { try { actx = new A(); } catch (e) { actx = null; } } } return actx; }, // 没接声卡的机房电脑可能直接报错
      // iPhone 静音键会把网页音频一起静音：切到“播放”类别，并用一段无声 <audio> 把音频会话拉起来
      audioSession: function () {
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
        try {
          if (!silentEl) { silentEl = document.createElement('audio'); silentEl.setAttribute('playsinline', ''); silentEl.loop = true; silentEl.src = SILENT; silentEl.volume = 0.01; }
          var pr = silentEl.play(); if (pr && pr.catch) pr.catch(function () {});
        } catch (e) {}
        try { if (actx && actx.state !== 'running') actx.resume(); } catch (e) {}
      },
      saveImage: function (cv, name) {
        return new Promise(function (res, rej) {
          try { var a = document.createElement('a'); a.download = name; a.href = cv.toDataURL('image/png'); document.body.appendChild(a); a.click(); document.body.removeChild(a); res(true); }
          catch (e) { rej(e); }
        });
      },
      fullscreen: function () {
        var d = document, el = d.documentElement, on = d.fullscreenElement || d.webkitFullscreenElement;
        try { var f = on ? (d.exitFullscreen || d.webkitExitFullscreen) : (el.requestFullscreen || el.webkitRequestFullscreen); var p = f && f.call(on ? d : el); if (p && p['catch']) p['catch'](function () {}); } catch (e) {}
      },
      // 持续掉帧时降低画布分辨率；降到底返回 false
      degrade: function () { var cur = canvas.width; if (cur <= 1280) return false; maxW = cur > 1920 ? 1920 : 1280; resize(); return canvas.width < cur; },
      portrait: function () { return !rotated && window.innerHeight > window.innerWidth * 1.05; }
    };
    resize();
    return P;
  }
  return { create: create };
});
