// 网页发布包：node tools/build_web.js [输出目录，默认 dist/web]
// 把 40 个脚本按加载顺序合成一个 game.bundle.js（网速慢时少 39 次往返），连同图片拷到输出目录。
// 开发时照常用根目录的 index.html（逐个加载源文件，改完刷新即可）。
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..'), out = path.resolve(root, process.argv[2] || 'dist/web');
const L = require(path.join(root, 'src/modules.list.json'));
const files = L.core.concat(L.game, L.web);
// 只去掉整行注释和行尾多余空白，不改代码本身
const strip = src => src.split('\n').filter(l => !/^\s*\/\/(?!#)/.test(l)).map(l => l.replace(/\s+$/, '')).filter(l => l.length).join('\n');
// 资源清单直接写进脚本：少一次请求，离线单文件版也靠它
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'assets/runtime/manifest.json'), 'utf8'));
const slim = { version: manifest.version, cell: manifest.cell, entries: manifest.entries.map(e => { const o = Object.assign({}, e); ['bytes', 'source', 'use', 'license', 'placeholder'].forEach(k => delete o[k]); return o; }) };
// 整包套一层函数：IE / 兼容模式（BSX_OLD）下什么都不执行，留着页面上的提示
const bundle = '(function(){if(window.BSX_OLD)return;\nwindow.BSX_MANIFEST=' + JSON.stringify(slim) + ';\n' +
  files.map(f => '/* ' + f + ' */\n' + strip(fs.readFileSync(path.join(root, 'src', f), 'utf8'))).join('\n;\n') +
  "\n;window.BSX_STARTED=true;var b=document.getElementById('boot');if(b)b.parentNode.removeChild(b);})();\n";
const ver = Date.now().toString(36);
// 启动页脚本：旧浏览器、脚本没下来、启动报错时，都给一句看得懂的话。只能用最老的写法（IE 也要能执行）
const guard = `
    function bootSay(a, b) { var e = document.getElementById('boot'); if (e) e.innerHTML = '<div><p>' + a + '</p><p class="s">' + (b || '') + '</p></div>'; }
    function bootFail() { bootSay('没连上，点一下屏幕再试', '一直不行的话，让老师拷一份离线版，双击就能玩'); document.onclick = function () { location.reload(); }; }
    window.BSX_OLD = !!document.documentMode || !document.createElement('canvas').getContext;
    if (BSX_OLD) bootSay('这个浏览器太旧，开不了店', '360、QQ、搜狗浏览器：点地址栏右边的图标，切到“极速模式”；<br>或者换 Chrome、Edge 打开');
    window.onerror = function (m) { if (!window.BSX_STARTED && !BSX_OLD) bootSay('启动出错了，请换 Chrome 或 Edge 打开', String(m)); };
    setTimeout(function () { if (!window.BSX_STARTED && !BSX_OLD && !document.onclick) bootSay('灶上的水快开了…', '网有点慢，还在下载'); }, 8000);`;
const page = script => `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="renderer" content="webkit">
  <meta name="force-rendering" content="webkit">
  <meta http-equiv="X-UA-Compatible" content="IE=edge,chrome=1">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
  <title>不烧心小馆</title>
  <style>
    html, body { margin: 0; height: 100%; background: #1d1712; overflow: hidden; overscroll-behavior: none; }
    canvas { display: block; touch-action: none; -webkit-user-select: none; user-select: none; outline: none; }
    #boot { position: fixed; top: 38%; left: 0; width: 100%; text-align: center; color: #d8c8a8; font: 22px "PingFang SC","Microsoft YaHei",sans-serif; letter-spacing: 2px; }
    #boot p { margin: 0 24px 14px; line-height: 1.7; } #boot .s { font-size: 16px; color: #a8957a; }
  </style>
</head>
<body>
  <div id="boot">灶上的水快开了…</div>
  <canvas id="game" tabindex="0" aria-label="不烧心小馆：横屏早餐铺经营与做饭游戏。键盘 Tab 切换焦点，回车确认，P 暂停，F 全屏。"></canvas>
  <script>${guard}
  </script>
${script}
</body>
</html>
`;
const html = page(`  <script src="game.bundle.js?v=${ver}" onerror="bootFail()"></script>`);
// 离线版：图片全部内嵌，整个游戏就一个 html 文件，拷到 U 盘双击即可，不用联网
const mime = { '.png': 'image/png', '.jpg': 'image/jpeg' }, embed = {};
manifest.entries.forEach(e => { embed['assets/runtime/' + e.path] = 'data:' + mime[path.extname(e.path)] + ';base64,' + fs.readFileSync(path.join(root, 'assets/runtime', e.path)).toString('base64'); });
const safe = s => s.replace(/<\/script/gi, '<\\/script');
const offline = page(`  <script>window.BSX_FILES=${JSON.stringify(embed)};</script>\n  <script>${safe(bundle)}</script>`);
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.writeFileSync(path.join(out, 'game.bundle.js'), bundle);
fs.cpSync(path.join(root, 'assets/runtime'), path.join(out, 'assets/runtime'), { recursive: true });
const offFile = path.join(path.dirname(out), '不烧心小馆-离线版.html');
fs.writeFileSync(offFile, offline);
let imgs = 0; (function walk(d) { fs.readdirSync(d).forEach(f => { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else imgs += fs.statSync(p).size; }); })(path.join(out, 'assets/runtime'));
console.log(out, '脚本', files.length, '个合成', Math.round(bundle.length / 1024) + 'K；图片', Math.round(imgs / 1024) + 'K');
console.log(offFile, (fs.statSync(offFile).size / 1048576).toFixed(1) + 'M');
