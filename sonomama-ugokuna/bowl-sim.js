/* そのまま動くな・ボウリング版：時間が動いてからの計算。乱数なし・固定刻みなので、同じ殴り方なら必ず同じ結果になる。
   殴られた人＝玉（重くて止まらない）。玉に当たった人＝ピン（宙に飛び、ほかの人も倒す）。奥が -z、自分は手前 */
(function (root) {
  'use strict';
  const DT = 1 / 120, RX = 3.1, ZN = 6.4, ZF = -10.5, HERO = { x: 0, z: 5 };
  const BEAT = 2, LIMIT = 10, SPEED = 9, ORDER = .42; // 1人殴る秒数／止まっていられる秒数／走る速さ／何発か殴ったとき、玉が飛び出す間隔
  const noise = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; // 人ごとに決まったばらつき
  const KIND = ['punch', 'thMug', 'thTray', 'kick'];
  const man = (i, x, z, kind) => ({ id: i, kind: kind || KIND[Math.floor(noise(i, 1) * 4)], x, z, r: kind === 'sumo' ? .74 : .36, big: kind === 'sumo' });
  const STAGE = {
    // 三角に並んだ10人。まん中の先頭を奥へ殴れば気持ちよく崩れる
    1: () => { const E = []; for (let r = 0; r < 4; r++) for (let c = 0; c <= r; c++) E.push(man(E.length, (c - r / 2) * 1.12, .9 - r * 1.05)); return { n: 1, goal: 8, E }; },
    // 道いっぱいの30人
    2: () => { const E = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) { const i = E.length; E.push(man(i, (c - 2) * 1.12 + (r % 2 ? .28 : -.28) + (noise(i, 2) - .5) * .3, 1.9 - r * 1.3 + (noise(i, 3) - .5) * .4)); } return { n: 2, goal: 22, E }; },
    // 力士が混ざった50人
    3: () => { const E = [man(0, .1, -1.6, 'sumo')]; for (let r = 0; r < 10 && E.length < 50; r++) for (let c = 0; c < 6 && E.length < 50; c++) { const i = E.length, x = (c - 2.5) * .96 + (r % 2 ? .2 : -.2) + (noise(i, 2) - .5) * .22, z = 2.4 - r * 1.12 + (noise(i, 3) - .5) * .3; if (Math.hypot(x - E[0].x, z - E[0].z) > 1.25) E.push(man(i, x, z)); } return { n: 3, goal: 40, E }; },
  };
  const stage = n => STAGE[n]();
  const beatTime = e => e.big ? BEAT * 2 : BEAT;
  const beatStand = (e, a) => ({ x: e.x - Math.cos(a) * (e.r + .5), z: e.z - Math.sin(a) * (e.r + .5) });

  // shots: [{id, a}] を、殴った順に。a は飛ぶ向き（cos a, sin a）=（x, z）
  class Sim {
    constructor(st, shots) {
      this.t = 0; this.ev = []; this.n = 0; this.done = false; this.quiet = 0;
      this.E = st.E.map(e => ({ ...e, y: 0, vx: 0, vz: 0, vy: 0, st: 'run', t0: 0, spin: 0, dir: 0 }));
      shots.forEach((s, i) => { const e = this.E[s.id]; e.st = 'held'; e.a = s.a; e.at = .12 + i * ORDER; e.shot = i; }); this.last = .12 + Math.max(0, shots.length - 1) * ORDER;
    }
    log(type, o) { this.ev.push({ t: this.t, type, ...o }); }
    fell(e) { return e.st !== 'run' && e.st !== 'held' && e.st !== 'stop'; }
    // 倒れた瞬間。ピンは浮く
    ko(e, vx, vz, by) { e.st = 'fling'; e.t0 = this.t; e.vx = vx; e.vz = vz; const v = Math.hypot(vx, vz); e.vy = e.big ? 2 : 1.8 + v * .3 + noise(e.id, 4) * 1.6; e.dir = Math.atan2(vz, vx); e.spin = (noise(e.id, 5) - .5) * 9; this.n++; this.log('ko', { who: e.id, by, x: e.x, z: e.z, n: this.n, v }); }
    step() {
      this.t += DT; const E = this.E; let live = this.t < this.last + .1;
      for (const e of E) {
        if (e.st === 'held') { live = true; if (this.t >= e.at) { e.st = 'ball'; e.t0 = this.t; e.vx = Math.cos(e.a) * 17; e.vz = Math.sin(e.a) * 17; e.dir = e.a; this.n++; this.log('shot', { who: e.id, x: e.x, z: e.z, n: this.n, big: e.big }); } continue; }
        if (e.st === 'run') { const dx = HERO.x - e.x, dz = HERO.z - e.z, d = Math.hypot(dx, dz) || 1; if (this.t > .7) e.st = 'stop'; else if (d > 1.6) { e.x += dx / d * 1.1 * DT; e.z += dz / d * 1.1 * DT; } continue; }
        if (e.st !== 'ball' && e.st !== 'fling') continue;
        const isBall = e.st === 'ball'; let v = Math.hypot(e.vx, e.vz); live = true;
        e.x += e.vx * DT; e.z += e.vz * DT;
        if (Math.abs(e.x) > RX - e.r * .5 && e.x * e.vx > 0) { e.x = Math.sign(e.x) * (RX - e.r * .5); if (v > 3) this.log('wall', { x: e.x, y: e.y, z: e.z, v, who: e.id }); e.vx *= isBall ? -.86 : -.5; }
        if (e.z > ZN) { e.z = ZN; e.vz *= -.3; }
        if (e.z < ZF) { if (isBall || v > 7) { e.st = 'star'; e.t0 = this.t; this.log('star', { x: e.x, z: e.z, who: e.id }); continue; } e.z = ZF; e.vz *= -.3; }
        if (!isBall) { e.vy -= 15 * DT; e.y += e.vy * DT; if (e.y < 0) { e.y = 0; if (e.vy < -3) this.log('land', { x: e.x, z: e.z, who: e.id }); e.vy = e.vy < -3.2 ? -e.vy * .32 : 0; } }
        if (v > (isBall ? 1 : 2.6) && e.y < 1.25) for (const o of E) {
          if (o === e || (o.st !== 'run' && o.st !== 'stop')) continue; const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz) || .01;
          if (d > e.r + o.r + (isBall ? .16 : .1) || dx * e.vx + dz * e.vz <= 0) continue;
          const f = isBall ? .42 : .5, nx = dx / d * (1 - f) + e.vx / v * f, nz = dz / d * (1 - f) + e.vz / v * f, n = Math.hypot(nx, nz) || 1;
          if (o.big && !e.big) { // 力士は玉でしか倒れない
            if (isBall && v > 7) { this.ko(o, nx / n * 4.5, nz / n * 4.5, e.id); e.vx *= .35; e.vz *= .35; } else if (this.t - (o.boing || -1) > .2) { o.boing = this.t; this.log('boing', { x: o.x, z: o.z, who: o.id }); const k = (e.vx * dx + e.vz * dz) / d; e.vx -= 1.6 * k * dx / d; e.vz -= 1.6 * k * dz / d; }
            break;
          }
          const s = isBall ? Math.max(6.5, v * .62) : v * .8; this.ko(o, nx / n * s, nz / n * s, e.id);
          const keep = isBall ? (e.big ? .985 : .93) : .62; e.vx *= keep; e.vz *= keep; v *= keep; if (isBall && !e.big) { e.vx -= dx / d * .5; } // 玉も少しずつ曲がる
        }
        const drag = isBall ? (e.big ? 2.6 : 4.2) : e.y > .05 ? 1.2 : 11, k = Math.max(0, v - drag * DT) / (v || 1); e.vx *= k; e.vz *= k;
        if (v < .25 && e.y < .02 && this.t - e.t0 > .5) { e.st = 'down'; e.vx = e.vz = 0; }
      }
      if (live) this.quiet = 0; else this.quiet += DT; if (this.quiet > .35 || this.t > 9) this.done = true;
    }
    run() { while (!this.done) this.step(); return this; }
  }
  // 狙いの線：まっすぐ飛んだときの道筋（壁で1回はね返る）と、玉がじかに当たる人
  function aim(st, id, a, taken) {
    const e = st.E[id]; let x = e.x, z = e.z, cx = Math.cos(a), cz = Math.sin(a), go = 0, b = 0; const seg = [[x, z]], hits = [], far = 15;
    while (go < far && z > ZF && z < ZN) { x += cx * .06; z += cz * .06; go += .06; if (Math.abs(x) > RX - e.r * .5 && x * cx > 0) { seg.push([x, z]); cx = -cx; if (++b > 1) break; } for (const o of st.E) if (o !== e && !hits.includes(o.id) && !(taken && taken.has(o.id)) && Math.hypot(o.x - x, o.z - z) < e.r + o.r + .16) hits.push(o.id); }
    seg.push([x, z]); return { seg, hits };
  }
  root.BOWL = { DT, RX, ZN, ZF, HERO, BEAT, LIMIT, SPEED, ORDER, stage, beatTime, beatStand, Sim, aim, noise };
})(typeof window === 'undefined' ? globalThis : window);
