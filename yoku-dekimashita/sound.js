/* 音はすべてその場で合成する。ファイルは読みこまない */
const Snd = (() => {
  let ac = null, out = null, nb = null, mute = false, room = null;
  try { mute = localStorage.getItem('yoku-mute') === '1'; } catch (e) {}
  const on = () => { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = mute ? 0 : 1; const c = ac.createDynamicsCompressor(); out.connect(c).connect(ac.destination);
    nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; if (lv) low(lv); } if (ac.state !== 'running') ac.resume(); };
  const env = (g, t, a, v, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  const osc = (t, ty, f, f2, a, d, v) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t); if (f2 !== f) o.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(g, t, a, v, d); o.connect(g).connect(out); o.start(t); o.stop(t + a + d + .05); };
  const nz = (t, ty, f, f2, q, a, d, v) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; b.type = ty; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + a + d); env(g, t, a, v, d); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + a + d + .05); };
  // 部屋の低い音。進むほど大きくなる
  let lv = 0;
  const low = v => { lv = v; if (!ac) return; if (!room) { const g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 170; g.gain.value = .0001; [41.2, 43.6, 61.9].forEach(h => { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.connect(f); o.start(); }); f.connect(g).connect(out); room = g; } room.gain.setTargetAtTime(v || .0001, ac.currentTime, 1.6); };
  const F = {
    tap: t => osc(t, 'triangle', 620, 480, .003, .05, .13), no: t => { osc(t, 'square', 196, 185, .004, .16, .06); osc(t + .13, 'square', 165, 155, .004, .22, .06); },
    maru: t => nz(t, 'bandpass', 2600, 1300, 1.6, .05, .5, .32), pen: t => nz(t, 'bandpass', 3100 + Math.random() * 1300, 2300, 2.2, .008, .05, .13), flip: t => { nz(t, 'highpass', 1500, 5200, .5, .05, .2, .22); nz(t + .2, 'bandpass', 900, 500, .8, .01, .1, .18); },
    lock: t => { osc(t, 'square', 1400, 900, .002, .03, .12); nz(t + .16, 'bandpass', 1300, 600, 2, .002, .08, .5); osc(t + .17, 'triangle', 190, 120, .003, .14, .4); },
    off: t => { osc(t, 'square', 900, 500, .001, .02, .25); osc(t + .05, 'sine', 90, 34, .02, 2.2, .5); }, cut: t => { nz(t, 'highpass', 3500, 6500, .7, .002, .05, .5); osc(t + .02, 'square', 1700, 900, .001, .03, .1); },
    knock: t => { for (const d of [0, .42]) { nz(t + d, 'lowpass', 900, 220, 1.2, .002, .07, .9); osc(t + d, 'triangle', 210, 120, .002, .09, .5); } },
    sw: t => { osc(t, 'square', 900, 500, .001, .02, .2); nz(t + .01, 'bandpass', 1900, 900, 2, .002, .05, .3); }, vo: t => nz(t, 'bandpass', 700 + Math.random() * 900, 600, 3, .02, .07, .3),
    tick: t => { osc(t, 'square', 2300, 2000, .001, .015, .07); }, tock: t => osc(t, 'square', 1500, 1300, .001, .018, .08),
    heart: (t, v = 1) => { osc(t, 'sine', 82, 44, .006, .16, .8 * v); osc(t, 'triangle', 210, 95, .004, .08, .2 * v); osc(t + .22, 'sine', 68, 38, .006, .2, .55 * v); },
    tape: t => nz(t, 'bandpass', 1500, 3000, 1.2, .01, .13, .25), put: t => { nz(t, 'highpass', 2200, 1200, .6, .01, .1, .2); osc(t + .04, 'triangle', 150, 100, .003, .07, .25); },
    bell: t => { [[0, 659], [.42, 523]].forEach(([d, f]) => { osc(t + d, 'sine', f, f, .005, 1.1, .22); osc(t + d, 'sine', f * 3, f * 3, .003, .3, .04); }); }, steps: t => { for (let i = 0; i < 5; i++) nz(t + i * .42, 'lowpass', 420, 160, 1, .004, .1, .5 - i * .09); },
    fly: t => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(185, t); o.frequency.linearRampToValueAtTime(225, t + .2); o.frequency.linearRampToValueAtTime(170, t + .6); env(g, t, .12, .035, .5); o.connect(g).connect(out); o.start(t); o.stop(t + .8); },
    hit: t => { osc(t, 'sine', 70, 28, .004, 2.4, .9); nz(t, 'lowpass', 500, 60, .7, .004, 1.1, .5); [233, 247, 349].forEach(f => osc(t, 'sawtooth', f, f * .97, .01, 1.5, .035)); },
    turn: t => { osc(t, 'sine', 55, 40, .03, 1.5, .5); osc(t, 'triangle', 220, 208, .02, 1.3, .06); osc(t, 'triangle', 233, 221, .02, 1.3, .05); }, stamp: t => { nz(t, 'lowpass', 900, 120, .8, .002, .16, .9); osc(t, 'sine', 120, 50, .003, .24, .8); }
  };
  const p = (n, v) => { if (!ac || mute) return; try { F[n](ac.currentTime + .005, v); } catch (e) {} };
  // 先生の息。1＝ふつう、2＝おさえられている、3＝はなされたあと。0で止まる
  let br = 0, bt = 0;
  const breath = m => { if (m === br) return; br = m; clearTimeout(bt); if (!m) return; const f = () => { const [iv, v, lp] = [0, [3100, .05, 1500], [1250, .045, 520], [1500, .09, 1900]][br]; if (ac && !mute && !document.hidden) { const t = ac.currentTime + .01; nz(t, 'bandpass', lp * .6, lp, .9, iv * .00018, iv * .00017, v, 0); nz(t + iv * .00046, 'bandpass', lp * .8, lp * .35, .8, iv * .00012, iv * .0003, v * 1.25, 0); } bt = setTimeout(f, iv); }; f(); };
  document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  return { on, p, low, breath, get mute() { return mute; }, flip() { mute = !mute; try { localStorage.setItem('yoku-mute', mute ? '1' : '0'); } catch (e) {} if (ac) out.gain.setTargetAtTime(mute ? 0 : 1, ac.currentTime, .03); return mute; } };
})();
