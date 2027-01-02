// 計算の確認：node nounai-rosenzu/tests/engine.js [都市。なければ東京]
const CT=process.argv[2]||'tokyo',O=require('../data'+(CT==='tokyo'?'':'-'+CT)+'.js'),E=require('../engine.js')(O);let ng=0;const bad=m=>{if(ng++<10)console.log('NG',m)};const memo=new Map,from=s=>memo.get(s)||(memo.set(s,E.from(s)),memo.get(s));
// どんな行き方を選んでも「最速」より早くならない（同じ路線への乗り直しは、最速CPUでは重複乗車に見えるため除いている）
let n=0;for(let i=0;i<60000;i++){let k=Math.random()*O.N.length|0;const s=k,p=[];let a=E.NL;for(let j=0;j<5;j++){const o=E.at[k].filter(l=>l!==a).map(l=>[l,0]);if(!p.length||p[p.length-1].line!==E.NL)E.walks[k].forEach(w=>o.push([E.NL,w[0]]));if(!o.length)break;let[l,t]=o[Math.random()*o.length|0];if(l!==E.NL){const m=[...E.legs[l].get(k).keys()];t=m[Math.random()*m.length|0]}p.push({from:k,to:t,line:l});a=l===E.NL?E.NL:E.arrL(l,t);k=t;if(k===s)break;n++;const ls=p.filter(g=>g.line!==E.NL).map(g=>g.line);if(new Set(ls).size===ls.length&&E.cost(p).sum<E.time(from(s),k))bad('最速より早い '+JSON.stringify(p))}}
// 出題：全部の区間が、画面で選べる駅だけを通って解けて、計算が一致する
O.P.forEach((P,i)=>{for(let j=0;j<P.length;j+=2){const[s,t]=[P[j],P[j+1]],r=from(s),p=E.path(r,t),c=E.cost(p);if(!O.N[s][4]||!O.N[t][4])bad('23区の外');if(c.sum!==E.time(r,t))bad('計算 '+O.N[s][0]+O.N[t][0]);
 for(const g of p)if(g.to!==t&&g.line!==E.NL){const al=E.arrL(g.line,g.to);if(!(al!==g.line||E.at[g.to].some(x=>x!==al&&x!==g.line)||E.walks[g.to].length))bad('選べない駅 '+O.N[g.to][0])}
 for(let q=1;q<p.length;q++)if(p[q].line!==E.NL&&p[q-1].line!==E.NL&&p[q-1].line===p[q].line)bad('同じ路線に乗り直し '+O.N[s][0]+O.N[t][0])}
 // 直通で着いたホームの路線への乗り換え（横浜線→横浜→根岸線）は乗り直しではない
 if(CT==='tokyo'?P.length!==800:P.length<180||P.length%2)bad('問題の数')});
// 乗車時間が、駅のあいだの直線距離から見て早すぎないか（時速90kmまで）、長すぎないか
E.legs.forEach((M,l)=>M.forEach((m,k)=>m.forEach((v,q)=>{const km=Math.hypot((O.N[k][2]-O.N[q][2])*91,(O.N[k][3]-O.N[q][3])*111),t=v[0]/6;if(!(t>=1)||t%1||km/(t+1)*60>90||t>95||O.kinds[v[1]]===undefined)bad('乗車時間 '+O.L[l].n+O.N[k][0]+'→'+O.N[q][0]+' '+t+'分 '+km.toFixed(1)+'km');const w=E.legs[l].get(q)?.get(k);if(w&&Math.abs(w[0]-v[0])>48)bad('行きと帰りで大きくちがう '+O.L[l].n+O.N[k][0]+'⇔'+O.N[q][0]+' '+t+' '+w[0]/6)})));
console.log(CT,'試した行き方',n,ng?'NG '+ng:'OK');process.exit(ng?1:0);
