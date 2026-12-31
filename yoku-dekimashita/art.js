/* 絵（SVG）。使い回すものだけ */
const ART = {
  // はなまる
  hana(c = 'currentColor') { const n = 7, R = 66, q = 2.6, P = i => { const a = i / n * 6.283 + q; return `${(100 + R * Math.cos(a)).toFixed(1)} ${(100 + R * Math.sin(a)).toFixed(1)}`; }; let s = '';
    for (let i = 0; i <= 110; i++) { const a = q - 6.283 * 2.75 * (1 - i / 110), r = 4 + 62 * i / 110; s += (i ? 'L' : 'M') + (100 + r * Math.cos(a)).toFixed(1) + ' ' + (100 + r * Math.sin(a)).toFixed(1); }
    for (let i = 1; i <= n; i++) s += `A31 31 0 1 1 ${P(i)}`; return `<svg viewBox="-6 -6 212 212" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="${s}"/></svg>`; },
  pen: '<svg viewBox="0 0 120 120"><g transform="rotate(45 0 120) translate(0 120)"><path d="M0 0L-6-15H6z" fill="#e9d9bd"/><path d="M0 0l-2.200-6h4.400z" fill="#c01522"/><rect x="-7" y="-118" width="14" height="104" rx="2" fill="#c8202c"/><rect x="-7" y="-118" width="5" height="104" fill="#e2525a"/><rect x="-7" y="-122" width="14" height="14" rx="3" fill="#7d0f18"/></g></svg>',
  // ペンを持つ手。先は左下の角
  hand: (() => { const f = (d, w = 25) => `<path d="${d}" stroke="#3d383b" stroke-width="${w + 6}"/><path d="${d}" stroke="#b9b1ad" stroke-width="${w}"/>`;
    return `<svg viewBox="0 0 260 260"><g transform="translate(0 260)" fill="none" stroke-linecap="round" stroke-linejoin="round">${f('M158-78L134-34L108-20', 21)}${f('M146-92L112-46L86-30', 23)}${f('M136-104L96-66L66-44', 24)}<g transform="rotate(45)" stroke="none"><path d="M0 0L-6-15H6z" fill="#e9d9bd"/><path d="M0 0l-2.200-6h4.400z" fill="#8c1a1a"/><rect x="-7" y="-196" width="14" height="182" fill="#a81c26"/><rect x="-7" y="-196" width="5" height="182" fill="#c2414a"/></g>
<path d="M126-132Q160-150 196-128L262-112V-52L200-62Q170-50 146-66Q122-90 126-132z" fill="#b9b1ad" stroke="#3d383b" stroke-width="3"/>${f('M136-122L92-112L54-66', 24)}<path d="M128-134Q150-140 168-128L150-104L128-110z" fill="#b9b1ad"/>${f('M158-74L108-62L66-54', 24)}<path d="M150-88Q176-92 184-68L160-62z" fill="#b9b1ad"/>
<path d="M50-72q-6 8 2 14q8-2 10-10z" fill="#8f8590"/><path d="M60-62q-8 6-2 14q10 0 14-6z" fill="#8f8590"/><path d="M96-118q4 6 2 12M112-68q4 4 3 10M172-118q12-4 20 2M176-98q10-2 18 2" stroke="#857b7b" stroke-width="2.500"/><path d="M214-146L206-42L262-34V-156z" fill="#343848"/><path d="M214-146l-8 104h12l8-104z" fill="#d6d0c4"/></g></svg>`; })(),
  fly: '<svg viewBox="0 0 24 24"><g fill="#1a1512"><ellipse cx="12" cy="14" rx="3.400" ry="6"/><circle cx="12" cy="6.500" r="2.700"/><path d="M10 12L3 9M14 12l7-3M9 15l-6 1M15 15l6 1M10 18l-5 4M14 18l5 4" stroke="#1a1512" stroke-width="1"/></g><path d="M11 10Q3 14 5 21Q10 19 12 11Q14 19 19 21Q21 14 13 10z" fill="#8d8b86aa"/></svg>',
  // 窓の外：夕方の町と、こちらを見ている人
  town: `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><rect width="100" height="100" fill="#e08a5b"/><rect width="100" height="46" fill="#c9696a"/><rect width="100" height="22" fill="#8a4f74"/><circle cx="72" cy="52" r="9" fill="#ffe0a0"/><path d="M0 66l10-9 11 9v-5h16v7l9-8 10 8h12v-9h14v9l9-7 9 7v34H0z" fill="#4b3354"/><path d="M0 80h100v20H0z" fill="#2f2138"/><path d="M22 34v52" stroke="#2f2138" stroke-width="2"/><path d="M0 40Q22 34 50 42T100 38" stroke="#2f2138" stroke-width=".8" fill="none"/></svg>`,
  // 窓の外の人。⑦で近づき、⑧でたずねてくる
  man: '<svg viewBox="0 0 60 130"><path d="M30 6q15 0 15 17q0 11-8 16q18 4 20 24l3 67H0l3-67q2-20 20-24q-8-5-8-16q0-17 15-17z" fill="#120b17"/><g class="ey" fill="#f1e6d2"><ellipse cx="24.300" cy="22" rx="2.200" ry="1.300"/><ellipse cx="35.700" cy="22" rx="2.200" ry="1.300"/></g><g class="ey" fill="#120b17"><circle cx="24.300" cy="22" r=".8"/><circle cx="35.700" cy="22" r=".8"/></g></svg>',
  // 最後の部屋
  room: (() => { let w = ''; const c = ['#3b3634', '#443e3a', '#35302f', '#4a433e', '#3e3835']; for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) w += `<rect x="${112 + x * 27.5}" y="${34 + y * 27.5}" width="28" height="28" fill="${c[(x * 3 + y * 7 + x * y) % 5]}"/>`;
    return `<svg viewBox="0 0 360 380"><rect width="360" height="380" fill="#120e12"/><rect y="292" width="360" height="88" fill="#0b080a"/><rect x="104" y="26" width="154" height="154" fill="#5d4a35"/>${w}<path d="M112 103h138M181 34v138" stroke="#5d4a35" stroke-width="3" opacity=".5"/><path d="M168 90l9 4M205 62l8-3" stroke="#e0975e" stroke-width="2.500"/>
<path d="M214 300q-6-88 10-122q-16-14-13-40q5-26 29-26q26 1 28 28q0 24-13 37q34 9 38 47l6 76z" fill="#060406" stroke="#51424b" stroke-width="2"/>
<path d="M112 176h12v124h-12zM218 176h12v124h-12z" fill="#33241d"/><path d="M110 186h122v14H110z" fill="#3f2d24"/>
<path d="M118 300q-4-66 22-80l22-8h18l22 9q24 14 20 79z" fill="#4d5268"/><path d="M160 210l11 22 11-22z" fill="#bdb7b0"/>
<path d="M140 190q-4-34 30-36q36 1 32 37q-3 34-30 36q-28-3-32-37z" fill="#8f8784"/><path d="M134 200q-6-52 37-52q43 2 37 54q-5 10-9 14q2-22-8-30q-16 10-36 4q-12 6-12 25q-6-5-9-15z" fill="#1b1517"/>
<path d="M30 292h300l22 40H8z" fill="#4a3426"/><path d="M8 332h344v10H8z" fill="#33231a"/><path d="M126 298h92l8 27H116z" fill="#c9c2b2"/><circle cx="170" cy="311" r="10" fill="none" stroke="#a01c26" stroke-width="3"/>
<path d="M206 240q30 20 22 52q-6 14-30 18l-16 2q-4-8 4-11q22-6 22-14q-6-18-22-26z" fill="#454a5e"/><path d="M198 299q-14 0-20 7q0 7 8 7l20-3z" fill="#a49c98"/><path d="M190 312l-14 8 9-13 24-42 6 3z" fill="#b3202a"/>
<path d="M262 200q18 40-2 82q-22 22-52 26q-12 0-11-7q2-6 12-7q26-8 30-24q2-30-8-52z" fill="#060406" stroke="#51424b" stroke-width="2"/></svg>`; })()
};
