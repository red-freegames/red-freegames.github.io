// 覚醒魔法（属性3つ・全35種）の演出。どれも専用の動き
import {THREE,R,pick,TAU,lerp,clamp,easeOut,easeIn,easeIO,easeBack,wait,addFx,fxDone,onUpdate,emit,burst,light,flash,shake,punch,aberr,lines,G,fast,glowMat,fresnelMat,toon,outline,TEX,col} from './engine.js';
import {FOE_POS,decal,grassWave,debris,skyPulse,skyFlash,gust,rockGeo} from './world.js';
import {sfx} from './audio.js';
import {ELC,bolt,elDust,FXK} from './spells.js';
const V3=THREE.Vector3;const v=(x,y,z)=>new V3(x,y,z);
const K=()=>FXK;// 部品は spells.js から（循環参照なので実行時に取り出す）

// ---------- 覚醒専用の部品 ----------
// 連続ヒット
async function hitsOver(S,n,ms,pf,p=.5,el){for(let i=0;i<n;i++){S.hit(p,pf?pf(i):S.tgt.clone().add(v(R(-.5,.5),R(-.5,.8),0)));if(el)sfx('hit',el,.6);await wait(ms)}}
// 爆発の球
function nova(p,c1,c2,size=4,ms=900){const {add,rm}=K();const a=add(new THREE.Mesh(new THREE.SphereGeometry(1,32,20),fresnelMat(c1,1.2,3)));const b=add(new THREE.Mesh(new THREE.SphereGeometry(1,24,16),glowMat(col(c2,1.1),{opacity:.45})));a.position.copy(p);b.position.copy(p);
  addFx(ms,k=>{const e=easeOut(k);a.scale.setScalar(.3+e*size);b.scale.setScalar(.2+e*size*.6);a.material.uniforms.a.value=1-k;b.material.opacity=.45*(1-k)},{end:()=>{rm(a);rm(b)}})}
// 竜巻（向きは rot で変えられる）
function twister(p,{r0=1.1,r1=2.4,h=7,cs,ms=1600,sc=1,rot,each,am=.62}={}){const {add,rm,swirlShader}=K();const tw=new THREE.Group();tw.position.copy(p);if(rot)tw.rotation.copy(rot);add(tw);const sh=[];
  [[r0,r1,h,cs[0],cs[1],5],[r0*1.4,r1*1.35,h*1.08,cs[1],cs[2]||cs[0],-3.5],[r0*.6,r1*.65,h*.95,cs[0],cs[1],7]].forEach(([a,b,hh,c1,c2,sp])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(b,a,hh,32,8,true).translate(0,hh/2,0),swirlShader(c1,c2,sp));tw.add(m);sh.push([m,sp])});
  return fxDone(ms,(k,dt)=>{const g=k<.12?k/.12:k>.85?(1-k)/.15:1;tw.scale.set(sc*g,sc*lerp(.3,1,Math.min(1,k*4)),sc*g);sh.forEach(([m,sp])=>{m.material.uniforms.t.value=G.t;m.material.uniforms.a.value=g*am;m.rotation.y+=dt*sp});each&&each(k,dt,tw)},{end:()=>rm(tw)})}
// 光の蛇（竜・海竜）
function serpent(path,{n=24,c1,c2,size=1,ms=1600,each,lag=.013}={}){const {add,rm,spr}=K();const segs=[];
  for(let i=0;i<n;i++){const k=i/(n-1);const g=new THREE.Group();const r=size*lerp(.55,.15,k);g.add(new THREE.Mesh(new THREE.SphereGeometry(r,14,10),fresnelMat(mixC(c1,c2,k),1.3,2.6)));g.add(spr(mixC(c1,c2,k),r*4,1.1));g.visible=false;add(g);segs.push(g)}
  const hd=segs[0];for(const s of[1,-1]){const e=new THREE.Mesh(new THREE.SphereGeometry(size*.09,8,6),glowMat(col('#ffffff',2)));e.position.set(s*size*.25,size*.2,size*.35);hd.add(e)}
  for(const s of[1,-1]){const h=new THREE.Mesh(new THREE.ConeGeometry(size*.1,size*.7,6),glowMat(col(c2,1.6)));h.position.set(s*size*.3,size*.45,-size*.2);h.rotation.x=-.8;hd.add(h)}
  return fxDone(ms,(k,dt)=>{for(let i=0;i<n;i++){const t=k-i*lag;segs[i].visible=t>0;segs[i].position.copy(path(clamp(t,0,1)))}
    const p=segs[0].position;const nx=path(Math.min(1,k+.01));if(nx.distanceToSquared(p)>1e-6)segs[0].lookAt(nx);
    for(let j=0;j<2;j++)emit({p:segs[(Math.random()*n)|0].position.clone(),v:v(R(-1,1),R(-1,1),R(-1,1)),c:pick([c1,c2,'#ffffff']),s:R(.15,.4)*size,s1:0,l:R(.3,.6),i:2,d:1});each&&each(k,p,dt)},{end:()=>segs.forEach(rm)})}
// 地面からトゲ・結晶
function spikes(pts,{color='#6a4a2a',emis=null,h=2.4,crystal=false,ms=220}={}){const {add,rm}=K();const out=[];
  for(const p of pts){const m=new THREE.Mesh(crystal?new THREE.OctahedronGeometry(.5,0):new THREE.ConeGeometry(.5,1,6),emis?new THREE.MeshToonMaterial({color,emissive:emis,emissiveIntensity:.55}):toon(color));outline(m,.03);
    const hh=h*R(.75,1.2),w=R(.7,1.15);m.position.copy(p);m.rotation.set(R(-.25,.25),R(0,TAU),R(-.25,.25));add(m);m.scale.set(w,.01,w);
    addFx(ms,k=>{m.scale.y=hh*easeBack(k)*(crystal?.9:1);m.position.y=p.y+m.scale.y*(crystal?.25:.35)});out.push(m)}
  out.kill=(ms=400)=>out.forEach(m=>{const y0=m.position.y;addFx(ms,k=>{m.position.y=y0-k*2},{end:()=>rm(m)})});return out}
const ring=(c,n,r,y=0,a0=0)=>Array.from({length:n},(_,i)=>{const a=a0+i/n*TAU;return c.clone().add(v(Math.cos(a)*r,y,Math.sin(a)*r))});
// 空の魔法陣
function skyCircle(p,c1,c2,r,o={}){return K().mcircle(p,c1,c2,r,{normal:v(0,-1,0),spin:.6,i:1.3,...o})}
// 光の柱（下から上）
function pillar(p,r,h,c1,c2,ms){const {beam,killBeam}=K();const b=beam(p.clone().setY(p.y),p.clone().setY(p.y+h),r,c1,c2,{taper:.9});b.material.uniforms.sp.value=-8;addFx(ms,k=>{const s=k<.15?easeOut(k/.15):1;b.scale.x=b.scale.y=s},{end:()=>killBeam(b,300)});return b}
// 敵を持ち上げる
function liftFoe(F,h,ms,ease=easeOut){const y0=F.inner.position.y;return fxDone(ms,k=>{F.inner.position.y=lerp(y0,h,ease(k))})}
function dropFoe(F,ms=260){const y0=F.inner.position.y;return fxDone(ms,k=>{F.inner.position.y=lerp(y0,0,easeIn(k))},{end:()=>{F.inner.position.y=0}})}
const mixC=(a,b,k=.5)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),k).getHexString();
function smoke(p,n,c='#2a2020',sz=1.2,sp=4,a=.55){for(let i=0;i<n;i++)emit({p:p.clone().add(v(R(-1,1),R(0,.6),R(-1,1))),v:v(R(-sp,sp),R(.5,sp*.8),R(-sp,sp)),c,s:R(.8,1.4)*sz,s1:R(2.5,4)*sz,l:R(1.4,2.6),t:'smoke',a,d:1.3})}
function sparks(p,cs,n=40,sp=7,s=.3){for(let i=0;i<n;i++)emit({p:p.clone(),v:v(R(-1,1),R(-.2,1),R(-1,1)).normalize().multiplyScalar(R(sp*.4,sp)),c:pick(cs),s:R(s*.5,s),s1:0,l:R(.5,1),i:2.3,d:2,g:3})}
function quake(S,a=1){grassWave(S.gnd,a);shake(10*a)}

