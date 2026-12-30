// 30種類の結末が、手のふるえを足した線でも出るか：node 100nichigo/tests/judge.js
const{judge,mood}=require('../judge.js'),fs=require('fs'),path=require('path');
const IDS=new Function(fs.readFileSync(path.join(__dirname,'../story.js'),'utf8')+';return IDS')();
const pts=(...p)=>i=>{for(let k=1;k<p.length;k++)if(i<=p[k][0]){const[a,x]=p[k-1],[b,y]=p[k];return x+(y-x)*(i-a)/(b-a||1)}return p[p.length-1][1]};
const S={calm:pts([0,.5],[40,.54],[100,.51]),flash:pts([0,.5],[48,.5],[52,.2],[56,.5],[100,.5]),spike:pts([0,.5],[48,.5],[52,.85],[56,.5],[100,.5]),stepup:pts([0,.5],[50,.5],[52,.8],[100,.8]),shock:pts([0,.5],[50,.5],[52,.22],[100,.22]),stairup:i=>.5+.1*Math.floor(i/22),stairdown:i=>.5-.1*Math.floor(i/22),
crash:pts([0,.5],[60,.9],[92,.92],[100,.2]),squeeze:pts([0,.5],[60,.15],[92,.12],[100,.7]),zero:pts([0,.5],[40,0],[100,0]),rebuild:pts([0,.5],[45,0],[55,0],[100,.6]),mania:pts([0,.5],[40,1],[100,1]),burst:pts([0,.5],[40,.92],[100,.2]),round:pts([0,.5],[50,.95],[100,.52]),dtop:pts([0,.5],[25,.85],[50,.55],[75,.86],[100,.45]),dbottom:pts([0,.5],[25,.15],[50,.45],[75,.16],[100,.6]),
vshape:pts([0,.5],[50,.12],[100,.52]),ushape:i=>.5-.35*Math.sqrt(Math.max(0,1-Math.pow((i-50)/50,4)))+(i>98?.02:0),revival:pts([0,.5],[40,.15],[100,.85]),boom:pts([0,.5],[100,.93]),accel:i=>.5+.45*Math.pow(i/100,3),plateau:pts([0,.5],[25,.88],[100,.9]),virtuous:pts([0,.5],[100,.68]),dips:pts([0,.5],[35,.75],[60,.58],[100,.85]),deadcat:pts([0,.5],[35,.25],[60,.45],[100,.15]),
slow:pts([0,.5],[100,.41]),bear:pts([0,.5],[100,.12]),lost:pts([0,.5],[30,.25],[100,.25]),vola:pts([0,.5],[8,.9],[20,.2],[26,.4],[45,.15],[52,.8],[60,.6],[72,.9],[100,.3]),range:pts([0,.5],[20,.75],[45,.4],[70,.95],[100,.55])};
module.exports={S,make:(id,j=0)=>[...Array(101)].map((_,i)=>i?Math.min(1,Math.max(0,S[id](i)+(Math.random()-.5)*2*j)):.5)};
if(require.main===module){let ng=0;for(const id of IDS){if(!S[id]){console.log('見本なし',id);ng++;continue}
  const j=/calm/.test(id)?.004:.008,r={};for(let k=0;k<200;k++){const x=judge(module.exports.make(id,j));r[x]=(r[x]||0)+1}
  if((r[id]||0)<185){ng++;console.log('NG',id,JSON.stringify(r))}}
// でたらめな線でも必ず結末が決まり、かたよりすぎない
const c={};for(let k=0;k<20000;k++){const m=1+Math.random()*6|0,p=[[0,.5]];for(let q=1;q<=m;q++)p.push([q*100/m,Math.random()]);const f=pts(...p),v=[...Array(101)].map((_,i)=>f(i)),x=judge(v);if(!IDS.includes(x))throw x;for(let i=1;i<=100;i+=7)mood(v,i);c[x]=(c[x]||0)+1}
console.log(Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+(n/200).toFixed(1)+'%').join(', '));console.log(ng?ng+'件NG':'30種類すべてOK');process.exit(ng?1:0)}
