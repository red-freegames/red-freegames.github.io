/* そのまま動くな：解除したあとに何が起きるかを計算する部分。画面には触らない。
   同じ配置なら必ず同じ結果になる（固定刻み・乱数なし）ので、防犯カメラの再生にもそのまま使う。
   座標は x=右、z=手前。向き a は (cos a, sin a) = (x, z)。 */
(function (root) {
  'use strict';
  const DT = 1 / 120, RX = 4.5, RZ = 4.9, R = .42;

  const at = (o, x, z) => Object.assign({ x, z }, o);
  const face = (o, h) => Math.atan2(h.z - o.z, h.x - o.x);

  // atk: 殴りかかってくる距離 / dmg: 当てたときの強さ / hp: 倒れるまでの回数
  // ステージ1は河原。石のそばへ行き、向きを変えて投げ返すだけ。リーゼントの後ろの1人は巻き込まれて倒れる
  function lesson() {
    const h = { x: 0, z: 1.3 }, E = [
      at({ id: 'thMug', name: 'リーゼント', atk: 0, hp: 1 }, -1.9, -2.2),
      at({ id: 'thTray', name: 'モヒカン', atk: 0, hp: 1 }, 2.3, -1.5),
      at({ id: 'kick', name: 'アロハ', atk: 0, hp: 1, base: 'jeer' }, -2.75, -3.75)];
    const P = [at({ id: 'stoneA', kind: 'stone', by: 'thMug', name: '石', v: 9, pow: 7.5, dmg: 1 }, -.78, -.15), at({ id: 'stoneB', kind: 'stone', by: 'thTray', name: '石', v: 9, pow: 7, dmg: 1 }, 1.05, .02)];
    for (const o of E.concat(P)) o.a = face(o, h);
    return { n: 1, guide: true, place: 'river', tasks: P.map(p => ({ id: p.id, to: p.by })), safe: { x: 0, z: 3 }, view: [2.9, -4, 3.1], hero: h, E, P, F: [] };
  }
  // ステージ2は屋上。殴りかかる2人を向かい合わせると相打ちになり、それぞれ後ろの見物人まで吹っ飛ぶ。
  // 向きを変えた直後の立ち位置は吹っ飛ぶ先にあたるので、最後に一歩よける必要がある
  function roof() {
    const h = { x: .7, z: 1.3 }, E = [
      at({ id: 'punch', name: '金髪', atk: 2.2, pow: 8, dmg: 1, hp: 1 }, -1.1, .5),
      at({ id: 'kick', name: 'アロハ', atk: 2.9, pow: 8, dmg: 1, hp: 1 }, 1, -1.6),
      at({ id: 'thMug', name: 'リーゼント', atk: 0, hp: 1, base: 'jeer' }, -2.35, 1.75),
      at({ id: 'thTray', name: 'モヒカン', atk: 0, hp: 1, base: 'jeer' }, 2.25, -2.85)];
    for (const o of E) o.a = face(o, h);
    return { n: 2, guide: true, place: 'roof', tasks: [{ id: 'punch', to: 'kick' }, { id: 'kick', to: 'punch' }], safe: { x: 1.9, z: 1.7 }, view: [2.95, -3.1, 2.7], hero: h, E, P: [], F: [] };
  }
  // ステージ3は空いている居酒屋。ちょうちんを切る・丸腰の相手を殴り飛ばす、を1つずつ
  function bar() {
    const h = { x: 0, z: .8 }, E = [
      at({ id: 'thMug', name: 'リーゼント', atk: 0, hp: 1 }, -2.1, -2.3),
      at({ id: 'boss', name: '親分', atk: 0, hp: 2, r: .62 }, 2.4, -3),
      at({ id: 'thTray', name: 'モヒカン', atk: 0, hp: 1, base: 'guard' }, -.9, 2.6),
      at({ id: 'thSkw', name: 'パンチパーマ', atk: 0, hp: 1, base: 'guard' }, 1.2, 2.9)];
    const P = [at({ id: 'mug', by: 'thMug', name: 'ジョッキ', v: 9, pow: 7, dmg: 1 }, -.85, -.55)];
    for (const o of E.concat(P)) o.a = face(o, h);
    return { n: 3, guide: true, place: 'izakaya', tasks: [{ id: 'mug', to: 'thMug' }, { id: 'lantern', cut: true }, { id: 'thTray', beat: true, to: 'thSkw' }], safe: { x: 0, z: .3 }, view: [2.9, -3.7, 3.3], hero: h, E, P, F: [at({ id: 'lantern', name: '大ちょうちん', r: 1.15, cut: false }, 2.4, -3)] };
  }
  // ステージ4は満席の7人。案内なし
  function stage(n = 4) {
    if (n === 1) return lesson(); if (n === 2) return roof(); if (n === 3) return bar();
    const h = { x: 0, z: .7 };
    const E = [
      at({ id: 'punch', name: '金髪', atk: .75, pow: 7, dmg: 1, hp: 1 }, -1.4, 1.0),
      at({ id: 'kick', name: 'アロハ', atk: 3.4, pow: 8, dmg: 1, hp: 1 }, 2.1, -.55),
      at({ id: 'chair', name: 'タンクトップ', atk: 1.9, pow: 7.5, dmg: 2, hp: 1 }, .75, 3.35),
      at({ id: 'thMug', name: 'リーゼント', atk: 0, hp: 1 }, -3.2, -2.5),
      at({ id: 'thSkw', name: 'パンチパーマ', atk: 0, hp: 1 }, 3.5, 2.3),
      at({ id: 'thTray', name: 'モヒカン', atk: 0, hp: 1 }, -.35, -3.1),
      at({ id: 'boss', name: '親分', atk: 0, hp: 2, r: .62 }, 2.75, -3.4),
    ];
    const P = [
      at({ id: 'mug', by: 'thMug', name: 'ジョッキ', v: 9, pow: 7, dmg: 1 }, -1.55, -.75),
      at({ id: 'skewer', by: 'thSkw', name: '焼き鳥', v: 11, pow: 2.6, dmg: 1, fan: .23 }, 1.8, 1.5),
      at({ id: 'tray', by: 'thTray', name: 'お盆', v: 10, pow: 3.4, dmg: 1, pierce: 1, bounce: 1 }, -.15, -1.15),
    ];
    for (const o of E.concat(P)) o.a = face(o, h);
    const F = [at({ id: 'lantern', name: '大ちょうちん', r: 1.15, cut: false }, 2.75, -3.4)];
    return { n: 4, place: 'izakaya', view: [3.95, -4.1, 4.3], hero: h, E, P, F };
  }
  const clone = s => ({ ...s, hero: { ...s.hero }, E: s.E.map(o => ({ ...o })), P: s.P.map(o => ({ ...o })), F: s.F.map(o => ({ ...o })) });

  class Sim {
    constructor(s) {
      s = clone(s); this.t = 0; this.ev = []; this.hit = null; this.done = false;
      this.hero = { ...s.hero, st: 'stand', vx: 0, vz: 0, t0: 0 };
      this.E = s.E.map(e => ({ ...e, r: e.r || R, st: e.beat !== undefined ? 'stun' : e.atk ? 'wind' : 'idle', vx: 0, vz: 0, go: 0, t0: 0 }));
      this.P = [];
      for (const p of s.P) for (const d of p.fan ? [-p.fan, 0, p.fan] : [0])
        this.P.push({ ...p, a: p.a + d, live: true, hits: [], b: p.bounce || 0, off: d });
      this.F = s.F.map(f => ({ ...f, y: 3.1, vy: 0, down: false }));
    }
    log(type, o) { this.ev.push({ t: this.t, type, ...o }); }
    down(e) { return e.st === 'fling' || e.st === 'down'; }
    // e が dir(単位ベクトル) の向きに力 pow で飛ばされる
    hurt(e, dx, dz, pow, dmg, by) {
      if (e === this.hero) {
        if (this.hit) return; this.hit = by; e.st = 'fling'; e.t0 = this.t; e.vx = dx * pow; e.vz = dz * pow; this.log('hero', { by, x: e.x, z: e.z }); return;
      }
      if (this.down(e)) return;
      e.hp -= dmg;
      if (e.hp > 0) { this.log('guard', { who: e.id, by, x: e.x, z: e.z }); return; }
      e.st = 'fling'; e.t0 = this.t; e.vx = dx * pow; e.vz = dz * pow; e.by = by;
      this.log('ko', { who: e.id, by, x: e.x, z: e.z, n: this.E.filter(q => this.down(q)).length });
    }
    step() {
      this.t += DT; const all = this.E.concat(this.hero); let busy = this.t < .5;
      // 止まっている間に殴っておいた人：動き出したとたん、溜まった分が一気に効く（beat = 飛ぶ向き）
      this.E.forEach((e, i) => { if (e.st !== 'stun') return; busy = true; if (this.t < .04 + i * .03) return; e.hp = 1; this.log('fist', { who: e.id, x: e.x, z: e.z }); this.hurt(e, Math.cos(e.beat), Math.sin(e.beat), 7.5, 1, 'fist'); });
      // 飛んでいる物
      for (const p of this.P) {
        if (!p.live) continue; busy = true;
        const c = Math.cos(p.a), s = Math.sin(p.a); p.x += c * p.v * DT; p.z += s * p.v * DT;
        for (const e of all) {
          if (this.down(e) || p.hits.includes(e.id || 'hero')) continue;
          if (Math.hypot(e.x - p.x, e.z - p.z) < (e.r || R) + .14) {
            p.hits.push(e.id || 'hero'); this.log('smash', { p: p.id, x: p.x, z: p.z });
            this.hurt(e, c, s, p.pow, p.dmg, p.id); if (!p.pierce) { p.live = false; break; }
          }
        }
        if (p.live && (Math.abs(p.x) > RX + .2 || Math.abs(p.z) > RZ + .2)) {
          if (p.b > 0) { p.b--; if (Math.abs(p.x) > RX + .2) { p.a = Math.PI - p.a; p.x = Math.sign(p.x) * (RX + .19); } else { p.a = -p.a; p.z = Math.sign(p.z) * (RZ + .19); } p.hits = []; this.log('bounce', { p: p.id, x: p.x, z: p.z }); }
          else { p.live = false; this.log('wall', { p: p.id, x: p.x, z: p.z }); }
        }
      }
      // 殴りかかる人
      for (const e of this.E) {
        if (e.st === 'wind') { busy = true; if (this.t > .14) { e.st = 'lunge'; e.t0 = this.t; } }
        if (e.st !== 'lunge') continue; busy = true;
        const c = Math.cos(e.a), s = Math.sin(e.a); e.x += c * 6.5 * DT; e.z += s * 6.5 * DT; e.go += 6.5 * DT;
        for (const o of all) {
          if (o === e || this.down(o)) continue; const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz);
          if (d > (o.r || R) + .5 || (dx * c + dz * s) / (d || 1) < .45) continue;
          const cross = (o.st === 'wind' || o.st === 'lunge') && Math.cos(o.a - e.a) < -.8;
          e.st = 'after'; e.t0 = this.t; this.log('blow', { who: e.id, x: (e.x + o.x) / 2, z: (e.z + o.z) / 2, cross });
          this.hurt(o, c, s, e.pow, e.dmg, e.id);
          if (cross) this.hurt(e, -c, -s, o.pow, o.dmg, o.id);
          break;
        }
        if (e.st === 'lunge' && (e.go >= e.atk || Math.abs(e.x) > RX - .1 || Math.abs(e.z) > RZ - .1)) { e.st = 'after'; e.t0 = this.t; this.log('miss', { who: e.id, x: e.x, z: e.z }); }
      }
      // 吹っ飛んだ人は、立っている人を巻き込む
      for (const e of all) {
        if (e.st !== 'fling') continue; busy = true; let v = Math.hypot(e.vx, e.vz);
        e.x += e.vx * DT; e.z += e.vz * DT;
        if (Math.abs(e.x) > RX - .2) { e.x = Math.sign(e.x) * (RX - .2); if (v > 3) this.log('thud', { x: e.x, z: e.z }); e.vx *= -.3; }
        if (Math.abs(e.z) > RZ - .2) { e.z = Math.sign(e.z) * (RZ - .2); if (v > 3) this.log('thud', { x: e.x, z: e.z }); e.vz *= -.3; }
        if (v > 1.8) for (const o of all) {
          if (o === e || this.down(o)) continue; const dx = o.x - e.x, dz = o.z - e.z, d = Math.hypot(dx, dz);
          if (d > (o.r || R) + .42 || dx * e.vx + dz * e.vz <= 0) continue;
          const nx = (dx / d + e.vx / v) / 2, nz = (dz / d + e.vz / v) / 2, n = Math.hypot(nx, nz) || 1;
          this.log('bump', { x: o.x, z: o.z }); this.hurt(o, nx / n, nz / n, v * .75, 1, e.id || 'hero'); e.vx *= .5; e.vz *= .5; break;
        }
        v = Math.hypot(e.vx, e.vz); const k = Math.max(0, v - 9 * DT) / (v || 1); e.vx *= k; e.vz *= k;
        if (v < .05 && this.t - e.t0 > .55) { e.st = 'down'; this.log('land', { x: e.x, z: e.z }); }
      }
      // 落ちる物
      for (const f of this.F) {
        if (!f.cut || f.down) continue; busy = true; f.vy += 22 * DT; f.y -= f.vy * DT;
        if (f.y < 1.35 && !f.hitDone) { f.hitDone = true; for (const e of all) { const dx = e.x - f.x, dz = e.z - f.z, d = Math.hypot(dx, dz); if (d < f.r) this.hurt(e, d > .05 ? dx / d : 0, d > .05 ? dz / d : 1, 2.4, 2, f.id); } }
        if (f.y < .45) { f.y = .45; f.down = true; this.log('crash', { x: f.x, z: f.z }); }
      }
      if (!busy || this.t > 5) this.done = true;
    }
    get n() { return this.E.filter(e => this.down(e)).length; }
    get clear() { return this.done && !this.hit && this.n === this.E.length; }
    run() { while (!this.done) this.step(); return this; }
  }

  // その場から a の向きに出したとき、最初にどこへ届くか（ねらい線と、いま自分に当たる線の表示用）
  function trace(s, o, a, self) {
    const len = o.atk || 20, seg = [], hits = []; let x = o.x, z = o.z, b = o.bounce || 0, go = 0; seg.push([x, z]);
    const who = s.E.filter(e => e !== o && e.id !== self).concat({ ...s.hero, id: 'hero' });
    while (go < len) {
      x += Math.cos(a) * .05; z += Math.sin(a) * .05; go += .05;
      const near = who.find(e => { const dx = e.x - x, dz = e.z - z, d = Math.hypot(dx, dz); return !hits.includes(e.id) && d < (e.r || R) + (o.atk ? .5 : .14) && (!o.atk || (dx * Math.cos(a) + dz * Math.sin(a)) / (d || 1) >= .45); });
      if (near) { hits.push(near.id); if (!o.pierce) break; }
      if (Math.abs(x) > RX || Math.abs(z) > RZ) { if (b-- > 0) { seg.push([x, z]); if (Math.abs(x) > RX) { a = Math.PI - a; x = Math.sign(x) * RX; } else { a = -a; z = Math.sign(z) * RZ; } } else break; }
    }
    seg.push([x, z]); return { seg, hits };
  }
  // 相手の後ろ（向けた方向の反対側）に立って触る
  function standFor(o, a, hero) {
    let x, z;
    if ('cut' in o) { const d = Math.atan2(hero.z - o.z, hero.x - o.x); x = o.x + Math.cos(d) * 1.45; z = o.z + Math.sin(d) * 1.45; }
    else { const k = o.hp ? .8 : .6; x = o.x - Math.cos(a) * k; z = o.z - Math.sin(a) * k; }
    return { x: Math.max(-RX + .3, Math.min(RX - .3, x)), z: Math.max(-RZ + .3, Math.min(RZ - .3, z)) };
  }
  // 殴り飛ばす向き a の、反対側に立つ
  function beatStand(o, a) {
    const k = (o.r || R) + .42; return { x: Math.max(-RX + .3, Math.min(RX - .3, o.x - Math.cos(a) * k)), z: Math.max(-RZ + .3, Math.min(RZ - .3, o.z - Math.sin(a) * k)) };
  }
  const BEAT = 2; // 1人殴るのにかかる秒数
  root.SIM = { DT, RX, RZ, R, stage, clone, Sim, trace, standFor, SPEED: 6, ACT: .42, BEAT, LIMIT: 10, beatStand, beatTime: e => BEAT * e.hp };
})(typeof window === 'undefined' ? globalThis : window);