// ---------- 35種 ----------
export const SP3_FX={
// ===== 同じ属性×3 =====
// 土×3：ガイアクラッシュ ― 岩のトゲの輪→地面から巨大な両手が敵を挟み潰す
'earth+earth+earth':{pose:'slam',run:async(S,H,F)=>{const {rm,fistMesh,impact}=K();rm(S.fused);S.fused=null;sfx('rumble','earth',1.5);quake(S,1);
  const sp=spikes(ring(S.gnd,12,3.4),{color:'#5a3a22',h:3});debris(S.gnd,14,'#4a3018',8);await hitsOver(S,1,0,null,.8,'earth');await wait(300);
  const hs=[];for(const s of[1,-1]){const f=fistMesh('#6a4a2a',3.2);f.position.copy(S.gnd).add(v(s*5,-4,0));f.rotation.z=s*Math.PI/2;f.rotation.y=-s*Math.PI/2;K().add(f);hs.push([f,s])}
  sfx('rumble','earth',2);await fxDone(600,k=>{for(const[f,s]of hs){f.position.y=lerp(-4,S.tgt.y,easeOut(k))}smoke(S.gnd.clone().add(v(R(-5,5),0,0)),1,'#6a5040',1)});
  await wait(200);sfx('whoosh','earth',2);
  await fxDone(260,k=>{for(const[f,s]of hs)f.position.x=S.gnd.x+s*lerp(5,1.6,easeIn(k))});
  sfx('boom','earth',1.8);S.hit(2,S.tgt);impact(S.tgt,ELC.earth,3);punch(.5);flash('#fff0d2',.4);debris(S.tgt,24,'#5a3a22',12);smoke(S.tgt,16,'#7a6048',1.3);
  await wait(450);await hitsOver(S,1,0,null,1.2,'earth');
  await fxDone(500,k=>{for(const[f,s]of hs){f.position.y=lerp(S.tgt.y,-5,easeIn(k))}},{end:()=>hs.forEach(([f])=>rm(f))});sp.kill();decal(S.gnd,'crack','#140a06',9,9);await wait(200)}},
// 火×3：サンフォール ― 頭上に太陽を作り、敵へ落とす
'fire+fire+fire':{pose:'sky',run:async(S,H,F)=>{const {rm,add,spr,mkOrb,setOrbR,impact}=K();const f=S.fused;sfx('charge','fire');skyPulse(.8,3600);
  const sun=mkOrb('#ff8a2a',1,'#fff4c2');sun.position.copy(f.position);rm(f);S.fused=null;const corona=add(spr('#ff6a1a',1,1.2));
  await fxDone(1000,k=>{const p=v(0,lerp(1.8,5.6,easeOut(k)),lerp(.4,5,k));sun.position.copy(p);setOrbR(sun,lerp(.2,1.9,easeOut(k)));corona.position.copy(p);corona.scale.setScalar(lerp(1,9,easeOut(k)));
    for(let i=0;i<4;i++){const a=R(0,TAU);emit({p:p.clone().add(v(Math.cos(a)*2.4,Math.sin(a)*2.4,0)),v:v(Math.cos(a)*-2,Math.sin(a)*-2,0),c:pick(ELC.fire.slice(0,3)),s:R(.3,.6),s1:0,l:.6,i:2.4,d:1})}grassWave(v(0,0,2),.3)});
  light(sun.position,'#ff8a2a',40,30,1500);sfx('whoosh','fire',2.2);
  const st=sun.position.clone();
  await fxDone(900,k=>{const e=easeIn(k);const p=st.clone().lerp(S.tgt,e);p.y+=Math.sin(e*Math.PI)*2.5;sun.position.copy(p);corona.position.copy(p);smoke(p,1,'#3a2018',1.4,1,.5);if(k>.5)quake(S,.4)});
  rm(sun);rm(corona);sfx('boom','fire',2);S.hit(3,S.tgt);flash('#ffd0a0',.6);impact(S.tgt,ELC.fire,3.2);punch(.6);skyFlash(.6);
  nova(S.tgt,'#ff7a2a','#ffd27a',8,1300);K().ringAt(S.gnd.clone().setY(.15),'#ffb02e',.5,16,1000,'up',.07);
  for(let i=0;i<30;i++)emit({p:S.gnd.clone().add(v(R(-1,1),R(0,1),R(-1,1))),v:v(R(-1,1),R(6,12),R(-1,1)),c:pick(['#2a1a14','#3a2418']),s:R(1.5,2.4),s1:R(4,6),l:R(2,3),t:'smoke',a:.6,d:1.5});
  sparks(S.tgt,ELC.fire.slice(0,3),90,12,.5);decal(S.gnd,'blot','#120604',12,10,'#ff5a10');decal(S.gnd,'crack','#0a0404',11,10,'#ff7a20');await wait(800)}},
// 雷×3：ラグナロク ― 空の魔法陣から雷の雨、最後に天を貫く大雷柱
'thunder+thunder+thunder':{pose:'sky',run:async(S,H,F)=>{const {rm,beam,killBeam,impact}=K();rm(S.fused);S.fused=null;skyPulse(1,4200);sfx('charge','thunder');
  const sc=skyCircle(S.gnd.clone().setY(9.5),'#fff27a','#ffffff',6,{seed:11});await wait(500);
  for(let i=0;i<7;i++){const p=S.gnd.clone().add(v(R(-4,4),0,R(-3,3)));bolt(p.clone().setY(9.5),p,pick(['#fff27a','#ffffff']),220,.09,.6);skyFlash(.6);sfx('crack','thunder');
    light(p.clone().setY(1),'#fff27a',30,10,150);sparks(p.clone().setY(.2),ELC.thunder.slice(0,3),14,5,.2);decal(p,'crack','#1a1408',2.5,6,'#ffd000');if(i%1===0)S.hit(.5,S.tgt.clone().add(v(R(-.4,.4),R(-.4,.4),0)));await wait(150)}
  await wait(250);sfx('beam','thunder');sfx('crack','thunder');
  const b=beam(S.gnd.clone().setY(30),S.gnd.clone(),.9,'#fff8c0','#ffd000',{taper:1});const b2=beam(S.gnd.clone().setY(30),S.gnd.clone(),1.7,'#ffd000','#604800',{taper:1});b2.material.uniforms.a.value=.6;
  let acc=0;await fxDone(900,(k,dt)=>{const w=1+Math.sin(G.t*50)*.1;b.scale.set(w,w,1);b2.scale.set(w,w,1);shake(8);skyFlash(.5);acc+=dt;if(acc>.12){acc=0;bolt(S.gnd.clone().setY(R(0,6)),S.gnd.clone().add(v(R(-5,5),0,R(-4,4))),'#fff27a',140,.05,1.2)}});
  killBeam(b);killBeam(b2);sc.userData.kill(500);sfx('boom','thunder',2);S.hit(2.5,S.tgt);impact(S.tgt,ELC.thunder,3.2);nova(S.gnd.clone().setY(1),'#fff27a','#ffffff',7,900);punch(.5);
  decal(S.gnd,'crack','#1a1408',10,10,'#ffd000');await wait(600)}},
// 水×3：リヴァイアサン ― 地面から海竜が現れ、敵を飲み込む
'water+water+water':{pose:'slam',run:async(S,H,F)=>{const {rm,impact,ringAt}=K();rm(S.fused);S.fused=null;sfx('rumble','water',1.4);
  const src=S.gnd.clone().add(v(4,0,5));ringAt(src.clone().setY(.1),'#7fdcff',.5,5,700,'up',.1);for(let i=0;i<40;i++)emit({p:src.clone(),v:v(R(-3,3),R(4,10),R(-3,3)),c:pick(ELC.water.slice(0,3)),s:R(.15,.35),s1:.05,l:R(.6,1.2),g:10,i:2,d:.3});
  await wait(200);sfx('whoosh','water',2);
  const C=S.tgt.clone();
  const path=t=>{if(t<.55){const k=t/.55;const a=lerp(-.3,TAU*1.1,k);const r=lerp(4,3.5,k);return v(C.x+Math.cos(a)*r,lerp(0,8,Math.sin(k*Math.PI*.6))+k*1.5,C.z+Math.sin(a)*r*.8+2)}const k=(t-.55)/.45;const st=v(C.x+Math.cos(TAU*1.1)*3.5,9.5,C.z+Math.sin(TAU*1.1)*2.8+2);return st.lerp(C,easeIn(k))};
  let hit=false;await serpent(path,{c1:'#7fdcff',c2:'#1f8fff',size:1.6,ms:2000,n:26,each:(k,p)=>{emit({p:p.clone(),v:v(R(-2,2),R(-1,2),R(-2,2)),c:'#dff4ff',s:R(.06,.14),s1:0,l:.6,g:8,i:2});if(k>.95&&!hit){hit=true}}});
  sfx('boom','water',1.8);S.hit(2.4,S.tgt);impact(S.tgt,ELC.water,3);flash('#c8f0ff',.4);punch(.5);
  for(let i=0;i<120;i++)emit({p:S.tgt.clone(),v:v(R(-1,1),R(0,1.4),R(-1,1)).normalize().multiplyScalar(R(4,12)),c:pick(['#ffffff','#7fdcff','#1f8fff']),s:R(.1,.3),s1:.05,l:R(.6,1.2),g:12,i:2,d:.2});
  smoke(S.tgt,14,'#dff4ff',1.2,4,.4);ringAt(S.gnd.clone().setY(.1),'#ffffff',.5,10,800,'up',.05);await hitsOver(S,3,180,null,.6,'water');decal(S.gnd,'blot','#0a2a4a',8,8,'#3fa8ff');await wait(400)}},
// 風×3：テンペスト ― 3本の竜巻が合体し、敵を巻き上げる
'wind+wind+wind':{run:async(S,H,F)=>{const {rm,crescent,add}=K();rm(S.fused);S.fused=null;sfx('whoosh','wind',2);gust(1.6,3500);
  const cs=['#f4fff8','#b8ffd8','#3fe39a'];const tws=[0,1,2].map(i=>{const a=i/3*TAU+.5;return v(Math.cos(a)*5,0,Math.sin(a)*4)});
  tws.forEach((o,i)=>twister(S.gnd.clone().add(o),{r0:.4,r1:1.2,h:6,cs,ms:1200,sc:1,each:(k,dt,tw)=>{const e=easeIn(k);tw.position.copy(S.gnd).add(o.clone().multiplyScalar(1-e))}}));
  await wait(1000);sfx('whoosh','wind',2.4);sfx('rumble','wind');
  let hits=0,acc=0;
  await Promise.all([twister(S.gnd,{r0:1.4,r1:4,h:11,cs:['#b8ffd8','#3fe39a','#14704a'],am:.4,ms:2000,each:(k,dt)=>{acc+=dt;F.inner.rotation.y+=dt*12*Math.sin(k*Math.PI);if(acc>.2&&hits<7){acc=0;hits++;S.hit(.5,S.tgt.clone().add(v(0,F.inner.position.y,0)));sfx('hit','wind',.5)}
    for(let i=0;i<4;i++){const y=R(0,11),r=lerp(1.2,4,y/11),a=R(0,TAU);emit({p:v(S.gnd.x+Math.cos(a)*r,y,S.gnd.z+Math.sin(a)*r),v:v(0,R(1,3),0),c:pick(cs),s:R(.05,.14),s1:0,l:R(.4,.8),i:2,d:.5,t:'star',orb:{x:S.gnd.x,z:S.gnd.z,w:7}})}grassWave(S.gnd,.7)}}),
    liftFoe(F,4,900,easeIO)]);
  F.inner.rotation.y=0;
  for(let i=0;i<3;i++){const b=add(crescent(3,'#ffffff','#3fe39a',.15));b.position.copy(S.tgt).add(v(0,4,-1));b.lookAt(b.position.clone().add(v(0,0,1)));b.rotateZ(i*1.05);addFx(300,k=>{b.scale.setScalar(.3+k*1.2);b.material.uniforms.a.value=1-k},{end:()=>rm(b)})}
  sfx('boom','wind',1.4);await dropFoe(F,300);S.hit(2,S.tgt);K().impact(S.tgt,ELC.wind,2.6);debris(S.gnd,10,'#3a5a3a',8);await wait(400)}},

// ===== 2つ＋1 =====
// 土土火：マグマタイタン ― 溶岩の巨大な拳が地面から突き上げ、振り下ろされる
'earth+earth+fire':{pose:'slam',run:async(S,H,F)=>{const {rm,add,fistMesh,impact}=K();rm(S.fused);S.fused=null;sfx('rumble','earth',1.8);quake(S,1);
  const src=S.gnd.clone().add(v(0,0,4));decal(src,'crack','#0a0404',7,10,'#ff5a10');for(let i=0;i<6;i++)pillar(src.clone().add(v(R(-2,2),0,R(-1.5,1.5))),.18,R(3,6),'#fff4c2','#ff4b1f',900);
  const fm=fistMesh('#2a120a',4.2);fm.traverse(o=>{if(o.isMesh&&o.name!=='outline'){o.material=new THREE.MeshToonMaterial({color:'#3a1a0a',emissive:'#ff4a10',emissiveIntensity:.2})}});fm.position.copy(src).setY(-7);fm.rotation.x=-Math.PI/2;add(fm);
  await fxDone(800,k=>{fm.position.y=lerp(-7,7.5,easeOut(k));for(let i=0;i<3;i++)emit({p:fm.position.clone().add(v(R(-1.5,1.5),R(-2,1),R(-1.5,1.5))),v:v(R(-1,1),R(-3,-1),R(-1,1)),c:pick(ELC.fire.slice(0,3)),s:R(.2,.4),s1:0,l:.7,g:6,i:2.4})});
  sfx('charge','fire');await wait(300);sfx('whoosh','earth',2.2);
  await fxDone(320,k=>{const e=easeIn(k);fm.position.y=lerp(7.5,S.tgt.y+1.2,e);fm.position.z=lerp(src.z,S.gnd.z,e);fm.rotation.x=lerp(-Math.PI/2,Math.PI*.9,e)});
  sfx('boom','earth',2);sfx('boom','fire',1.2);S.hit(2.5,S.tgt);impact(S.tgt,ELC.fire,3);punch(.6);flash('#ffb070',.4);debris(S.gnd,26,'#2a120a',13);
  for(let i=0;i<70;i++)emit({p:S.gnd.clone().setY(.5),v:v(R(-8,8),R(3,10),R(-8,8)),c:pick(ELC.fire.slice(0,3)),s:R(.2,.45),s1:.1,l:R(.8,1.4),g:14,i:2.3,d:.2});
  smoke(S.gnd,18,'#2a1a14',1.4);decal(S.gnd,'blot','#120604',9,10,'#ff5a10');await wait(500);
  await fxDone(500,k=>{fm.position.y=lerp(S.tgt.y+1.2,-6,easeIn(k))},{end:()=>rm(fm)});await hitsOver(S,1,0,null,1,'fire')}},
// 土土雷：マグネゲート ― 敵の両脇に岩柱がそびえ、間を雷が走り、柱が倒れ込む
'earth+earth+thunder':{run:async(S,H,F)=>{const {rm,add,impact}=K();rm(S.fused);S.fused=null;sfx('rumble','earth',1.6);quake(S,.8);
  const ps=[];for(const s of[1,-1]){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.BoxGeometry(1.4,7,1.4),new THREE.MeshToonMaterial({color:'#5a4a3a',emissive:'#806000',emissiveIntensity:.05}));m.position.y=3.5;outline(m,.04);g.add(m);
    for(let i=0;i<4;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(.95,.07,6,20),glowMat(col('#fff27a',1.6)));r.rotation.x=Math.PI/2;r.position.y=1.2+i*1.6;g.add(r)}g.position.copy(S.gnd).add(v(s*3.2,-7.5,0));add(g);ps.push([g,s,m])}
  await fxDone(700,k=>{for(const[g]of ps)g.position.y=lerp(-7.5,0,easeOut(k));debris(S.gnd.clone().add(v(R(-3.5,3.5),0,0)),1,'#5a4a3a',5)});
  sfx('charge','thunder');let acc=0;
  await fxDone(1300,(k,dt)=>{acc+=dt;for(const[,,m]of ps)m.material.emissiveIntensity=.05+k*.25;if(acc>.07){acc=0;const y=R(1,6.5);bolt(S.gnd.clone().add(v(3.2,y,0)),S.gnd.clone().add(v(-3.2,R(1,6.5),0)),pick(['#fff27a','#ffffff']),110,.05,1.1);light(S.tgt,'#fff27a',20,8,80)}
    if(k>.2&&Math.random()<dt*3.2)S.hit(.5,S.tgt.clone().add(v(R(-.5,.5),R(-.5,.5),0)));shake(3)});
  sfx('whoosh','earth',2);
  await fxDone(380,k=>{for(const[g,s]of ps){g.rotation.z=s*lerp(0,1.3,easeIn(k))}});
  sfx('boom','earth',2);sfx('crack','thunder');S.hit(2.2,S.tgt);impact(S.tgt,ELC.thunder,3);punch(.5);debris(S.gnd,24,'#5a4a3a',12);smoke(S.gnd,14,'#6a5a4a',1.2);skyFlash(.6);
  await wait(400);await fxDone(400,k=>{for(const[g]of ps)g.position.y=-k*8},{end:()=>ps.forEach(([g])=>rm(g))});decal(S.gnd,'crack','#1a1408',8,9,'#ffd000')}},
