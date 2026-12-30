// 40種類の結末が、手のふるえを足した線でも出るか：node 100nichigo/tests/judge.js
const{judge,mood}=require('../judge.js'),fs=require('fs'),path=require('path');
const IDS=new Function(fs.readFileSync(path.join(__dirname,'../story.js'),'utf8')+';return IDS')();
const pts=(...p)=>i=>{for(let k=1;k<p.length;k++)if(i<=p[k][0]){const[a,x]=p[k-1],[b,y]=p[k];return x+(y-x)*(i-a)/(b-a||1)}return p[p.length-1][1]};
const S={flat:i=>.5,calm:pts([0,.5],[40,.55],[100,.52]),sneeze:pts([0,.5],[48,.5],[52,.85],[56,.5],[100,.5]),pulse:pts([0,.5],[20,.5],[23,.8],[26,.5],[45,.5],[48,.8],[51,.5],[72,.5],[75,.8],[78,.5],[100,.5]),
stairup:i=>.5+.1*Math.floor(i/22),stairdown:i=>.5-.1*Math.floor(i/22),bill:pts([0,.5],[60,.9],[92,.92],[100,.2]),dawn:pts([0,.5],[60,.15],[92,.12],[100,.7]),niboshi:pts([0,.5],[40,0],[100,0]),imo:pts([0,.5],[50,.3],[100,0]),
moon:pts([0,.5],[40,1],[100,1]),phoenix:pts([0,.5],[45,0],[55,0],[100,.6]),surf:i=>.5+.2*Math.sin(i/100*Math.PI*7.6),saw:i=>.4+.35*((i%20)/16<1?(i%20)/16:1-(i%20-16)/4),nemu:i=>.5+.2*(i%6<3?1:-1)*(i>2),
coaster:pts([0,.5],[8,.9],[20,.2],[26,.4],[45,.15],[52,.8],[60,.6],[72,.9],[100,.3]),jumpup:pts([0,.5],[50,.5],[52,.85],[100,.85]),jumpdown:pts([0,.5],[50,.5],[52,.15],[100,.15]),neko:pts([0,.5],[25,.85],[50,.55],[75,.86],[100,.45]),www:pts([0,.5],[25,.15],[50,.5],[75,.16],[100,.6]),
fuji:pts([0,.5],[50,.95],[100,.52]),peace:pts([0,.5],[50,.1],[100,.52]),tub:i=>.5-.35*Math.sqrt(Math.max(0,1-Math.pow((i-50)/50,4)))+(i>98?.02:0),gyakuten:pts([0,.5],[40,.15],[100,.85]),bubble:pts([0,.5],[40,.92],[100,.2]),oku:pts([0,.5],[100,.93]),fast:i=>.5+.45*Math.pow(i/100,3),
gold:pts([0,.5],[25,.88],[100,.9]),teiji:pts([0,.5],[100,.7]),hatake:pts([0,.5],[100,.1]),yojo:pts([0,.5],[30,.25],[100,.25]),moyashi:pts([0,.5],[100,.41]),menu:pts([0,.5],[20,.75],[45,.4],[70,.95],[100,.55]),dance:pts([0,.5],[35,.75],[60,.55],[100,.85]),lost:pts([0,.5],[35,.25],[60,.45],[100,.15]),
reset:pts([0,.5],[50,.9],[100,.5]),zeroone:pts([0,.5],[10,.98],[30,.02],[50,.98],[70,.02],[90,.98],[100,.5]),lucky:pts([0,.5],[100,.6481]),early0:pts([0,.5],[4,0],[100,0]),early1:pts([0,.5],[4,1],[100,1])};
module.exports={S,make:(id,j=0)=>[...Array(101)].map((_,i)=>i?Math.min(1,Math.max(0,S[id](i)+(Math.random()-.5)*2*j)):.5)};
if(require.main===module){let ng=0;for(const id of IDS){if(!S[id]){console.log('見本なし',id);ng++;continue}
  const j=/flat|reset|lucky/.test(id)?0:.008,r={};for(let k=0;k<200;k++){const x=judge(module.exports.make(id,j));r[x]=(r[x]||0)+1}
  if((r[id]||0)<185){ng++;console.log('NG',id,JSON.stringify(r))}}
// でたらめな線でも必ず結末が決まり、かたよりすぎない
const c={};for(let k=0;k<20000;k++){const m=1+Math.random()*6|0,p=[[0,.5]];for(let q=1;q<=m;q++)p.push([q*100/m,Math.random()]);const f=pts(...p),v=[...Array(101)].map((_,i)=>f(i)),x=judge(v);if(!IDS.includes(x))throw x;for(let i=1;i<=100;i+=7)mood(v,i);c[x]=(c[x]||0)+1}
console.log(Object.entries(c).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+(n/200).toFixed(1)+'%').join(', '));console.log(ng?ng+'件NG':'40種類すべてOK');process.exit(ng?1:0)}
