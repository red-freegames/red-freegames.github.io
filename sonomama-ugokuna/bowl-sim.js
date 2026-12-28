/* そのまま動くな・ボウリング版：時間が動いてからの計算。乱数なし・固定刻みなので、同じ殴り方なら必ず同じ結果になる。
   殴られた人＝玉（重くて止まらない）。玉に当たった人＝ピン（宙に飛び、ほかの人も倒す）。奥が -z、自分は手前 */
(function (root) {
  'use strict';
  const DT = 1 / 120, RX = 3.4, ZN = 6.4, ZF = -14, HERO = { x: 0, z: 5 };
  const BEAT = 1, LIMIT = 5, POW = .8, VTOP = 16.5, SPEED = 9, ORDER = .3; // 1人殴る秒数／止まっていられる秒数／玉の勢い／いちばん高く飛ぶ人の初速（画面に入る高さに合わせる）／走る速さ／何発か殴ったとき、玉が飛び出す間隔
  const noise = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; // 人ごとに決まったばらつき
  const KIND = ['punch', 'thMug', 'thTray', 'kick'];
  const man = (i, x, z, kind) => ({ id: i, kind: kind || KIND[Math.floor(noise(i, 1) * 4)], x, z, r: kind === 'sumo' ? .74 : .36, big: kind === 'sumo' });
  // ボウリングのピンのように、先頭（主人公側）が1人で、奥へ行くほど広がる並び。幅は max 人まで。力士のいる所は空ける
  const put = (E, x, z, j = .1) => { const i = E.length; x += (noise(i, 2) - .5) * j; z += (noise(i, 3) - .5) * j; if (E.every(o => !o.big || Math.hypot(x - o.x, z - o.z) > 1.12)) E.push(man(i, x, z)); };
  const wedge = (E, N, dx, dz, cx = 0, z0 = 2.7, max = 9) => { N += E.length; for (let r = 0; E.length < N; r++) { const m = Math.min(r + 1, max, N - E.length); for (let c = 0; c < m && E.length < N; c++) put(E, cx + (c - (m - 1) / 2) * dx, z0 - r * dz); } return E; };
  // rx = 道の半分の幅
  const STAGE = [null,
    // 三角に並んだ10人。まん中の先頭を奥へ殴れば気持ちよく崩れる
    () => { const E = []; for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) E.push(man(E.length, (c - r / 2) * 1.12, .9 - r * 1.05)); return { goal: 8, E }; },
    // 逆三角に45人（1人、2人…9人の9列）
    () => ({ goal: 40, E: wedge([], 45, .74, .95) }),
    // 一人だけ近くて、残りは遠い。近い一人で狙い撃つ
    () => ({ goal: 40, rx: 4.2, E: wedge([man(0, -2.2, 2.6)], 45, .8, .9, .6, -4.6) }),
    // 広い道の左右に分かれた2つの群れ
    () => ({ goal: 50, rx: 4.8, E: wedge(wedge([], 28, .7, .95, -2.45, 2.2), 28, .7, .95, 2.45, 1.2) }),
    // 力士が2人混ざった100人
    () => ({ goal: 90, E: wedge([man(0, -.95, -1.6, 'sumo'), man(1, 1.1, -5.4, 'sumo')], 98, .74, .9) }),
    // 道を端から端まで折り返す、長い行列
    () => { const E = [], W = 2.95, L = 2 * W, D = 2.5; for (let k = 0; k < 48; k++) { const u = k * .78, q = Math.floor(u / (L + D)), f = u - q * (L + D), s = q % 2 ? -1 : 1; put(E, s * (W - Math.min(f, L)), 2.2 - q * D - Math.max(0, f - L), .06); } return { goal: 42, rx: 3.7, E }; },
    // 力士が一人だけ近い。広い道をふさぐ90人の壁が遠くにいる
    () => { const E = [man(0, 1.6, 1.6, 'sumo')]; for (let r = 0; r < 8; r++) for (let c = 0; c < 11; c++) put(E, (c - 5) * .78 + (r % 2 ? .12 : -.12), -5 - r * .95); return { goal: 80, rx: 4.6, E }; },
    // 大通り。3つの群れと、力士が2人
    () => { const E = [man(0, -3.5, -3.4, 'sumo'), man(1, 3.5, -3.4, 'sumo')]; wedge(E, 28, .72, .92, -3.4, .9, 5); wedge(E, 42, .72, .92, 0, 2.7, 5); wedge(E, 28, .72, .92, 3.4, .9, 5); return { goal: 88, rx: 5.2, E }; },
  ];
  const STAGES = STAGE.length - 1;
  const stage = n => ({ n, rx: RX, ...STAGE[n]() });
  const beatTime = e => e.big ? BEAT * 2 : BEAT;
  const beatStand = (e, a) => ({ x: e.x - Math.cos(a) * (e.r + .5), z: e.z - Math.sin(a) * (e.r + .5) });

  // shots: [{id, a, p}] を、殴った順に。p は勢い（0〜1。ふだんは POW）。a は飛ぶ向き（cos a, sin a）=（x, z）
  class Sim {
    constructor(st, shots) {
      this.rx = st.rx || RX; this.t = 0; this.ev = []; this.n = 0; this.done = false; this.quiet = 0;
      this.E = st.E.map(e => ({ ...e, y: 0, vx: 0, vz: 0, vy: 0, st: 'run', t0: 0, spin: 0, dir: 0 }));
      shots.forEach((s, i) => { const e = this.E[s.id]; e.st = 'held'; e.a = s.a; e.p = s.p ?? POW; e.at = .12 + i * ORDER; e.shot = i; }); this.last = .12 + Math.max(0, shots.length - 1) * ORDER;
    }
    log(type, o) { this.ev.push({ t: this.t, type, ...o }); }
    fell(e) { return e.st !== 'run' && e.st !== 'held' && e.st !== 'stop'; }
    // 倒れた瞬間。ピンは浮く
    ko(e, vx, vz, by, hard) { e.st = 'fling'; e.t0 = this.t; e.vx = vx; e.vz = vz; const v = Math.hypot(vx, vz), q = noise(e.id, 4); e.dir = Math.atan2(vz, vx); e.spin = (noise(e.id, 5) - .5) * 9; this.n++;
      if (!e.big && v > 4 && noise(e.id, 6) > (hard ? .55 : .74)) { e.high = 1; e.vy = VTOP * (.72 + .28 * q); e.vx *= .5; e.vz *= .5; } // まっすぐ高く上がって、落ちてくる
      else e.vy = e.big ? 6 : Math.min(VTOP * .7, (hard ? 5 : 3.5) + v * .3 + q * q * 5);
      this.log('ko', { who: e.id, by, x: e.x, z: e.z, n: this.n, v, to: e.st }); }
    step() {
      this.t += DT; const E = this.E; let live = this.t < this.last + .1;
      for (const e of E) {
        if (e.st === 'held') { live = true; if (this.t >= e.at) { e.st = 'ball'; e.t0 = this.t; const v0 = 17 + 9 * e.p; e.r *= 1 + .5 * e.p; e.vx = Math.cos(e.a) * v0; e.vz = Math.sin(e.a) * v0; e.dir = e.a; this.n++; this.log('shot', { who: e.id, x: e.x, z: e.z, n: this.n, big: e.big }); } continue; }
        if (e.st === 'run') { const dx = HERO.x - e.x, dz = HERO.z - e.z, d = Math.hypot(dx, dz) || 1; if (this.t > .7) e.st = 'stop'; else if (d > 1.6) { e.x += dx / d * 1.1 * DT; e.z += dz / d * 1.1 * DT; } continue; }
        if (e.st !== 'ball' && e.st !== 'fling') continue;
        const isBall = e.st === 'ball'; let v = Math.hypot(e.vx, e.vz); live = true;
        e.x += e.vx * DT; e.z += e.vz * DT;
        if (Math.abs(e.x) > this.rx - e.r * .5 && e.x * e.vx > 0) { e.x = Math.sign(e.x) * (this.rx - e.r * .5); if (v > 3 && e.y < 3.3) this.log('wall', { x: e.x, y: e.y, z: e.z, v, who: e.id }); e.vx *= isBall ? -.86 : -.5; }
        if (e.z > ZN) { e.z = ZN; e.vz *= -.3; }
        if (e.z < ZF) { e.z = ZF; if (isBall) { e.st = 'fling'; e.high = 1; e.vy = VTOP - 1; e.vx *= .2; e.vz = 3; this.log('wall', { x: e.x, y: 1, z: e.z, v, who: e.id, end: 1 }); } else e.vz *= -.3; } // 奥まで行った玉は、突き当たりで跳ね上がって落ちてくる
        if (!isBall) { e.vy -= 13 * DT; e.y += e.vy * DT; if (e.y < 0) { e.y = 0; if (e.vy < -3) this.log('land', { x: e.x, z: e.z, who: e.id, v: -e.vy }); if (e.vy < -9) for (const o of E) if (!o.big && (o.st === 'run' || o.st === 'stop')) { const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz) || .01; if (d < 1.05) this.ko(o, dx / d * 5, dz / d * 5, e.id); } /* 落ちてきた人の下敷き */ e.vy = e.vy < -3.2 ? -e.vy * .4 : 0; } }
        if (v > (isBall ? 1 : 2.6) && e.y < 1.25) for (const o of E) {
          if (o === e || (o.st !== 'run' && o.st !== 'stop')) continue; const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz) || .01;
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
      if (live) this.quiet = 0; else this.quiet += DT; if (this.quiet > .35 || this.t > 9) this.done = true;
    }
    run() { while (!this.done) this.step(); return this; }
  }
  // 狙いの線：まっすぐ飛んだときの道筋（壁で1回はね返る）と、玉がじかに当たる人
  function aim(st, id, a, taken) {
    const e = st.E[id], rx = st.rx || RX; let x = e.x, z = e.z, cx = Math.cos(a), cz = Math.sin(a), go = 0, b = 0; const seg = [[x, z]], hits = [], far = 18;
    while (go < far && z > ZF && z < ZN) { x += cx * .06; z += cz * .06; go += .06; if (Math.abs(x) > rx - e.r * .5 && x * cx > 0) { seg.push([x, z]); cx = -cx; if (++b > 1) break; } for (const o of st.E) if (o !== e && !hits.includes(o.id) && !(taken && taken.has(o.id)) && Math.hypot(o.x - x, o.z - z) < e.r + o.r + .16) hits.push(o.id); }
    seg.push([x, z]); return { seg, hits };
  }
  root.BOWL = { DT, POW, TOP: VTOP * VTOP / 26, RX, ZN, ZF, HERO, BEAT, LIMIT, SPEED, ORDER, STAGES, stage, beatTime, beatStand, Sim, aim, noise };
})(typeof window === 'undefined' ? globalThis : window);