// 土土水：グランドフィッシャー ― 足元から敵まで大地が裂け、割れ目から水柱が順に噴き上がる
'earth+earth+water':{pose:'slam',run:async(S,H,F)=>{const {rm}=K();rm(S.fused);S.fused=null;sfx('rumble','earth',1.8);
  const n=7;for(let i=0;i<n;i++){const z=lerp(2,S.gnd.z,i/(n-1));const p=v(R(-.3,.3),0,z);decal(p,'crack','#0a1420',3.2,9,'#3fa8ff');debris(p,4,'#4a3a2a',6);grassWave(p,.6);shake(6);
    if(i>=2){const pw=i===n-1;pillar(p,pw?1.2:.45,pw?9:4.5,'#ffffff','#1f8fff',pw?900:420);for(let j=0;j<20;j++)emit({p:p.clone(),v:v(R(-2,2),R(5,11),R(-2,2)),c:pick(ELC.water.slice(0,3)),s:R(.1,.25),s1:.05,l:R(.6,1.1),g:12,i:2});sfx('whoosh','water',1)}
    if(i>=n-4)S.hit(.6,S.tgt.clone().add(v(0,R(-.4,.6),0)));await wait(130)}
  sfx('boom','water',1.6);await liftFoe(F,2.5,300);S.hit(2,S.tgt.clone().add(v(0,2.5,0)));K().impact(S.tgt.clone().add(v(0,2.5,0)),ELC.water,2.6);
  smoke(S.gnd,10,'#dff4ff',1.2,3,.4);await wait(500);await dropFoe(F);quake(S,.6);debris(S.gnd,10,'#4a3a2a',8);await wait(300)}},
// 土土風：グラビティストーム ― 周りの岩が浮かび上がって渦を巻き、次々と敵へ
'earth+earth+wind':{pose:'sky',run:async(S,H,F)=>{const {rm,add,ringAt}=K();rm(S.fused);S.fused=null;sfx('rumble','earth',1.4);sfx('whoosh','wind',1.6);gust(1,3200);
  const C=S.gnd.clone().add(v(0,0,0));const rocks=[];for(let i=0;i<14;i++){const r=new THREE.Mesh(rockGeo(R(.4,.85),0),toon(pick(['#6a5040','#5a4434','#7a5e48'])));outline(r,.03);const a=i/14*TAU,rr=R(4,6.5);r.userData={a,rr,y:R(3,7),sp:R(.8,1.4)};r.position.set(C.x+Math.cos(a)*rr,-.5,C.z+Math.sin(a)*rr);add(r);rocks.push(r);decal(r.position.clone().setY(0),'crack','#140a06',1.6,7)}
  ringAt(C.clone().setY(.1),'#3fe39a',.5,7,900,'up',.05);
  await fxDone(1100,(k,dt)=>{for(const r of rocks){const u=r.userData;u.a+=dt*u.sp*k*1.5;r.position.set(C.x+Math.cos(u.a)*u.rr,lerp(-.5,u.y,easeOut(Math.min(1,k*1.5))),C.z+Math.sin(u.a)*u.rr);r.rotation.x+=dt*2;r.rotation.y+=dt*1.5;
    if(Math.random()<.2)emit({p:r.position.clone(),v:v(0,-1,0),c:'#8a6a4a',s:.3,s1:.8,l:.8,t:'smoke',a:.35})}});
  let i=0;for(const r of rocks){const u=r.userData;let alive=true;const off=onUpdate(dt=>{if(!alive)return;u.a+=dt*u.sp*1.5;r.position.set(C.x+Math.cos(u.a)*u.rr,u.y,C.z+Math.sin(u.a)*u.rr)});
    const go=async(r,j)=>{await wait(j*95);alive=false;off();sfx('whoosh','earth',.8);await K().fly(r,r.position.clone(),S.tgt.clone().add(v(R(-.5,.5),R(-.5,.5),0)),220,{ease:easeIn,each:p=>emit({p:p.clone(),v:v(0,0,0),c:'#3fe39a',s:.2,s1:0,l:.3,i:2})});
      rm(r);if(j<7)S.hit(.5,S.tgt);debris(S.tgt,3,'#6a5040',6);shake(6);smoke(S.tgt,1,'#7a6048',.8)};go(r,i++)}
  await wait(14*95+300);S.hit(1.6,S.tgt);K().impact(S.tgt,ELC.earth,2.4);await wait(300)}},
// 土火火：ボルケーノ ― 敵の足元に火山がせり上がり噴火する
'earth+fire+fire':{pose:'slam',run:async(S,H,F)=>{const {rm,add,impact}=K();rm(S.fused);S.fused=null;sfx('rumble','earth',2);quake(S,1);
  const vol=new THREE.Group();const cone=new THREE.Mesh(new THREE.CylinderGeometry(1.4,5.5,4,10,1,true),new THREE.MeshToonMaterial({color:'#3a2418',side:THREE.DoubleSide}));cone.position.y=2;outline(cone,.05);vol.add(cone);
  const lava=new THREE.Mesh(new THREE.CircleGeometry(1.4,16).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:col('#ff6a10',1.6)}));lava.position.y=3.9;vol.add(lava);vol.position.copy(S.gnd).setY(-4.2);add(vol);
  await fxDone(900,k=>{vol.position.y=lerp(-4.2,-1.6,easeOut(k));F.inner.position.y=lerp(0,2.6,easeOut(k));smoke(S.gnd.clone().add(v(R(-4,4),0,R(-3,3))),1,'#4a3020',1);shake(4)});
  sfx('boom','fire',2);flash('#ffb070',.4);punch(.4);let acc=0,hits=0;const top=S.gnd.clone().setY(2.4);
  const pl=pillar(S.gnd.clone().setY(2.2),1.3,10,'#fff4c2','#ff4b1f',1400);
  await fxDone(1500,(k,dt)=>{acc+=dt;for(let i=0;i<5;i++)emit({p:top.clone(),v:v(R(-4,4),R(8,15),R(-4,4)),c:pick(ELC.fire.slice(0,3)),s:R(.25,.5),s1:.1,l:R(1,1.6),g:12,i:2.4,d:.1});
    if(Math.random()<.4)emit({p:top.clone(),v:v(R(-1,1),R(4,8),R(-1,1)),c:'#2a1a14',s:1.5,s1:4,l:2.5,t:'smoke',a:.6,d:.6});
    if(acc>.3&&hits<4){acc=0;hits++;S.hit(.6,S.tgt.clone().add(v(0,2.6,0)));sfx('hit','fire',.7);const q=S.gnd.clone().add(v(R(-5,5),0,R(-4,4)));debris(q,3,'#2a120a',7);decal(q,'blot','#120604',2,8,'#ff5a10')}shake(5);skyFlash(.15)});
  sfx('boom','earth',1.6);await fxDone(600,k=>{vol.position.y=lerp(-1.6,-4.5,easeIn(k));F.inner.position.y=lerp(2.6,0,easeIn(k))},{end:()=>{rm(vol);F.inner.position.y=0}});
  S.hit(1.6,S.tgt);impact(S.tgt,ELC.fire,2.4);decal(S.gnd,'crack','#0a0404',10,10,'#ff5a10');await wait(300)}},
// 火火雷：プラズマブレード ― 両手から伸びる超巨大な光の剣で横一閃
'fire+fire+thunder':{run:async(S,H,F)=>{const {rm,add,impact}=K();const f=S.fused;sfx('charge','thunder');
  const pv=new THREE.Group();pv.position.copy(f.position);add(pv);const L=16;
  const core=new THREE.Mesh(new THREE.BoxGeometry(.16,.5,L).translate(0,0,L/2),glowMat(col('#ffffff',2)));const glow=new THREE.Mesh(new THREE.BoxGeometry(.5,1.2,L*1.02).translate(0,0,L/2),glowMat(col('#ff6a1a',1.3),{opacity:.55}));pv.add(core,glow);
  pv.rotation.y=Math.PI*.6;pv.scale.z=.01;
  await fxDone(500,k=>{pv.scale.z=easeOut(k);if(Math.random()<.6)bolt(pv.position.clone(),pv.position.clone().add(v(Math.sin(pv.rotation.y)*L*k,R(-1,1),Math.cos(pv.rotation.y)*L*k)),pick(['#fff27a','#ff8a3a']),100,.03,1.3)});
  rm(f);S.fused=null;await wait(200);sfx('whoosh','fire',2.4);H.pose('thrust',120);lines(1);
  let done=false;await fxDone(380,k=>{pv.rotation.y=lerp(Math.PI*.6,-Math.PI*.55,easeIO(k));const tip=pv.position.clone().add(v(Math.sin(pv.rotation.y)*L,0,Math.cos(pv.rotation.y)*L));
    for(let i=0;i<4;i++)emit({p:tip.clone().lerp(pv.position,R(0,.6)),v:v(R(-1,1),R(0,2),R(-1,1)),c:pick(ELC.fire.slice(0,3)),s:R(.2,.4),s1:0,l:.6,i:2.4,d:1});
    if(!done&&Math.abs(pv.rotation.y)<.12){done=true;S.hit(1.2,S.tgt);sfx('hit','fire',1)}grassWave(tip.setY(0),.5)});
  lines(0);addFx(300,k=>{core.material.opacity=glow.material.opacity=1-k},{end:()=>rm(pv)});
  const sl=add(new THREE.Mesh(new THREE.PlaneGeometry(12,.25),glowMat(col('#fff4c2',2))));sl.position.copy(S.tgt).add(v(0,0,-1.2));
  await fxDone(260,k=>{sl.scale.set(1+k*.3,1-k*.6,1)});sfx('boom','fire',1.8);sfx('crack','thunder');rm(sl);S.hit(2.2,S.tgt);impact(S.tgt,ELC.fire,2.8);punch(.5);
  for(let i=-3;i<=3;i++){const p=S.gnd.clone().add(v(i*1.8,0,R(-.5,.5)));nova(p.setY(1),'#ff8a3a','#fff27a',1.8,500);decal(p,'blot','#120604',2.5,8,'#ff5a10')}await wait(500)}},
