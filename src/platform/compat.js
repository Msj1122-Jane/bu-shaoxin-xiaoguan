// 老电脑兼容：学校机房、教室一体机常见的旧内核（Chrome 49 前后、360 / QQ / 搜狗等套壳浏览器）缺的接口在这里补上。
// 只补缺的，新浏览器里什么都不做；必须排在 platform/web 之前。
(function (w) {
  if (!Object.assign) Object.assign = function (t) { for (var i = 1; i < arguments.length; i++) { var s = arguments[i]; if (s) for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k)) t[k] = s[k]; } return t; };
  if (!Number.isInteger) Number.isInteger = function (v) { return typeof v === 'number' && isFinite(v) && Math.floor(v) === v; };
  if (!Math.imul) Math.imul = function (a, b) { var ah = a >>> 16 & 65535, al = a & 65535, bh = b >>> 16 & 65535, bl = b & 65535; return al * bl + (ah * bl + al * bh << 16 >>> 0) | 0; };
  if (!Math.hypot) Math.hypot = function () { var s = 0; for (var i = 0; i < arguments.length; i++) s += arguments[i] * arguments[i]; return Math.sqrt(s); };
  if (!Math.sign) Math.sign = function (v) { return v > 0 ? 1 : v < 0 ? -1 : +v; };
  if (!Math.trunc) Math.trunc = function (v) { return v < 0 ? Math.ceil(v) : Math.floor(v); };
  if (!w.performance) w.performance = {};
  if (!w.performance.now) { var t0 = Date.now(); w.performance.now = function () { return Date.now() - t0; }; }
  if (!w.requestAnimationFrame) w.requestAnimationFrame = w.webkitRequestAnimationFrame || w.mozRequestAnimationFrame || function (f) { return setTimeout(function () { f(w.performance.now()); }, 16); };
  var C = w.CanvasRenderingContext2D && w.CanvasRenderingContext2D.prototype;
  if (C && !C.ellipse) C.ellipse = function (x, y, rx, ry, rot, a0, a1, ccw) { this.save(); this.translate(x, y); this.rotate(rot || 0); this.scale(rx || 1e-6, ry || 1e-6); this.arc(0, 0, 1, a0, a1, !!ccw); this.restore(); };
  if (C && !C.setLineDash) C.setLineDash = function () {};
})(window);
