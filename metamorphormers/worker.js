'use strict';
/* 重い形づくりを、画面を止めずに裏で行う */
importScripts('three.min.js', 'mesh.js', 'life.js', 'body.js');
onmessage = e => { let r, er; try { r = forgeOne(e.data); } catch (x) { er = String(x); } const t = []; const f = o => { if (!o) return; if (ArrayBuffer.isView(o)) t.push(o.buffer); else if (typeof o === 'object') Object.values(o).forEach(f); }; f(r); postMessage({ id: e.data, r, er }, t); };