// 火火水：ブレイズガイザー ― 敵の周りで熱水の間欠泉が次々と噴き出し、最後に真下から
'fire+fire+water':{pose:'slam',run:async(S,H,F)=>{const {rm,impact}=K();rm(S.fused);S.fused=null;sfx('rumble','water',1.2);
  const pts=ring(S.gnd,6,3.2,0,.3);for(let i=0;i<6;i++){const p=pts[i];decal(p,'blot','#2a0a04',2,7,'#ff7a2a');pillar(p,.5,6,'#fff4c2',i%2?'#ff4b1f':'#7fdcff',500);sfx('whoosh','water',1.1);
    for(let j=0;j<25;j++)emit({p:p.clone(),v:v(R(-1.5,1.5),R(6,12),R(-1.5,1.5)),c:pick(['#ffffff','#ffb02e','#7fdcff']),s:R(.15,.3),s1:.05,l:R(.7,1.2),g:12,i:2.2});smoke(p,3,'#f0f0f0',1,3,.35);S.hit(.5,S.tgt);shake(5);await wait(170)}
  await wait(200);sfx('boom','water',2);flash('#fff0e0',.4);
  await Promise.all([liftFoe(F,3,300),(async()=>{pillar(S.gnd,1.6,12,'#ffffff','#ff6a1a',1000);for(let k=0;k<12;k++){for(let j=0;j<10;j++)emit({p:S.gnd.clone(),v:v(R(-2,2),R(10,16),R(-2,2)),c:pick(['#ffffff','#ffd27a','#bfefff']),s:R(.2,.4),s1:.05,l:R(.8,1.3),g:12,i:2.3});smoke(S.gnd,2,'#ffffff',1.3,3,.4);await wait(60)}})()]);
  S.hit(1.8,S.tgt.clone().add(v(0,3,0)));impact(S.tgt.clone().add(v(0,3,0)),ELC.fire,2.4);await wait(250);await dropFoe(F);await wait(300)}},
// 火火風：フェニックス ― 炎の不死鳥が舞い上がり、空から急降下する
'fire+fire+wind':{pose:'sky',run:async(S,H,F)=>{const {rm,add,spr,impact}=K();const f=S.fused;rm(f);S.fused=null;sfx('whoosh','fire',2);
  const bird=new THREE.Group();add(bird);bird.add(spr('#ffb02e',3,1.4));const body=new THREE.Mesh(new THREE.SphereGeometry(.45,16,12),fresnelMat('#ff8a2a',1.2,3));body.scale.set(1,1,1.8);bird.add(body);
  const wings=[];for(const s of[1,-1]){const w=new THREE.Group();w.position.x=s*.3;bird.add(w);for(let i=0;i<6;i++){const fe=new THREE.Mesh(new THREE.PlaneGeometry(.5,2.6-i*.25),glowMat(col(pick(['#ffd27a','#ff8a2a','#ff4b1f']),1.5),{side:THREE.DoubleSide,opacity:.8}));fe.position.set(s*(.5+i*.45),0,-i*.25);fe.rotation.x=Math.PI/2;fe.rotation.z=s*(-.3+i*.12);w.add(fe)}wings.push([w,s])}
  const tail=[];for(let i=0;i<5;i++){const t=new THREE.Mesh(new THREE.PlaneGeometry(.35,3),glowMat(col('#ff6a1a',1.4),{side:THREE.DoubleSide,opacity:.7}));t.position.set((i-2)*.18,0,-1.8);t.rotation.x=Math.PI/2;t.rotation.z=(i-2)*.15;bird.add(t);tail.push(t)}
  const C=S.tgt.clone();const p0=H.handsMid();
  const path=k=>{if(k<.45){const e=easeOut(k/.45);return v(lerp(p0.x,-4,e),lerp(p0.y,6,e),lerp(p0.z,6,e))}if(k<.75){const e=(k-.45)/.3;const a=lerp(Math.PI,TAU*1.15,e);return v(C.x+Math.cos(a)*4,6+Math.sin(e*Math.PI)*1,C.z+Math.sin(a)*3)}const e=easeIn((k-.75)/.25);const st=v(C.x+Math.cos(TAU*1.15)*4,6,C.z+Math.sin(TAU*1.15)*3);return st.lerp(C,e)};
  await fxDone(2100,(k,dt)=>{const p=path(k);const nx=path(Math.min(1,k+.01));bird.position.copy(p);if(nx.distanceToSquared(p)>1e-6)bird.lookAt(nx);const fl=Math.sin(G.t*14)*.7;for(const[w,s]of wings)w.rotation.z=s*fl;
    for(let i=0;i<5;i++)emit({p:p.clone().add(v(R(-.6,.6),R(-.3,.3),R(-.6,.6))),v:v(R(-1,1),R(-.5,1),R(-1,1)),c:pick(ELC.fire.slice(0,3)),s:R(.2,.45),s1:0,l:R(.4,.9),i:2.4,d:1});light(p,'#ff8a2a',14,8,60);if(k>.8)grassWave(S.gnd,.4)});
  rm(bird);sfx('boom','fire',2);S.hit(2.4,S.tgt);impact(S.tgt,ELC.fire,3);punch(.5);flash('#ffd0a0',.4);
  for(let i=0;i<14;i++){const a=i/14*TAU;const fe=add(new THREE.Mesh(new THREE.PlaneGeometry(.4,2.2),glowMat(col('#ffb02e',1.5),{side:THREE.DoubleSide})));fe.position.copy(S.tgt);fe.rotation.z=a;const d=v(Math.cos(a),Math.sin(a),0);addFx(700,k=>{fe.position.copy(S.tgt).addScaledVector(d,easeOut(k)*5);fe.material.opacity=1-k},{end:()=>rm(fe)})}
  nova(S.tgt,'#ff7a2a','#ffd27a',5,800);await hitsOver(S,2,200,null,.6,'fire');decal(S.gnd,'blot','#140804',7,9,'#ff5a10');await wait(400)}},
// 土水水：クリスタルプリズン ― 氷の結晶が敵を閉じ込め、砕け散る
'earth+water+water':{run:async(S,H,F)=>{const {rm,impact,ringAt}=K();rm(S.fused);S.fused=null;sfx('ice','water');
  const cr=spikes(ring(S.gnd,9,1.9,0,.2),{color:'#bfefff',emis:'#3fa8ff',h:4,crystal:true,ms:260});await wait(250);
  const cr2=spikes(ring(S.gnd,6,1.1,0,.6),{color:'#e8fbff',emis:'#7fdcff',h:5,crystal:true,ms:300});F.setTint('#7fdcff',1);sfx('ice','water');S.hit(.6,S.tgt);
  ringAt(S.gnd.clone().setY(.1),'#bfefff',.5,6,700,'up',.06);decal(S.gnd,'blot','#d8f4ff',7,9,'#7fdcff');
  await fxDone(900,k=>{F.setTint('#7fdcff',1);if(Math.random()<.5)emit({p:S.gnd.clone().add(v(R(-2,2),R(0,5),R(-2,2))),v:v(0,.3,0),c:'#ffffff',s:R(.08,.16),s1:0,l:.6,i:2,t:'star'});F.inner.rotation.z=Math.sin(G.t*60)*.02});
  sfx('crack','water');sfx('ice','water');S.hit(2,S.tgt);flash('#e0f8ff',.35);impact(S.tgt,ELC.water,2.6);punch(.4);
  for(const m of[...cr,...cr2]){const p=m.position.clone();rm(m);for(let j=0;j<10;j++)emit({p:p.clone().add(v(0,R(0,2),0)),v:v(R(-6,6),R(1,7),R(-6,6)),c:pick(['#ffffff','#bfefff','#7fdcff']),s:R(.1,.25),s1:0,l:R(.6,1.1),g:12,i:2.4,t:'star'})}
  nova(S.tgt,'#7fdcff','#ffffff',5,700);await hitsOver(S,1,0,null,.8,'water');await wait(500)}},
// 火水水：ボイリングタイド ― 背後から煮えたぎる大波が押し寄せる
'fire+water+water':{run:async(S,H,F)=>{const {rm,add,impact}=K();rm(S.fused);S.fused=null;sfx('rumble','water',1.6);
  const g=new THREE.PlaneGeometry(16,5,24,10);const pa=g.attributes.position;for(let i=0;i<pa.count;i++){const y=pa.getY(i)+2.5;pa.setZ(i,-Math.pow(y/5,2.2)*2.2);pa.setY(i,y)}g.computeVertexNormals();
  const wave=new THREE.Mesh(g,new THREE.MeshToonMaterial({color:'#1f8fff',emissive:'#ff6a1a',emissiveIntensity:.25,transparent:true,opacity:.88,side:THREE.DoubleSide}));const crest=new THREE.Mesh(new THREE.BoxGeometry(16,.4,.6),glowMat(col('#fff4c2',1.4),{opacity:.7}));crest.position.set(0,5,-2.2);wave.add(crest);
  wave.position.set(0,0,-2.5);wave.rotation.y=Math.PI;add(wave);sfx('whoosh','water',2.4);
  let hit=0;await fxDone(1500,(k,dt)=>{const e=easeIn(k);wave.position.z=lerp(-2.5,S.gnd.z+2,e);wave.scale.y=lerp(.4,1.3,Math.min(1,k*1.8));
    for(let i=0;i<6;i++)emit({p:v(R(-8,8),5*wave.scale.y,wave.position.z+1.6),v:v(R(-1,1),R(1,4),R(1,4)),c:pick(['#ffffff','#dff4ff','#ffd27a']),s:R(.12,.3),s1:.05,l:R(.5,1),g:9,i:2});
    if(Math.random()<.4)smoke(v(R(-8,8),R(1,5),wave.position.z),1,'#ffffff',1,2,.35);grassWave(v(0,0,wave.position.z),.6);
    if(wave.position.z>S.gnd.z-1.5&&hit<1){hit++;S.hit(1.4,S.tgt);sfx('boom','water',1.8)}});
  rm(wave);impact(S.tgt,ELC.water,2.8);punch(.4);smoke(S.gnd,20,'#ffffff',1.6,5,.45);
  for(let i=0;i<90;i++)emit({p:S.gnd.clone().add(v(R(-6,6),R(0,2),R(-1,2))),v:v(R(-3,3),R(3,9),R(0,4)),c:pick(['#ffffff','#7fdcff','#ffb02e']),s:R(.1,.3),s1:.05,l:R(.6,1.2),g:12,i:2});
  decal(S.gnd,'blot','#0a2a4a',12,9,'#ff7a2a');await hitsOver(S,1,0,null,1,'fire');await wait(500)}},
// 雷水水：アクアボルテクス ― 水の球が敵を取り囲んで回り、雷で結ばれて一気に収束
'thunder+water+water':{run:async(S,H,F)=>{const {rm,mkOrb,setOrbR,impact}=K();const f=S.fused;rm(f);S.fused=null;sfx('whoosh','water',1.6);
  const n=6;const os=[];for(let i=0;i<n;i++){const o=mkOrb('#7fdcff',.4,'#ffffff');o.position.copy(H.handsMid());os.push(o)}
  const C=S.tgt.clone();let ang=0,acc=0,hits=0;
  await fxDone(2000,(k,dt)=>{ang+=dt*lerp(1.5,9,k*k);const r=k<.2?lerp(0,3,easeOut(k/.2)):k>.85?lerp(3,0,easeIn((k-.85)/.15)):3;
    for(let i=0;i<n;i++){const a=ang+i/n*TAU;const tg=v(C.x+Math.cos(a)*r,C.y+Math.sin(a*2+G.t)*.6,C.z+Math.sin(a)*r);if(k<.2)os[i].position.lerp(tg,easeOut(k/.2)*.5+.1);else os[i].position.copy(tg);elDust('water',os[i].position,1,.8)}
    acc+=dt;if(k>.25&&acc>.08){acc=0;const i=(Math.random()*n)|0;bolt(os[i].position,os[(i+1)%n].position,pick(['#fff27a','#ffffff']),110,.04,.8);if(Math.random()<.4)bolt(os[i].position,C,'#fff27a',110,.03,.8)}
    if(k>.3&&hits<5&&Math.random()<dt*4){hits++;S.hit(.5,C);sfx('crack','thunder')}});
  os.forEach(rm);sfx('boom','thunder',1.8);sfx('boom','water',1.2);S.hit(2,C);impact(C,ELC.thunder,2.6);nova(C,'#7fdcff','#fff27a',5,700);punch(.4);
  for(let i=0;i<60;i++)emit({p:C.clone(),v:v(R(-1,1),R(-1,1),R(-1,1)).normalize().multiplyScalar(R(4,10)),c:pick(['#ffffff','#7fdcff','#fff27a']),s:R(.08,.2),s1:0,l:R(.4,.8),g:6,i:2.4,t:'star'});await wait(500)}},
