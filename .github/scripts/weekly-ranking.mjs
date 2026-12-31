// 週間の人気ゲーム TOP3 を、GA4 のページ表示回数（直近7日間）から作り、index.html のランキング欄を書き換える。
// 使う値（GitHub の Secrets）：GA_SA_KEY = サービスアカウントの鍵（JSON そのもの）、GA_PROPERTY_ID = GA4 のプロパティID（数字）
// 対象はトップページにカードがあるゲームだけ。非公開のゲームや、トップに載っていないページは数えない。
// 試すとき：node .github/scripts/weekly-ranking.mjs --mock mock.json（GA を読まずに、{"/パス/": 表示回数} の JSON を使う）
import { readFileSync, writeFileSync } from 'node:fs';
import { createSign } from 'node:crypto';

const FILE = 'index.html';
const html = readFileSync(FILE, 'utf8');

// トップページのカードからゲームの一覧を作る
const cards = [...html.matchAll(/<article class="card[^"]*" id="g-([^"]+)"[\s\S]*?<\/article>/g)].map(m => {
  const b = m[0], pick = re => (b.match(re) || [])[1] || '';
  return { id: m[1], href: pick(/class="card-link" href="([^"]+)"/), img: pick(/<img src="([^"]+)"/), title: pick(/<h3>([\s\S]*?)<\/h3>/).trim(), sub: pick(/class="card-sub">([\s\S]*?)<\/span>/).trim() };
}).filter(c => c.href && c.title);
if (cards.length < 3) throw new Error('トップページのカードが読めませんでした');

// 集計するのは、日本時間で7日前から昨日までの7日間
const jst = d => new Date(d.getTime() + 9 * 3600e3);
const today = jst(new Date()); today.setUTCHours(0, 0, 0, 0);
const day = n => new Date(today.getTime() - n * 864e5);
const ymd = d => d.toISOString().slice(0, 10);
const md = d => `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
const from = day(7), to = day(1);

async function report() {
  const i = process.argv.indexOf('--mock');
  if (i > 0) return JSON.parse(readFileSync(process.argv[i + 1], 'utf8'));
  const key = JSON.parse(process.env.GA_SA_KEY || '{}'), prop = (process.env.GA_PROPERTY_ID || '').trim();
  if (!key.client_email || !key.private_key || !/^\d+$/.test(prop)) throw new Error('GA_SA_KEY か GA_PROPERTY_ID が設定されていません');
  const now = Math.floor(Date.now() / 1000), b64 = o => Buffer.from(JSON.stringify(o)).toString('base64url');
  const head = b64({ alg: 'RS256', typ: 'JWT' }), body = b64({ iss: key.client_email, scope: 'https://www.googleapis.com/auth/analytics.readonly', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 });
  const sig = createSign('RSA-SHA256').update(`${head}.${body}`).sign(key.private_key).toString('base64url');
  const t = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${head}.${body}.${sig}` }) }).then(r => r.json());
  if (!t.access_token) throw new Error('GA にログインできませんでした: ' + JSON.stringify(t).slice(0, 300));
  const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${prop}:runReport`, { method: 'POST', headers: { authorization: `Bearer ${t.access_token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ dateRanges: [{ startDate: ymd(from), endDate: ymd(to) }], dimensions: [{ name: 'pagePath' }], metrics: [{ name: 'screenPageViews' }], limit: 100000 }) }).then(r => r.json());
  if (r.error) throw new Error('GA の数字を読めませんでした: ' + JSON.stringify(r.error).slice(0, 300));
  return Object.fromEntries((r.rows || []).map(x => [x.dimensionValues[0].value, +x.metricValues[0].value]));
}

const views = await report();
const sum = {};
for (const [path, n] of Object.entries(views)) { const id = path.split('/').filter(Boolean)[0]; if (id) sum[id] = (sum[id] || 0) + n; }
const top = cards.map(c => ({ ...c, n: sum[c.id] || 0 })).filter(c => c.n > 0).sort((a, b) => b.n - a.n).slice(0, 3);
console.log('集計期間', ymd(from), '〜', ymd(to)); top.forEach((c, i) => console.log(i + 1, c.id, c.n));
if (top.length < 3) { console.log('表示回数のあるゲームが3本に足りないので、書き換えません'); process.exit(0); }

const li = top.map((c, i) => `      <li class="rk reveal" style="--d:${i * 90}ms">
        <a href="${c.href}">
          <span class="rk-img"><img src="${c.img}" alt="${c.title} のゲーム画面" loading="lazy" width="1200" height="630"></span>
          <span class="rk-body"><span class="rk-num">0${i + 1}</span><span class="rk-tx"><b>${c.title}</b><small>${c.sub}</small></span></span>
        </a>
      </li>`).join('\n');
const sec = html.match(/<section class="sec" id="ranking">[\s\S]*?<\/section>/);
if (!sec) throw new Error('ランキング欄が見つかりません');
const fromLabel = from.getUTCFullYear() + '年' + md(from), toLabel = (to.getUTCFullYear() !== from.getUTCFullYear() ? to.getUTCFullYear() + '年' : '') + md(to);
const out = sec[0]
  .replace(/<h2 class="sec-title">[\s\S]*?<\/h2>/, '<h2 class="sec-title">今週の人気ゲーム TOP3</h2>')
  .replace(/<p class="sec-note">[\s\S]*?<\/p>/, `<p class="sec-note">${fromLabel}〜${toLabel}の1週間・ページ表示回数順（毎週月曜に更新）</p>`)
  .replace(/<ol class="rank">[\s\S]*?<\/ol>/, `<ol class="rank">\n${li}\n      </ol>`);
writeFileSync(FILE, html.replace(sec[0], out));
console.log('ランキング欄を書き換えました');
