// 計算の確認：node nounai-rosenzu/tests/engine.js
const O=require('../data.js'),E=require('../engine.js')(O);let ng=0;const bad=m=>{if(ng++<10)console.log('NG',m)};const memo=new Map,from=s=>memo.get(s)||(memo.set(s,E.from(s)),memo.get(s));
// どんな行き方を選んでも「最速」より早くならない
let n=0;for(let i=0;i<60000;i++){let k=Math.random()*O.N.length|0;const s=k,p=[];let a=E.NL;for(let j=0;j<5;j++){const o=E.at[k].filter(l=>l!==a).map(l=>[l,0]);if(!p.length||p[p.length-1].line!==E.NL)E.walks[k].forEach(w=>o.push([E.NL,w[0]]));if(!o.length)break;let[l,t]=o[Math.random()*o.length|0];if(l!==E.NL){const m=[...E.legs[l].get(k).keys()];t=m[Math.random()*m.length|0]}p.push({from:k,to:t,line:l});a=l===E.NL?E.NL:E.arrL(l,t);k=t;if(k===s)break;n++;if(E.cost(p).sum<E.time(from(s),k))bad('最速より早い '+JSON.stringify(p))}}
// 出題：全部の区間が、画面で選べる駅だけを通って解けて、計算が一致する
O.P.forEach((P,i)=>{for(let j=0;j<P.length;j+=2){const[s,t]=[P[j],P[j+1]],r=from(s),p=E.path(r,t),c=E.cost(p);if(!O.N[s][4]||!O.N[t][4])bad('23区の外');if(c.sum!==E.time(r,t))bad('計算 '+O.N[s][0]+O.N[t][0]);
 for(const g of p)if(g.to!==t&&g.line!==E.NL){const al=E.arrL(g.line,g.to);if(!(E.at[g.to].some(x=>x!==al&&x!==g.line)||E.walks[g.to].length))bad('選べない駅 '+O.N[g.to][0])}
 for(let q=1;q<p.length;q++)if(p[q].line!==E.NL&&p[q-1].line!==E.NL&&E.arrL(p[q-1].line,p[q-1].to)===p[q].line)bad('同じ路線に乗り直し '+O.N[s][0]+O.N[t][0])}if(P.length!==800)bad('問題の数')});
console.log('試した行き方',n,ng?'NG '+ng:'OK');process.exit(ng?1:0);