// 水水風：メイルシュトローム ― 敵の足元に大渦、水の竜巻が呑み込む
'water+water+wind':{run:async(S,H,F)=>{const {rm,add,swirlShader}=K();rm(S.fused);S.fused=null;sfx('rumble','water',1.4);sfx('whoosh','wind',1.6);
  const disc=new THREE.Mesh(new THREE.CircleGeometry(6,48).rotateX(-Math.PI/2),swirlShader('#7fdcff','#1f8fff',6));disc.position.copy(S.gnd).setY(.08);add(disc);
  const pool=new THREE.Mesh(new THREE.CircleGeometry(6,48).rotateX(-Math.PI/2),new THREE.MeshToonMaterial({color:'#0a3a8a',transparent:true,opacity:0}));pool.position.copy(S.gnd).setY(.05);add(pool);
  let hits=0,acc=0;
  await twister(S.gnd,{r0:.8,r1:3,h:9,cs:['#7fdcff','#1f8fff','#0a3a8a'],am:.5,ms:2300,each:(k,dt)=>{disc.material.uniforms.t.value=G.t;disc.material.uniforms.a.value=Math.sin(k*Math.PI);disc.rotation.y-=dt*3;pool.material.opacity=Math.sin(k*Math.PI)*.7;
    F.inner.position.y=-Math.sin(k*Math.PI)*.6;F.inner.rotation.y+=dt*6*Math.sin(k*Math.PI);
    for(let i=0;i<5;i++){const y=R(0,9),r=lerp(.8,3,y/9),a=R(0,TAU);emit({p:v(S.gnd.x+Math.cos(a)*r,y,S.gnd.z+Math.sin(a)*r),v:v(0,R(1,4),0),c:pick(ELC.water.slice(0,3)),s:R(.08,.2),s1:.03,l:R(.4,.8),i:2,d:.5,orb:{x:S.gnd.x,z:S.gnd.z,w:-7}})}
    acc+=dt;if(acc>.28&&hits<6){acc=0;hits++;S.hit(.5,S.tgt);sfx('hit','water',.6)}grassWave(S.gnd,.5)}});
  F.inner.position.y=0;F.inner.rotation.y=0;rm(disc);rm(pool);sfx('boom','water',1.6);S.hit(1.6,S.tgt);K().impact(S.tgt,ELC.water,2.4);
  for(let i=0;i<70;i++)emit({p:S.gnd.clone().setY(1),v:v(R(-6,6),R(4,10),R(-6,6)),c:pick(['#ffffff','#7fdcff']),s:R(.1,.25),s1:.05,l:R(.6,1.1),g:12,i:2});await wait(400)}},
// 火風風：ブレイズウィング ― 背中に炎の翼、羽ばたきで炎の羽を嵐のように撃ち出す
'fire+wind+wind':{pose:'spread',run:async(S,H,F)=>{const {rm,add,spr}=K();rm(S.fused);S.fused=null;sfx('ignite','fire');sfx('whoosh','wind',1.6);gust(1.2,3000);
  const wings=[];for(const s of[1,-1]){const w=new THREE.Group();add(w);for(let i=0;i<8;i++){const fe=new THREE.Mesh(new THREE.PlaneGeometry(.45,2.2-i*.12),glowMat(col(pick(['#ffb02e','#ff6a1a','#ff8a2a']),.9),{side:THREE.DoubleSide,opacity:.5}));fe.geometry.translate(0,(2.2-i*.12)/2,0);fe.rotation.z=-s*(.25+i*.2);fe.position.x=s*i*.05;w.add(fe)}wings.push([w,s])}
  const place=()=>{const c=H.chest().add(v(0,.15,-.25));for(const[w,s]of wings){w.position.copy(c).add(v(s*.15,0,0))}};
  await fxDone(500,k=>{place();for(const[w,s]of wings){w.scale.setScalar(easeBack(k)*.85);w.rotation.y=s*.9}elDust('fire',H.chest().add(v(R(-1.5,1.5),R(0,2),-.3)),2,1)});
  const fl=onUpdate(dt=>{place();for(const[w,s]of wings)w.rotation.y=s*(.9+Math.sin(G.t*10)*.35)});
  let n=0;const total=22;for(let i=0;i<total;i++){const s=i%2?1:-1;const st=H.chest().add(v(s*R(1,2.5),R(.5,2.5),-.2));const fe=add(new THREE.Mesh(new THREE.PlaneGeometry(.18,.9),glowMat(col(pick(['#ffd27a','#ff8a2a']),1.8),{side:THREE.DoubleSide})));fe.position.copy(st);
    const dst=S.tgt.clone().add(v(R(-.6,.6),R(-.6,.8),R(-.3,.3)));const mid=st.clone().lerp(dst,.5).add(v(s*R(2,4),R(1,3),0));
    K().fly(fe,st,dst,R(380,520),{ease:easeIn,each:(p,k)=>{const q=st.clone().lerp(mid,k).lerp(mid.clone().lerp(dst,k),k);fe.position.copy(q);fe.lookAt(dst);fe.rotateX(Math.PI/2);emit({p:q.clone(),v:v(0,0,0),c:'#ff8a2a',s:.18,s1:0,l:.25,i:2})}}).then(()=>{rm(fe);if(n<9){n++;S.hit(.4,dst)}sparks(dst,ELC.fire.slice(0,3),6,4,.2);if(i%3===0)sfx('hit','fire',.5)});
    if(i%4===0)sfx('whoosh','wind',.8);await wait(55)}
  await wait(600);fl();sfx('boom','fire',1.4);S.hit(1.6,S.tgt);K().impact(S.tgt,ELC.fire,2.4);
  await fxDone(300,k=>{for(const[w]of wings)w.scale.setScalar(.85*(1-k))},{end:()=>wings.forEach(([w])=>rm(w))});await wait(200)}},
// 水風風：ブリザード ― 吹雪が戦場を覆い、氷の刃が四方から斬りつける
'water+wind+wind':{run:async(S,H,F)=>{const {rm,add,crescent}=K();rm(S.fused);S.fused=null;sfx('whoosh','wind',2.2);sfx('ice','water');gust(2,3000);skyPulse(.4,3000);
  let acc=0,hits=0;
  await fxDone(2200,(k,dt)=>{for(let i=0;i<14;i++)emit({p:v(R(-10,10),R(0,8),R(-4,2)),v:v(R(-2,2),R(-1.5,0),R(10,16)),c:pick(['#ffffff','#dff4ff','#bfefff']),s:R(.05,.13),s1:.05,l:R(1,1.6),i:1.8,d:.1});
    F.setTint('#bfefff',Math.min(1,k*1.5));acc+=dt;
    if(k>.15&&acc>.2&&hits<7){acc=0;hits++;const a=R(0,TAU);const st=S.tgt.clone().add(v(Math.cos(a)*5,R(-.5,2.5),Math.sin(a)*4));const b=add(crescent(1.2,'#ffffff','#7fdcff',.2));b.position.copy(st);b.lookAt(S.tgt);
      sfx('whoosh','water',.8);K().fly(b,st,S.tgt,180,{ease:easeIn}).then(()=>{S.hit(.5,S.tgt);sfx('ice','water');for(let j=0;j<12;j++)emit({p:S.tgt.clone(),v:v(R(-4,4),R(0,4),R(-4,4)),c:pick(['#ffffff','#bfefff']),s:R(.06,.14),s1:0,l:.6,g:8,i:2.2,t:'star'});addFx(150,k=>{b.material.uniforms.a.value=1-k},{end:()=>rm(b)})})}grassWave(v(0,0,5),.3)});
  sfx('crack','water');S.hit(1.6,S.tgt);K().impact(S.tgt,ELC.water,2.4);spikes(ring(S.gnd,7,1.4),{color:'#e8fbff',emis:'#7fdcff',h:2.4,crystal:true}).kill(1400);decal(S.gnd,'blot','#e8f8ff',9,9,'#7fdcff');await wait(700)}},
// 土風風：サンドドリル ― 両手から横向きの砂の竜巻を撃ち込む
'earth+wind+wind':{run:async(S,H,F)=>{const {rm}=K();const f=S.fused;const st=f.position.clone();rm(f);S.fused=null;sfx('whoosh','wind',2);sfx('rumble','earth',1.2);
  const len=st.distanceTo(S.tgt)+1;let acc=0,hits=0;const dir=S.tgt.clone().sub(st).normalize();
  const tw=twister(st,{r0:.25,r1:1.6,h:len,cs:['#fff0d2','#e2b276','#9a6a32'],ms:1900,rot:new THREE.Euler(0,0,0),each:(k,dt,t)=>{t.position.copy(st);t.quaternion.setFromUnitVectors(v(0,1,0),dir);t.scale.y=Math.min(1,k*5);
    for(let i=0;i<4;i++){const q=st.clone().addScaledVector(dir,R(0,len*Math.min(1,k*5)));emit({p:q.add(v(R(-.8,.8),R(-.8,.8),0)),v:dir.clone().multiplyScalar(R(4,9)),c:pick(['#e2b276','#9a6a32','#fff0d2']),s:R(.08,.2),s1:.05,l:R(.3,.6),i:1.5,d:.5})}
    if(Math.random()<.3)debris(S.tgt,1,'#7a5a3a',6);acc+=dt;if(k>.2&&acc>.22&&hits<5){acc=0;hits++;S.hit(.5,S.tgt);sfx('hit','earth',.6)}shake(3)}});
  await tw;sfx('boom','earth',1.6);S.hit(1.6,S.tgt);K().impact(S.tgt,ELC.earth,2.4);smoke(S.tgt,14,'#9a7a5a',1.2);debris(S.tgt,14,'#6a4a2a',10);decal(S.gnd,'crack','#140a06',6,8);await wait(400)}},
// 雷風風：ミリオンスピア ― 背後に雷の槍が扇状に並び、一斉に降り注ぐ
'thunder+wind+wind':{pose:'raise',run:async(S,H,F)=>{const {rm,add}=K();rm(S.fused);S.fused=null;sfx('charge','thunder');
  const sps=[];const n=14;for(let i=0;i<n;i++){const a=lerp(-1.2,1.2,i/(n-1));const g=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.2,6),glowMat(col('#ffd000',1.2)));const tip=new THREE.Mesh(new THREE.ConeGeometry(.16,.6,6),glowMat(col('#fff27a',1.3)));tip.position.y=1.4;g.add(c,tip);
    g.position.set(Math.sin(a)*3.2,2.4+Math.cos(a)*2.4,-.6);g.scale.setScalar(.01);add(g);sps.push(g);g.lookAt(S.tgt);g.rotateX(Math.PI/2);addFx(220,k=>g.scale.setScalar(easeBack(k)));sfx('ignite','thunder');await wait(40)}
  await wait(350);let n2=0;
  for(const g of sps){const st=g.position.clone();const dst=S.tgt.clone().add(v(R(-.7,.7),R(-.6,.8),R(-.2,.2)));sfx('whoosh','wind',.7);
    K().fly(g,st,dst,200,{ease:easeIn,each:p=>{emit({p:p.clone(),v:v(0,0,0),c:'#fff27a',s:.2,s1:0,l:.25,i:2.6,t:'star'})}}).then(()=>{rm(g);if(n2<11){n2++;S.hit(.4,dst)}bolt(dst.clone().add(v(R(-1,1),R(1,2),0)),dst,'#fff27a',100,.03,1);sparks(dst,ELC.thunder.slice(0,3),6,4,.2);sfx('crack','thunder')});await wait(60)}
  await wait(400);sfx('boom','thunder',1.5);S.hit(1.4,S.tgt);K().impact(S.tgt,ELC.thunder,2.4);for(let i=0;i<5;i++)bolt(S.tgt,S.gnd.clone().add(v(R(-4,4),0,R(-3,3))),'#fff27a',200,.05,1);decal(S.gnd,'crack','#1a1408',6,8,'#ffd000');await wait(400)}},
