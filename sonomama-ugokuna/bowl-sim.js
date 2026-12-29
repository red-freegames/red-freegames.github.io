/* そのまま動くな・ボウリング版：時間が動いてからの計算。乱数なし・固定刻みなので、同じ殴り方なら必ず同じ結果になる。
   殴られた人＝玉（重くて止まらない）。玉に当たった人＝ピン（宙に飛び、ほかの人も倒す）。奥が -z、自分は手前。並び（ステージ）は bowl-stages.js */
(function (root) {
  'use strict';
  const DT = 1 / 120, RX = 3.4, ZN = 6.4, ZF = -14, HERO = { x: 0, z: 5 };
  const BEAT = 1, LIMIT = 5, POW = .8, VTOP = 16.5, SPEED = 9, ORDER = .3, BLAST = 2.7; // 1人殴る秒数／止まっていられる秒数／玉の勢い／いちばん高く飛ぶ人の初速（画面に入る高さに合わせる）／走る速さ／何発か殴ったとき、玉が飛び出す間隔／花火の箱が巻き込む半径
  const noise = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; // 人ごとに決まったばらつき
  const beatTime = e => e.big ? BEAT * 2 : BEAT;
  const beatStand = (e, a) => ({ x: e.x - Math.cos(a) * (e.r + .5), z: e.z - Math.sin(a) * (e.r + .5) });

  /* ---- 止まった時の中の動き。時計が進んでいる間だけ進むので、殴る手順が同じなら必ず同じ結果になる ----
     e.mv = {k:'pat', P:[[x,z]…], v} 道筋を行ったり来たり｜{k:'spin', cx, cz, q, w} だ円に回る（q は縦横の比）｜{k:'hunt', v} 主人公を追う。捕まると、その場で時間が動き出す */
  function where(e, u) { // 動き始めて u 秒後の居場所（追う人は別）
    const m = e.mv; if (m.k === 'spin') { const X = e.x0 - m.cx, Y = (e.z0 - m.cz) / m.q, c = Math.cos(m.w * u), s = Math.sin(m.w * u); return [m.cx + X * c - Y * s, m.cz + (X * s + Y * c) * m.q]; }
    const P = m.P; let L = 0; const seg = P.slice(1).map((p, i) => { const l = Math.hypot(p[0] - P[i][0], p[1] - P[i][1]); L += l; return l; }); let d = (m.v * u) % (2 * L); if (d > L) d = 2 * L - d; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) { const k = Math.min(1, d / seg[i]); return [P[i][0] + (P[i + 1][0] - P[i][0]) * k, P[i][1] + (P[i + 1][1] - P[i][1]) * k]; } d -= seg[i]; }
  }
  // w = {st, hero, time, shots, cmds, cur}（ゲームの状態そのもの）を 1/120 秒だけ進める。起きたこと：'hit' 殴り終えた／'caught' 捕まった
  function tick(w) {
    if (!w.cur) { if (!w.cmds.length) return ''; w.cur = w.cmds.shift(); } const c = w.cur, h = w.hero, e = w.st.E[c.id]; let r = ''; w.time = Math.max(0, w.time - DT); c.to = beatStand(e, c.a);
    if (c.at === undefined) { const dx = c.to.x - h.x, dz = c.to.z - h.z, d = Math.hypot(dx, dz), s = SPEED * DT; c.dir = Math.atan2(dz, dx); if (d <= s) { h.x = c.to.x; h.z = c.to.z; c.at = 0; } else { h.x += dx / d * s; h.z += dz / d * s; } }
    else { c.at += DT; if (c.at >= beatTime(e) - 1e-6) { w.shots.push({ id: c.id, a: c.a, p: POW }); w.cur = null; r = 'hit'; } }
    for (const o of w.st.E) { if (!o.mv || o === e && (c.at !== undefined) || w.shots.some(s => s.id === o.id)) continue; let x, z; if (o.mv.k === 'hunt') { const dx = h.x - o.x, dz = h.z - o.z, d = Math.hypot(dx, dz) || 1; if (d < .75 + o.r) { if (o !== e && r !== 'caught') { r = 'caught'; w.by = o.id; } continue; } x = o.x + dx / d * o.mv.v * DT; z = o.z + dz / d * o.mv.v * DT; } else { o.u += DT; [x, z] = where(o, o.u); } if (x !== o.x || z !== o.z) o.fc = Math.atan2(z - o.z, x - o.x); o.x = x; o.z = z; }
    return r;
  }
  // 殴る手順 [{id, a}] を最初から最後まで通す（計算用）。捕まったり時間が切れたりしたら、そこまで
  function play(st, list) {
    const w = { st, hero: { ...(st.hero || HERO) }, time: LIMIT, shots: [], cmds: [], cur: null }; if (!st.E.some(e => e.mv)) { w.shots = list.map(s => ({ ...s, p: POW })); return Object.assign(w, { sim: new Sim(st, w.shots).run() }); }
    w.st = { ...st, E: st.E.map(e => ({ ...e })) }; for (const s of list) { const e = w.st.E[s.id], q = beatStand(e, s.a); if (beatTime(e) + Math.hypot(q.x - w.hero.x, q.z - w.hero.z) / SPEED > w.time) break; w.cmds.push({ ...s }); let r = ''; while ((w.cur || w.cmds.length) && r !== 'caught' && w.time > 0) r = tick(w); if (r === 'caught') { w.caught = true; break; } } return Object.assign(w, { sim: new Sim(w.st, w.shots).run() });
  }

  // st.hero 主人公の立つ所（なければ HERO）、st.obj 置き物 [{type:'cart' 屋台（跳ね返る）|'fire' 花火の箱（当たると爆発）, x, z, r, h}]、E の y は宙に浮いている高さ
  // shots: [{id, a, p}] を、殴った順に。p は勢い（0〜1。ふだんは POW）。a は飛ぶ向き（cos a, sin a）=（x, z）
  class Sim {
    constructor(st, shots) {
      this.rx = st.rx || RX; this.H = st.hero || HERO; this.O = (st.obj || []).map(o => ({ ...o })); this.air = st.E.some(e => e.y > 0); this.t = 0; this.ev = []; this.n = 0; this.done = false; this.quiet = 0;
      this.E = st.E.map(e => ({ ...e, y: e.y || 0, vx: 0, vz: 0, vy: 0, st: 'run', t0: 0, spin: 0, dir: 0 }));
      shots.forEach((s, i) => { const e = this.E[s.id]; e.st = 'held'; e.a = s.a; e.p = s.p ?? POW; e.at = .12 + i * ORDER; e.shot = i; }); this.last = .12 + Math.max(0, shots.length - 1) * ORDER;
    }
    log(type, o) { this.ev.push({ t: this.t, type, ...o }); }
    fell(e) { return e.st !== 'run' && e.st !== 'held' && e.st !== 'stop'; }
    // 倒れた瞬間。ピンは浮く
    ko(e, vx, vz, by, hard) { e.st = 'fling'; e.t0 = this.t; e.vx = vx; e.vz = vz; const v = Math.hypot(vx, vz), q = noise(e.id, 4); e.dir = Math.atan2(vz, vx); e.spin = (noise(e.id, 5) - .5) * 9; this.n++;
      if (!e.big && v > 4 && noise(e.id, 6) > (hard ? .55 : .74)) { e.high = 1; e.vy = VTOP * (.72 + .28 * q); e.vx *= .5; e.vz *= .5; } // まっすぐ高く上がって、落ちてくる
      else e.vy = e.big ? 6 : Math.min(VTOP * .7, (hard ? 5 : 3.5) + v * .3 + q * q * 5);
      this.log('ko', { who: e.id, by, x: e.x, z: e.z, n: this.n, v, to: e.st }); }
    // 花火の箱：まわりの全員（力士も）を吹き飛ばし、近くの箱にも火がつく
    blast(b) { b.out = this.t; this.log('blast', { x: b.x, z: b.z, who: b.i }); for (const e of this.E) { const dx = e.x - b.x, dz = e.z - b.z, d = Math.hypot(dx, dz) || .01; if (d < BLAST && e.y < 3 && (e.st === 'run' || e.st === 'stop')) { const s = e.big ? 5 : 11 - 4 * d / BLAST; this.ko(e, dx / d * s, dz / d * s, -1, true); } } for (const o of this.O) if (o.type === 'fire' && !o.out && !o.at && Math.hypot(o.x - b.x, o.z - b.z) < BLAST + .7) o.at = this.t + .16; }
    step() {
      this.t += DT; const E = this.E; let live = this.t < this.last + .1;
      for (const o of this.O) if (o.at && !o.out) { live = true; if (this.t >= o.at) this.blast(o); }
      for (const e of E) {
        if (e.st === 'held') { live = true; if (this.t >= e.at) { e.st = 'ball'; e.t0 = this.t; const v0 = 17 + 9 * e.p; e.r *= 1 + .5 * e.p; e.vx = Math.cos(e.a) * v0; e.vz = Math.sin(e.a) * v0; e.vy = -3 * e.y; e.dir = e.a; this.n++; this.log('shot', { who: e.id, x: e.x, z: e.z, n: this.n, big: e.big }); } continue; }
        if (e.y > 0 && (e.st === 'run' || e.st === 'stop')) { live = true; e.vy -= 13 * DT; e.y += e.vy * DT; if (e.y <= 0) { e.y = 0; const v = -e.vy; e.vy = 0; this.log('hop', { x: e.x, z: e.z, who: e.id, v }); if (e.big && v > 5) for (const o of E) if (!o.big && o.y < 1 && (o.st === 'run' || o.st === 'stop')) { const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz) || .01; if (d < 1.25) this.ko(o, dx / d * 5, dz / d * 5, e.id, true); } } } // 宙に浮いていた人は、動き出すと落ちる。力士が落ちると、下にいる人は倒れる
        if (e.st === 'run') { const dx = this.H.x - e.x, dz = this.H.z - e.z, d = Math.hypot(dx, dz) || 1; if (this.t > .7) e.st = 'stop'; else if (d > 1.6 && !this.O.some(o => Math.hypot(o.x - e.x, o.z - e.z) < o.r + .4)) { e.x += dx / d * 1.1 * DT; e.z += dz / d * 1.1 * DT; } continue; }
        if (e.st !== 'ball' && e.st !== 'fling') continue;
        const isBall = e.st === 'ball'; let v = Math.hypot(e.vx, e.vz); live = true;
        e.x += e.vx * DT; e.z += e.vz * DT;
        if (isBall && e.y > 0) { e.vy -= 13 * DT; e.y += e.vy * DT; if (e.y <= 0) { this.log('land', { x: e.x, z: e.z, who: e.id, v: -e.vy }); e.y = e.vy = 0; } }
        if (v > .5) for (const o of this.O) { const dx = e.x - o.x, dz = e.z - o.z, d = Math.hypot(dx, dz) || .01; if (o.out || e.y > o.h || d > e.r * .8 + o.r) continue; if (o.type === 'fire') { if (v > 2) { this.blast(o); e.vx *= .7; e.vz *= .7; } } else { const k = (e.vx * dx + e.vz * dz) / d; if (k < 0) { if (v > 3) this.log('clank', { x: e.x, z: e.z, v, who: o.i }); const c = isBall ? 1.86 : 1.5; e.vx -= c * k * dx / d; e.vz -= c * k * dz / d; } e.x = o.x + dx / d * (e.r * .8 + o.r); e.z = o.z + dz / d * (e.r * .8 + o.r); } v = Math.hypot(e.vx, e.vz); }
        if (Math.abs(e.x) > this.rx - e.r * .5 && e.x * e.vx > 0) { e.x = Math.sign(e.x) * (this.rx - e.r * .5); if (v > 3 && e.y < 3.3) this.log('wall', { x: e.x, y: e.y, z: e.z, v, who: e.id }); e.vx *= isBall ? -.86 : -.5; }
        if (e.z > ZN) { e.z = ZN; e.vz *= -.3; }
        if (e.z < ZF) { e.z = ZF; if (isBall) { e.st = 'fling'; e.high = 1; e.vy = VTOP - 1; e.vx *= .2; e.vz = 3; this.log('wall', { x: e.x, y: 1, z: e.z, v, who: e.id, end: 1 }); } else e.vz *= -.3; } // 奥まで行った玉は、突き当たりで跳ね上がって落ちてくる
        if (!isBall) { e.vy -= 13 * DT; e.y += e.vy * DT; if (e.y < 0) { e.y = 0; if (e.vy < -3) this.log('land', { x: e.x, z: e.z, who: e.id, v: -e.vy }); if (e.vy < -9) for (const o of E) if (!o.big && o.y < 1 && (o.st === 'run' || o.st === 'stop')) { const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz) || .01; if (d < 1.05) this.ko(o, dx / d * 5, dz / d * 5, e.id); } /* 落ちてきた人の下敷き */ e.vy = e.vy < -3.2 ? -e.vy * .4 : 0; } }
        if (v > (isBall ? 1 : 2.6) && (e.y < 1.25 || this.air)) for (const o of E) {
          if (o === e || (o.st !== 'run' && o.st !== 'stop') || Math.abs(e.y - o.y) > 1.25) continue; const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz) || .01;
          if (d > e.r + o.r + (isBall ? .16 + .22 * e.p : .1) || dx * e.vx + dz * e.vz <= 0) continue;
          const f = isBall ? .42 : .5, nx = dx / d * (1 - f) + e.vx / v * f, nz = dz / d * (1 - f) + e.vz / v * f, n = Math.hypot(nx, nz) || 1;
          if (o.big && !e.big) { // 力士は玉でしか倒れない
            if (isBall && v > 7) { this.ko(o, nx / n * 4.5, nz / n * 4.5, e.id); e.vx *= .35; e.vz *= .35; } else if (this.t - (o.boing || -1) > .2) { o.boing = this.t; this.log('boing', { x: o.x, z: o.z, who: o.id }); const k = (e.vx * dx + e.vz * dz) / d; e.vx -= 1.6 * k * dx / d; e.vz -= 1.6 * k * dz / d; }
            break;
          }
          const s = isBall ? Math.max(8, v * .7) : Math.max(3.4, v * .8); this.ko(o, nx / n * s, nz / n * s, e.id, isBall);
          const keep = isBall ? (e.big ? .988 : .935 + .03 * e.p) : .62; e.vx *= keep; e.vz *= keep; v *= keep; if (isBall && !e.big) { e.vx -= dx / d * (.5 - .3 * e.p); } // 玉も少しずつ曲がる
        }
        const drag = isBall ? (e.big ? 2.2 : 4 - 1.5 * e.p) : e.y > .05 ? .4 : 9, k = Math.max(0, v - drag * DT) / (v || 1); e.vx *= k; e.vz *= k;
        if (v < .25 && e.y < .02 && this.t - e.t0 > .5) { e.st = 'down'; e.vx = e.vz = 0; }
      }
      if (live) this.quiet = 0; else this.quiet += DT; if (this.quiet > .35 || this.t > 9 && (this.t > 11 || E.every(e => e.y < .02))) this.done = true;
    }
    run() { while (!this.done) this.step(); return this; }
  }
  // 狙いの線：まっすぐ飛んだときの道筋（壁で1回はね返る）と、玉がじかに当たる人
  function aim(st, id, a, taken) {
    const e = st.E[id], rx = st.rx || RX; let x = e.x, z = e.z, cx = Math.cos(a), cz = Math.sin(a), go = 0, b = 0; const seg = [[x, z]], hits = [], far = 18;
    while (go < far && z > ZF && z < ZN) { x += cx * .06; z += cz * .06; go += .06; if (Math.abs(x) > rx - e.r * .5 && x * cx > 0) { seg.push([x, z]); cx = -cx; if (++b > 1) break; } let stop = 0; for (const o of st.obj || []) { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz); if (d > e.r * .8 + o.r) continue; if (o.type === 'fire') { stop = 1; break; } const k = (cx * dx + cz * dz) / d; if (k < 0) { seg.push([x, z]); cx -= 2 * k * dx / d; cz -= 2 * k * dz / d; if (++b > 1) stop = 1; } } if (stop) break; for (const o of st.E) if (o !== e && !hits.includes(o.id) && !(taken && taken.has(o.id)) && Math.hypot(o.x - x, o.z - z) < e.r + o.r + .16 && Math.abs((o.y || 0) - Math.max(0, (e.y || 0) - go * .35)) < 1.25) hits.push(o.id); }
    seg.push([x, z]); return { seg, hits };
  }
  root.BOWL = { DT, POW, TOP: VTOP * VTOP / 26, RX, ZN, ZF, HERO, BEAT, LIMIT, SPEED, ORDER, BLAST, beatTime, beatStand, where, tick, play, Sim, aim, noise };
})(typeof window === 'undefined' ? globalThis : window);
