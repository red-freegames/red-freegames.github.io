// 画面のちらつき：合戦を1/30秒ずつ進め、画面全体の明るさが1コマで跳ねる量を測る。 node chika.js [手本]
const open = require('./open.js'); (async () => {
  const { b, p, errs } = await open({ w: 195, h: 390 }), pre = +(process.argv[2] || 1);
  const r = await p.evaluate(`(async()=>{document.getElementById('boot').style.display='none';T.build(T.fix(T.PRESETS[${pre}].c));T.G.c=T.G.B.c;await T.startWar(1);for(let i=0;i<30;i++)T.tick(1/30);const c=document.createElement('canvas');c.width=49;c.height=98;const x=c.getContext('2d',{willReadFrequently:true}),M=[];for(let i=0;i<150;i++){T.tick(1/30);T.render();x.drawImage(T.renderer.domElement,0,0,49,98);const d=x.getImageData(0,0,49,98).data;let s=0;for(let k=0;k<d.length;k+=4)s+=d[k]*.3+d[k+1]*.59+d[k+2]*.11;M.push(s/d.length*4)}let j=0,n=0;for(let i=1;i<M.length;i++){const v=Math.abs(M[i]-M[i-1]);j=Math.max(j,v);if(v>5)n++}return {最大:+j.toFixed(1),大きな跳ね:n}})()`);
  await b.close(); console.log('手本' + pre, JSON.stringify(r), errs.length ? errs.join() : 'エラーなし'); process.exit(r.最大 < 7 && !errs.length ? 0 : 1);
})();