// 火雷雷：インドラの矢 ― 光の大弓を引き絞り、炎雷の矢を放つ
'fire+thunder+thunder':{run:async(S,H,F)=>{const {rm,add,beam,killBeam,impact}=K();const f=S.fused;const st=f.position.clone();rm(f);S.fused=null;sfx('charge','thunder');
  const bow=new THREE.Group();bow.position.copy(st).add(v(0,0,.3));add(bow);const arc=new THREE.Mesh(new THREE.TorusGeometry(2.2,.07,8,48,Math.PI*.9),glowMat(col('#fff27a',1.8)));arc.rotation.z=Math.PI/2+Math.PI*.05;arc.position.z=.9;arc.rotation.y=0;
  const arcW=new THREE.Group();arcW.add(arc);arcW.rotation.x=Math.PI/2;bow.add(arcW);
  const str=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,4.4,4),glowMat(col('#ffffff',2)));str.rotation.z=Math.PI/2;bow.add(str);
  const ar=new THREE.Group();const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,3.6,8).rotateX(Math.PI/2),glowMat(col('#ffd27a',1.8)));const head=new THREE.Mesh(new THREE.ConeGeometry(.3,.9,8).rotateX(Math.PI/2),glowMat(col('#ffffff',2)));head.position.z=2.2;ar.add(shaft,head);ar.position.z=.4;bow.add(ar);
  bow.scale.setScalar(.01);await fxDone(400,k=>bow.scale.setScalar(easeBack(k)));
  await fxDone(900,k=>{const pull=easeOut(k)*.9;ar.position.z=.4-pull;str.position.z=-pull*.5;if(Math.random()<.5)bolt(bow.position.clone().add(v(R(-2,2),R(-.3,.3),.9)),bow.position.clone().add(v(0,0,2.4-pull)),pick(['#fff27a','#ff8a3a']),100,.02,1.2);elDust('fire',bow.position.clone().add(v(0,0,1)),2,1);shake(2)});
  sfx('beam','thunder');sfx('whoosh','fire',2.4);lines(1);const a0=bow.position.clone().add(v(0,0,ar.position.z));
  const aw=ar.getWorldPosition(v(0,0,0));bow.remove(ar);K().add(ar);ar.position.copy(aw);ar.lookAt(S.tgt);
  await K().fly(ar,aw,S.tgt,200,{ease:k=>k,each:p=>{for(let i=0;i<6;i++)emit({p:p.clone().add(v(R(-.2,.2),R(-.2,.2),R(-.4,0))),v:v(0,0,0),c:pick(['#ffffff','#fff27a','#ff8a3a']),s:R(.2,.4),s1:0,l:.35,i:2.4})}});
  K().rm(ar);rm(bow);lines(0);
  const ray=beam(st,S.tgt,.4,'#ffffff','#ff6a1a');killBeam(ray,500);
  sfx('boom','thunder',2);sfx('boom','fire',1.6);S.hit(3,S.tgt);impact(S.tgt,ELC.thunder,3.2);flash('#fff0d0',.45);punch(.6);skyFlash(.8);
  nova(S.tgt,'#ff8a3a','#fff27a',6,900);for(let i=0;i<8;i++)bolt(S.tgt,S.tgt.clone().add(v(R(-6,6),R(-2,6),R(0,6))),pick(['#fff27a','#ff8a3a']),260,.05,1.2);
  K().ringAt(S.tgt,'#fff27a',.3,8,600,v(0,0,-1),.05);decal(S.gnd,'blot','#120604',6,9,'#ffb000');await wait(700)}},
// 雷雷水：サンダーオーシャン ― 戦場が水没し、水面全体に雷が走る
'thunder+thunder+water':{pose:'slam',run:async(S,H,F)=>{const {rm,add}=K();rm(S.fused);S.fused=null;sfx('rumble','water',1.6);
  const sea=new THREE.Mesh(new THREE.CircleGeometry(9,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:col('#1f8fff',.7),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));sea.position.copy(S.gnd).setY(.05);add(sea);
  await fxDone(800,k=>{sea.material.opacity=.6*easeOut(k);sea.position.y=lerp(.05,.3,easeOut(k));sea.scale.setScalar(lerp(.2,1,easeOut(k)));for(let i=0;i<3;i++)emit({p:S.gnd.clone().add(v(R(-8,8),.6,R(-8,8))),v:v(R(-1,1),R(1,3),R(-1,1)),c:'#dff4ff',s:R(.06,.14),s1:0,l:.6,g:8,i:2})});
  sfx('charge','thunder');let acc=0,hits=0;
  await fxDone(1600,(k,dt)=>{acc+=dt;sea.material.color.set(Math.random()<.3?'#a89a30':'#1a6ad0');
    if(acc>.05){acc=0;const a=R(0,TAU),r=R(2,8);const p=S.gnd.clone().add(v(Math.cos(a)*r,.35,Math.sin(a)*r));bolt(p,S.gnd.clone().add(v(R(-1,1),.35,R(-1,1))),pick(['#fff27a','#ffffff']),120,.05,1.3);
      if(Math.random()<.3)bolt(p.clone().setY(9),p,'#fff27a',150,.07,.6)}
    if(hits<6&&Math.random()<dt*4.5){hits++;S.hit(.5,S.tgt);sfx('crack','thunder')}skyFlash(.12);shake(3);F.setTint('#fff27a',.6)});
  sfx('boom','thunder',1.8);S.hit(1.8,S.tgt);K().impact(S.tgt,ELC.thunder,2.8);nova(S.gnd.clone().setY(.7),'#fff27a','#7fdcff',5,700);
  await fxDone(700,k=>{sea.material.opacity=.6*(1-k);sea.position.y=lerp(.3,.05,k)},{end:()=>rm(sea)});decal(S.gnd,'blot','#0a2a4a',14,9)}},
// 雷雷風：雷竜 ― 稲妻の竜が空を駆け、ジグザグに襲いかかる
'thunder+thunder+wind':{pose:'sky',run:async(S,H,F)=>{const {rm,impact}=K();rm(S.fused);S.fused=null;sfx('charge','thunder');skyPulse(.7,3000);
  const C=S.tgt.clone();const pts=[H.handsMid(),v(-3,6,3),v(4,8,6),v(-5,5,9),v(3,9,13),v(-2,7,14),C];
  const curve=new THREE.CatmullRomCurve3(pts);let hc=0;
  await serpent(t=>curve.getPoint(t),{c1:'#fff27a',c2:'#b8ffd8',size:1.2,ms:2000,n:24,each:(k,p)=>{if(Math.random()<.35)bolt(p,p.clone().add(v(R(-3,3),R(-3,1),R(-3,3))),pick(['#fff27a','#ffffff']),90,.03,1.4);
    if(Math.random()<.04)skyFlash(.4);if(k>.6&&hc<3&&Math.random()<.08){hc++;bolt(p,C,'#fff27a',120,.05,1);S.hit(.5,C);sfx('crack','thunder')}}});
  sfx('boom','thunder',2);S.hit(2.4,C);impact(C,ELC.thunder,3);punch(.5);skyFlash(1);nova(C,'#fff27a','#b8ffd8',6,800);
  for(let i=0;i<6;i++)bolt(C,C.clone().add(v(R(-6,6),R(-1,5),R(-3,6))),'#fff27a',240,.05,1.2);decal(S.gnd,'crack','#1a1408',8,9,'#ffd000');await wait(500)}},
// 土雷雷：トールハンマー ― 天から雷をまとった巨大な槌が振り下ろされる
'earth+thunder+thunder':{pose:'sky',run:async(S,H,F)=>{const {rm,add,impact}=K();rm(S.fused);S.fused=null;sfx('charge','thunder');skyPulse(.8,3200);
  const hm=new THREE.Group();const hd=new THREE.Mesh(new THREE.BoxGeometry(3.6,2,2),new THREE.MeshToonMaterial({color:'#6a6a7a',emissive:'#ffd000',emissiveIntensity:.15}));outline(hd,.05);hm.add(hd);
  const hn=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,5,8),toon('#5a3a22'));hn.position.y=3.4;outline(hn,.03);hm.add(hn);for(const s of[1,-1]){const b=new THREE.Mesh(new THREE.BoxGeometry(.2,2.1,2.1),glowMat(col('#fff27a',1.6)));b.position.x=s*1.3;hm.add(b)}
  const piv=new THREE.Group();piv.position.copy(S.gnd).add(v(0,0,4));add(piv);hm.position.set(0,9,0);piv.add(hm);piv.rotation.x=-1.6;
  await fxDone(900,k=>{piv.rotation.x=lerp(-1.6,-1.2,easeOut(k));if(Math.random()<.7){const p=hm.getWorldPosition(v(0,0,0));bolt(p.clone().add(v(R(-6,6),R(3,8),R(-2,2))),p,pick(['#fff27a','#ffffff']),110,.05,1)}hd.material.emissiveIntensity=.15+k*.6});
  sfx('whoosh','earth',2.4);
  await fxDone(260,k=>{piv.rotation.x=lerp(-1.2,.15,easeIn(k))});
  sfx('boom','earth',2);sfx('crack','thunder');S.hit(3,S.tgt);impact(S.tgt,ELC.thunder,3.2);punch(.6);flash('#fff8d0',.45);skyFlash(1);debris(S.gnd,30,'#4a3a2a',14);
  for(let i=0;i<10;i++){const a=i/10*TAU;bolt(S.gnd.clone().setY(.3),S.gnd.clone().add(v(Math.cos(a)*7,.2,Math.sin(a)*6)),'#fff27a',300,.06,1)}
  K().ringAt(S.gnd.clone().setY(.15),'#fff27a',.5,13,800,'up',.06);smoke(S.gnd,16,'#5a5048',1.3);decal(S.gnd,'crack','#0a0806',12,10,'#ffd000');
  await wait(400);await fxDone(400,k=>{hm.position.y=9+k*12},{end:()=>rm(piv)})}},

// ===== 3つ全部ちがう属性 =====
// 土火雷：カタストロフ ― 大地が裂けて溶岩柱が噴き出し、空から雷が降る
'earth+fire+thunder':{pose:'slam',run:async(S,H,F)=>{const {rm,impact}=K();rm(S.fused);S.fused=null;sfx('rumble','earth',2);skyPulse(1,3500);quake(S,1);
  decal(S.gnd,'crack','#0a0404',14,10,'#ff5a10');await wait(300);
  const pts=ring(S.gnd,6,3.5,0,.4).concat([S.gnd.clone()]);
  for(let i=0;i<pts.length;i++){const p=pts[i];const big=i===pts.length-1;pillar(p,big?1.4:.6,big?12:7,'#fff4c2','#ff4b1f',big?1000:600);bolt(p.clone().setY(12),p.clone().setY(big?3:6),pick(['#fff27a','#ffffff']),200,.08,.6);skyFlash(.5);
    sfx(big?'boom':'crack',big?'fire':'thunder',big?2:1);for(let j=0;j<15;j++)emit({p:p.clone(),v:v(R(-2,2),R(6,12),R(-2,2)),c:pick(ELC.fire.slice(0,3)),s:R(.2,.4),s1:.1,l:R(.8,1.3),g:12,i:2.4});debris(p,4,'#2a120a',8);shake(8);
    if(i>=1)S.hit(big?1.8:.5,S.tgt);await wait(big?0:170)}
  impact(S.tgt,ELC.fire,3);punch(.5);smoke(S.gnd,20,'#2a1a14',1.5);await wait(900)}},
