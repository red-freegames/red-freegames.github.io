'use strict';
/* ==== 株価の線から、各国の指標を1日ずつ計算する ====
 はじまりの値は2026年末ごろの実際の水準（日経平均の終値 61,060円、1ドル162円台、日本10年2.77%、日銀1.50%、S&P500 7,393、米10年5.06%、上海3,584、1ドル6.70元、VIX 15.6、金3,555ドル、WTI 78.7ドル、家計の株式等493兆円＝日銀 資金循環 2026年9月末）。
 動く大きさは、過去の相場での関係をもとに決めた目安で、予測ではない。例：2024年8月5日は12.4%の急落で、円が1ドル150円から142円ほどへ上がった
 g 株価の高さ（-1〜1） G ゆっくり効く高さ s 急落のショック（0〜1、日がたつと消える） vo 値動きの荒さ c 市場が止まった危機（0〜1） */
const KEY_={ws:['世界の株（はじめを100）','',0],vix:['恐怖指数（高いほど不安）','',1],gold:['金 1オンス','ドル',0],oil:['原油 1バレル','ドル',1],yen:['1ドル','円',1],home:['家計がもつ株式','兆円',0],jgb:['長期金利','%',2],boj:['日銀の政策金利','%',2],us:['米国株（500社）','',0],ust:['長期金利','%',2],sh:['上海株','',0],cny:['1元','円',1],usdcny:['1ドル','元',2]};
const EKEY={W:['ws','vix','gold','oil'],J:['yen','home','jgb','boj'],U:['us','ust'],C:['sh','cny','usdcny']};
function econ(v){const o={};for(const k in KEY_)o[k]=[];let G=0,q=0,s=0,vo=0,c=0,boj=1.5;
  for(let i=0;i<=100;i++){const p=v[i],d=i?p-v[i-1]:0,g=(p-.5)/.5;G+=(g-G)*.12;q+=(g-q)*.4;s=Math.min(1,s*.92+Math.max(0,-d-.006)*4.6);vo=vo*.88+Math.abs(d)*.12;c=c*.95+(p<.08?.05:0);
    // 金融政策決定会合は100日のうちに2回ほど。危機のときは臨時に動く
    if(i===23||i===78){if(c<.25){if(G<-.7)boj-=.5;else if(s>.25||G<-.42)boj-=.25;else if(G>.08)boj+=G>.75?.5:.25}}boj=Math.max(.1,c>.35?.1:boj);
    const hot=Math.max(0,q-.7),yen=162.5*(1+.09*G-.1*s+.45*c),cny=6.7*(1+.22*(yen/162.5-1));
    const e={ws:100*(1+.13*q-.19*s-.2*c),vix:Math.min(85,Math.max(9.5,15.6+62*s+vo*260+40*c+Math.max(0,-g)*10-(i>20&&vo<.002?2.4:0))),gold:3555*(1+.2*s+(G<0?-.1*G:-.03*G)+.35*c),oil:78.7*(1+.16*G-.22*s-.25*c),yen,home:493*p/.5,jgb:Math.max(.4,2.77+.85*G-.3*s+2.6*c),boj,us:7393*(1+.16*q-.2*s-.15*c),ust:5.06+.3*G-.55*s+1.1*c,sh:3584*(1+.1*q-.13*s-.12*c-.3*hot),cny:yen/cny,usdcny:cny};
    for(const k in e)o[k].push(e[k])}
  return o}
const fmtE=(k,x)=>{const m=KEY_[k];return x.toLocaleString('ja-JP',{minimumFractionDigits:m[2],maximumFractionDigits:m[2]})+m[1]};
/* 地図とビルの色と高さに使う、その国の勢い（-1〜1） */
const power=(e,v,i)=>({J:Math.max(-1,Math.min(1,(v[i]-.5)*2.2)),U:Math.max(-1,Math.min(1,(e.us[i]/e.us[0]-1)*5.5)),C:Math.max(-1,Math.min(1,(e.sh[i]/e.sh[0]-1)*7)),W:Math.max(-1,Math.min(1,(e.ws[i]/e.ws[0]-1)*6.5))});
if(typeof module!=='undefined')module.exports={econ,EKEY,KEY_,fmtE};