// 土火水：ジェネシス ― 3つの元素の球が回りながら一つの星になり、敵に落ちる
'earth+fire+water':{pose:'sky',run:async(S,H,F)=>{const {rm,add,mkOrb,setOrbR,impact}=K();const f=S.fused;const st=f.position.clone();rm(f);S.fused=null;sfx('charge','earth');
  const ob=[['#ff8a2a','#fff4c2'],['#7fdcff','#ffffff'],['#e2b276','#fff0d2']].map(([a,b])=>{const o=mkOrb(a,.35,b);o.position.copy(st);return o});
  const C=v(0,4.6,6.5);let ang=0;
  await fxDone(1300,(k,dt)=>{ang+=dt*lerp(2,10,k);const cen=st.clone().lerp(C,easeIO(Math.min(1,k*1.4)));const r=lerp(1.8,.2,Math.max(0,(k-.5)/.5));ob.forEach((o,i)=>{const a=ang+i/3*TAU;o.position.copy(cen).add(v(Math.cos(a)*r,Math.sin(a)*r*.4,Math.sin(a)*r));emit({p:o.position.clone(),v:v(0,0,0),c:['#ff8a2a','#7fdcff','#e2b276'][i],s:.3,s1:0,l:.4,i:2.2})})});
  ob.forEach(rm);sfx('ignite','earth');flash('#ffffff',.3);
  const pl=new THREE.Group();const core=new THREE.Mesh(new THREE.IcosahedronGeometry(1,3),new THREE.MeshToonMaterial({color:'#3a6a9a',emissive:'#ff6a1a',emissiveIntensity:.2}));outline(core,.04);pl.add(core);
  for(let i=0;i<6;i++){const c=new THREE.Mesh(rockGeo(R(.4,.6),0),toon('#6a8a4a'));const a=R(0,TAU),b=R(-1,1);c.position.set(Math.cos(a)*.75,b*.7,Math.sin(a)*.75);pl.add(c)}
  pl.add(new THREE.Mesh(new THREE.SphereGeometry(1.25,24,16),fresnelMat('#7fdcff',1.4,3)));const rg=new THREE.Mesh(new THREE.RingGeometry(1.6,2.3,48),glowMat(col('#ffb02e',1.3),{side:THREE.DoubleSide,opacity:.6}));rg.rotation.x=1.2;pl.add(rg);
  pl.position.copy(C);add(pl);await fxDone(500,k=>{pl.scale.setScalar(easeBack(k)*1.8);pl.rotation.y+=.03});
  sfx('whoosh','earth',2.2);await fxDone(700,k=>{pl.position.copy(C).lerp(S.tgt,easeIn(k));pl.rotation.y+=.06;smoke(pl.position,1,'#3a2a24',1,1,.4)});
  rm(pl);sfx('boom','earth',2);sfx('boom','water',1.2);S.hit(3,S.tgt);impact(S.tgt,ELC.earth,3.2);punch(.6);flash('#ffffff',.4);
  nova(S.tgt,'#ff8a2a','#ff8a2a',3,800);setTimeout(()=>nova(S.tgt,'#7fdcff','#7fdcff',4.5,800),120);setTimeout(()=>nova(S.tgt,'#e2b276','#e2b276',6,900),240);
  debris(S.gnd,26,'#4a3a2a',12);for(let i=0;i<60;i++)emit({p:S.tgt.clone(),v:v(R(-1,1),R(-.2,1),R(-1,1)).normalize().multiplyScalar(R(4,10)),c:pick(['#ff8a2a','#7fdcff','#e2b276','#ffffff']),s:R(.15,.35),s1:0,l:R(.6,1.1),g:5,i:2.2});decal(S.gnd,'crack','#140a06',10,10,'#7fdcff');await wait(700)}},
// 土火風：メテオストーム ― 無数の隕石が斜めに降り注ぐ
'earth+fire+wind':{pose:'sky',run:async(S,H,F)=>{const {rm,add,spr}=K();rm(S.fused);S.fused=null;sfx('rumble','earth');skyPulse(1,3600);gust(1.2,3600);
  const sc=skyCircle(v(-8,16,24),'#ff8a2a','#3fe39a',7,{seed:9});await wait(400);let n=0;
  for(let i=0;i<9;i++){const sz=R(.5,1.1);const m=new THREE.Group();const rk=new THREE.Mesh(rockGeo(sz,0),new THREE.MeshToonMaterial({color:'#4a2a1a',emissive:'#ff4a10',emissiveIntensity:.5}));outline(rk,.04);m.add(rk);m.add(spr('#ff8a3a',sz*5,1.3));
    const st=v(R(-12,-4),R(14,20),R(18,28));const dst=S.gnd.clone().add(v(R(-3.5,3.5),.5,R(-3,3)));if(i%2===0)dst.copy(S.tgt);m.position.copy(st);add(m);sfx('whoosh','fire',1);
    K().fly(m,st,dst,R(550,750),{ease:easeIn,each:p=>{rk.rotation.x+=.1;for(let j=0;j<2;j++)emit({p:p.clone(),v:v(R(-.5,.5),R(.5,1.5),R(-.5,.5)),c:pick(ELC.fire.slice(0,3)),s:R(.3,.6),s1:0,l:.5,i:2.4,d:1});emit({p:p.clone(),v:v(0,.5,0),c:'#2a1a14',s:.8,s1:2,l:1.4,t:'smoke',a:.5})}}).then(()=>{rm(m);if(n<7){n++;S.hit(.6,dst.distanceTo(S.tgt)<1?S.tgt:dst)}
      nova(dst,'#ff7a2a','#ffd27a',2.2*sz,500);debris(dst,5,'#3a2418',9);decal(dst,'blot','#120604',3*sz,9,'#ff5a10');sfx('boom','earth',.9);shake(9);light(dst,'#ff8a2a',30,10,200)});await wait(170)}
  await wait(800);sc.userData.kill(500);S.hit(1.4,S.tgt);smoke(S.gnd,16,'#2a1a14',1.4);await wait(300)}},
// 土雷水：クリスタルレゾナンス ― 敵の周りに結晶を突き立て、共鳴した光線が一点に集まる
'earth+thunder+water':{run:async(S,H,F)=>{const {rm,add,beam,killBeam,impact}=K();const f=S.fused;const st=f.position.clone();rm(f);S.fused=null;
  const pts=ring(S.gnd,5,3.6,0,-.3);const cr=[];
  for(const p of pts){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.6,0),new THREE.MeshToonMaterial({color:'#bfefff',emissive:'#7fdcff',emissiveIntensity:.5}));m.scale.set(.7,2.2,.7);outline(m,.03);add(m);cr.push(m);
    sfx('whoosh','earth',.8);K().fly(m,st.clone(),p.clone().setY(1.2),300,{arc:3,ease:easeIO}).then(()=>{sfx('ice','water');debris(p,4,'#5a4a3a',5);decal(p,'crack','#0a1420',2,9,'#7fdcff')});await wait(120)}
  await wait(400);sfx('charge','thunder');
  const tops=pts.map(p=>p.clone().setY(2.6));
  await fxDone(800,k=>{cr.forEach((m,i)=>{m.material.emissiveIntensity=.5+k*.8;m.rotation.y+=.05;if(Math.random()<.4)bolt(tops[i],tops[(i+1)%5],pick(['#fff27a','#bfefff']),100,.03,.8)});shake(2)});
  const bms=tops.map(t=>beam(t,S.tgt,.22,'#ffffff','#3fa8ff'));sfx('beam','water');let hits=0;
  await fxDone(1100,(k,dt)=>{for(const b of bms){const w=1+Math.sin(G.t*40)*.15;b.scale.set(w,w,1)}if(hits<4&&Math.random()<dt*5){hits++;S.hit(.5,S.tgt)}elDust('water',S.tgt,2,1.5);elDust('thunder',S.tgt,1,1.5);light(S.tgt,'#7fdcff',14,8,80)});
  bms.forEach(b=>killBeam(b));sfx('boom','thunder',1.8);S.hit(2,S.tgt);impact(S.tgt,ELC.water,2.8);nova(S.tgt,'#7fdcff','#fff27a',6,800);punch(.4);
  for(const m of cr){const p=m.position.clone();rm(m);for(let j=0;j<12;j++)emit({p,v:v(R(-5,5),R(1,6),R(-5,5)),c:pick(['#ffffff','#bfefff','#fff27a']),s:R(.1,.22),s1:0,l:R(.6,1),g:10,i:2.4,t:'star'})}await wait(500)}},
// 土雷風：スカイラプチャー ― 岩の柱で敵を空へ打ち上げ、風の刃と雷で叩き落とす
'earth+thunder+wind':{pose:'slam',run:async(S,H,F)=>{const {rm,add,crescent,impact}=K();rm(S.fused);S.fused=null;sfx('rumble','earth',1.6);
  const col_=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.6,8,8),toon('#6a5040'));outline(col_,.04);col_.position.copy(S.gnd).setY(-4);add(col_);
  sfx('boom','earth',1.4);S.hit(.8,S.tgt);
  await Promise.all([fxDone(350,k=>{col_.position.y=lerp(-4,0,easeOut(k))}),liftFoe(F,4.2,550,easeOut)]);debris(S.gnd,14,'#6a5040',9);
  const air=()=>S.tgt.clone().add(v(0,F.inner.position.y,0));
  for(let i=0;i<3;i++){const s=i%2?1:-1;const b=add(crescent(2.2,'#ffffff','#3fe39a',.18));const st=air().add(v(s*6,R(-1,1),-2));b.position.copy(st);b.lookAt(air());b.rotateZ(s*.6);sfx('whoosh','wind',1.4);
    await K().fly(b,st,air().add(v(-s*1,0,0)),170,{ease:easeIn});S.hit(.6,air());elDust('wind',air(),20,2);addFx(200,k=>{b.material.uniforms.a.value=1-k;b.scale.setScalar(1+k)},{end:()=>rm(b)});await wait(60)}
  await fxDone(300,k=>{col_.position.y=lerp(0,-8,easeIn(k))},{end:()=>rm(col_)});
  sfx('crack','thunder');skyFlash(1);bolt(air().setY(22),air(),'#fff27a',320,.15,.5);S.hit(.6,air());await wait(80);
  await dropFoe(F,220);sfx('boom','thunder',2);S.hit(2,S.tgt);impact(S.tgt,ELC.thunder,3);punch(.5);debris(S.gnd,20,'#4a3a2a',12);smoke(S.gnd,12,'#6a5a4a',1.2);decal(S.gnd,'crack','#1a1408',9,9,'#ffd000');await wait(500)}},
// 土水風：ワールドツリー ― 敵の背後に光る大樹が育ち、根と枝が襲いかかる
'earth+water+wind':{pose:'raise',run:async(S,H,F)=>{const {rm,add,spr}=K();rm(S.fused);S.fused=null;sfx('rumble','earth',1.4);
  const tr=new THREE.Group();tr.position.copy(S.gnd).add(v(0,0,4.5));add(tr);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.1,6,10),new THREE.MeshToonMaterial({color:'#4a3420',emissive:'#3fe39a',emissiveIntensity:.06}));trunk.position.y=3;outline(trunk,.04);tr.add(trunk);
  const can=[];for(let i=0;i<9;i++){const s=new THREE.Mesh(new THREE.IcosahedronGeometry(R(1.4,2.2),1),new THREE.MeshToonMaterial({color:'#1f6a44',emissive:'#3fe39a',emissiveIntensity:.12}));s.position.set(R(-2.6,2.6),R(5.4,7.2),R(-2,2));outline(s,.04);tr.add(s);can.push(s)}
  tr.scale.set(1,.01,1);
  await fxDone(1100,k=>{tr.scale.set(lerp(.3,1,easeOut(k)),easeOut(k),lerp(.3,1,easeOut(k)));for(let i=0;i<3;i++)emit({p:tr.position.clone().add(v(R(-4,4),R(4,7.5)*k,R(-3,3))),v:v(R(-1,1),R(-.5,.5),R(-1,1)),c:pick(['#b8ffd8','#7fdcff','#ffffff']),s:R(.08,.16),s1:0,l:1,i:2,t:'star',d:.5});shake(2)});
  sfx('ignite','wind');let hits=0;
  for(let i=0;i<5;i++){const a=R(-1,1);const st=S.gnd.clone().add(v(a*3,-1,R(1,3)));const m=new THREE.Mesh(new THREE.ConeGeometry(.35,4,6),toon('#5a3a20'));outline(m,.03);m.position.copy(st);add(m);m.lookAt(S.tgt);m.rotateX(Math.PI/2);
    sfx('whoosh','earth',1);K().fly(m,st,S.tgt.clone().add(v(a*.5,0,.8)),180,{ease:easeOut}).then(()=>{if(hits<4){hits++;S.hit(.5,S.tgt)}debris(S.tgt,3,'#3a6a2a',6);addFx(500,k=>{m.scale.setScalar(1-k)},{end:()=>rm(m)})});await wait(140)}
  await wait(250);sfx('beam','water');
  for(let i=0;i<20;i++){const src=can[i%can.length].getWorldPosition(v(0,0,0));const lf=add(spr(pick(['#b8ffd8','#7fdcff']),.8,1.3));K().fly(lf,src,S.tgt.clone().add(v(R(-.6,.6),R(-.6,.6),0)),R(300,500),{arc:1,ease:easeIn}).then(()=>{rm(lf);elDust('wind',S.tgt,3,1)});await wait(30)}
  await wait(400);sfx('boom','wind',1.6);S.hit(1.8,S.tgt);K().impact(S.tgt,ELC.wind,2.6);nova(S.tgt,'#3fe39a','#b8ffd8',5,700);
  await fxDone(700,k=>{tr.scale.y=1-easeIn(k)},{end:()=>rm(tr)})}},
// 火雷水：トリニティレイ ― 赤・青・金の3本の光線がらせんを描いて一つになる
'fire+thunder+water':{run:async(S,H,F)=>{const {rm,beam,killBeam,impact,mkOrb}=K();const f=S.fused;const st=f.position.clone();rm(f);S.fused=null;sfx('charge','thunder');
  const cols=[['#fff4c2','#ff4b1f'],['#effcff','#1f8fff'],['#ffffff','#ffd000']];const ors=cols.map(([a,b])=>mkOrb(b,.25,a));
  await fxDone(500,k=>{ors.forEach((o,i)=>{const a=G.t*6+i/3*TAU;o.position.copy(st).add(v(Math.cos(a)*.8*easeOut(k),Math.sin(a)*.8*easeOut(k),.3))})});
  sfx('beam','fire');sfx('beam','water');const bms=cols.map(([a,b])=>beam(st,S.tgt,.28,a,b));const dir=S.tgt.clone().sub(st);const len=dir.length();
  let hits=0;await fxDone(1400,(k,dt)=>{bms.forEach((b,i)=>{const a=G.t*9+i/3*TAU;const r=lerp(.9,0,easeIn(k));const p=st.clone().add(v(Math.cos(a)*r,Math.sin(a)*r,0));b.position.copy(p);b.lookAt(S.tgt);ors[i].position.copy(p)});
    if(hits<5&&Math.random()<dt*5){hits++;S.hit(.5,S.tgt)}for(let i=0;i<3;i++)emit({p:S.tgt.clone(),v:v(R(-5,5),R(-2,5),R(-6,-1)),c:pick(['#ff8a3a','#7fdcff','#fff27a','#ffffff']),s:R(.12,.28),s1:0,l:R(.3,.6),i:2.6,d:1.5});shake(4)});
  bms.forEach(b=>killBeam(b));ors.forEach(rm);const fin=beam(st,S.tgt,.9,'#ffffff','#c8a8ff');sfx('boom','thunder',1.8);
  await fxDone(400,k=>{const w=1-k;fin.scale.set(w,w,1)},{end:()=>{fin.userData.off();rm(fin)}});
  S.hit(2.2,S.tgt);impact(S.tgt,['#ffffff','#c8a8ff','#7a3aff'],3);nova(S.tgt,'#ff8a3a','#ff8a3a',2.5,600);setTimeout(()=>nova(S.tgt,'#7fdcff','#7fdcff',3.5,700),100);setTimeout(()=>nova(S.tgt,'#fff27a','#fff27a',4.5,800),200);punch(.5);await wait(700)}},
// 火雷風：グングニル ― 頭上に炎雷の大槍を作り、投げ放つ
'fire+thunder+wind':{pose:'raise',run:async(S,H,F)=>{const {rm,add,impact}=K();const f=S.fused;rm(f);S.fused=null;sfx('charge','fire');
  const sp=new THREE.Group();const sh=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,5.5,8).rotateX(Math.PI/2),glowMat(col('#ffd27a',1.6)));const hd=new THREE.Mesh(new THREE.ConeGeometry(.45,1.8,4).rotateX(Math.PI/2),glowMat(col('#ffffff',1.8)));hd.position.z=3.4;
  const wings=[];for(const s of[1,-1]){const w=new THREE.Mesh(new THREE.ConeGeometry(.18,1.2,4).rotateX(Math.PI/2),glowMat(col('#3fe39a',1.6)));w.position.set(s*.45,0,2.5);w.rotation.y=s*.6;sp.add(w);wings.push(w)}
  sp.add(sh,hd);sp.position.set(0,4.2,.5);sp.scale.setScalar(.01);add(sp);
  await fxDone(800,k=>{sp.scale.setScalar(easeBack(Math.min(1,k*1.5)));sp.lookAt(S.tgt);sp.rotateZ(G.t*4);if(Math.random()<.6)bolt(sp.position.clone().add(v(R(-2,2),R(-1,2),R(-2,2))),sp.position,pick(['#fff27a','#ff8a3a']),100,.03,1.2);elDust('fire',sp.position,2,1.4);elDust('wind',sp.position,1,1.4)});
  H.pose('thrust',120);sfx('whoosh','wind',2.6);lines(1);const st=sp.position.clone();
  await fxDone(380,k=>{const e=easeIn(k);const p=st.clone().lerp(S.tgt,e);p.y+=Math.sin(e*Math.PI)*1.2;sp.position.copy(p);sp.lookAt(S.tgt);sp.rotateZ(G.t*20);
    for(let i=0;i<4;i++){const a=G.t*30+i*1.6;emit({p:p.clone().add(v(Math.cos(a)*.6,Math.sin(a)*.6,0)),v:v(0,0,0),c:pick(['#ff8a3a','#fff27a','#3fe39a']),s:.3,s1:0,l:.5,i:2.4})}grassWave(p.clone().setY(0),.3)});
  lines(0);rm(sp);sfx('boom','fire',2);sfx('crack','thunder');S.hit(2.6,S.tgt);impact(S.tgt,ELC.fire,3);punch(.6);skyFlash(.8);
  pillar(S.gnd,1.2,14,'#ffffff','#ff6a1a',900);for(let i=0;i<6;i++)bolt(S.gnd.clone().setY(12),S.gnd.clone().add(v(R(-3,3),0,R(-3,3))),'#fff27a',300,.07,.7);
  K().ringAt(S.gnd.clone().setY(.15),'#3fe39a',.5,12,800,'up',.06);gust(1.6,1200);await hitsOver(S,1,500,null,1,'thunder');decal(S.gnd,'crack','#0a0404',9,10,'#ff7a20');await wait(400)}},
// 火水風：プリズムテンペスト ― 虹色の刃が渦を巻いて敵を切り刻む
'fire+water+wind':{run:async(S,H,F)=>{const {rm,add,crescent,impact}=K();const f=S.fused;rm(f);S.fused=null;sfx('whoosh','wind',2);gust(1.4,3000);
  const pal=['#ff4b1f','#ffb02e','#fff27a','#3fe39a','#1f8fff','#7a3aff'];const bs=[];
  for(let i=0;i<12;i++){const b=add(crescent(1,'#ffffff',pal[i%6],.22));b.position.copy(H.handsMid());bs.push(b)}
  let ang=0,hits=0;const C=S.tgt.clone();
  await fxDone(2000,(k,dt)=>{ang+=dt*lerp(3,12,k);const r=k<.25?lerp(0,4,easeOut(k/.25)):lerp(4,.6,easeIn((k-.25)/.75));
    bs.forEach((b,i)=>{const a=ang+i/12*TAU;const tg=v(C.x+Math.cos(a)*r,C.y+Math.sin(a*1.5+i)*1.2,C.z+Math.sin(a)*r);if(k<.25)b.position.lerp(tg,.25);else b.position.copy(tg);b.lookAt(C);b.rotateZ(G.t*8+i);
      emit({p:b.position.clone(),v:v(0,0,0),c:pal[i%6],s:.18,s1:0,l:.35,i:2.4})});
    if(k>.3&&hits<8&&Math.random()<dt*6){hits++;S.hit(.4,C);sfx('hit','wind',.5)}grassWave(S.gnd,.4)});
  bs.forEach(rm);sfx('boom','wind',1.8);S.hit(1.8,C);impact(C,['#ffffff','#fff27a','#7fdcff'],2.6);
  pal.forEach((c,i)=>setTimeout(()=>K().ringAt(C,c,.3,4+i*1.2,600,'cam',.06),i*50));for(let i=0;i<70;i++)emit({p:C.clone(),v:v(R(-1,1),R(-1,1),R(-1,1)).normalize().multiplyScalar(R(4,10)),c:pick(pal),s:R(.1,.25),s1:0,l:R(.5,1),i:2.4,t:'star',d:1.5});await wait(600)}},
// 雷水風：スーパーセル ― 敵の真上に巨大な嵐雲が渦巻き、豪雨と落雷
'thunder+water+wind':{pose:'sky',run:async(S,H,F)=>{const {rm,add,swirlShader}=K();rm(S.fused);S.fused=null;sfx('rumble','thunder',1.6);sfx('whoosh','wind',1.6);skyPulse(1,4000);gust(1.6,4000);
  const cl=new THREE.Mesh(new THREE.CircleGeometry(7,48).rotateX(Math.PI/2),swirlShader('#3a4a6a','#c8d8ff',3));cl.position.copy(S.gnd).setY(6.6);add(cl);
  let acc=0,hits=0,ra=0;
  await fxDone(2400,(k,dt)=>{cl.material.uniforms.t.value=G.t;cl.material.uniforms.a.value=Math.sin(k*Math.PI)*1.2;cl.rotation.y+=dt*1.5;
    for(let i=0;i<3;i++)emit({p:S.gnd.clone().add(v(R(-6,6),6.4,R(-6,6))),v:v(R(-.5,.5),R(-1,0),R(-.5,.5)),c:'#2a3048',s:R(1.5,2.5),s1:R(3,4),l:R(1,1.6),t:'smoke',a:.5,d:.5});
    for(let i=0;i<10;i++)emit({p:S.gnd.clone().add(v(R(-5,5),R(3,6.3),R(-5,5))),v:v(R(-1,1),-16,R(-1,1)),c:'#bfe8ff',s:.05,s1:.05,l:.5,i:1.8,d:0});
    acc+=dt;if(k>.15&&acc>.18){acc=0;const p=Math.random()<.5?S.tgt.clone():S.gnd.clone().add(v(R(-5,5),0,R(-4,4)));bolt(p.clone().setY(6.5),p,pick(['#ffffff','#fff27a']),160,.08,.7);skyFlash(.6);sfx('crack','thunder');light(p.clone().setY(1),'#d8e8ff',25,10,120);
      if(p.distanceTo(S.tgt)<.1&&hits<7){hits++;S.hit(.5,S.tgt)}else decal(p,'crack','#141820',2,6,'#bfe8ff')}grassWave(S.gnd,.5)});
  rm(cl);sfx('boom','thunder',2);bolt(S.tgt.clone().setY(14),S.tgt,'#ffffff',360,.2,.4);S.hit(2,S.tgt);K().impact(S.tgt,ELC.thunder,3);punch(.5);skyFlash(1);nova(S.gnd.clone().setY(.5),'#bfe8ff','#ffffff',5,700);
  decal(S.gnd,'blot','#0a1a2a',12,9);await wait(500)}},
};
