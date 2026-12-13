// オリジナル魔法の演出：攻撃方法ごとの動き。色と粒は選んだ属性から作る
import {THREE,R,pick,TAU,lerp,clamp,easeOut,easeIn,easeIO,easeBack,wait,addFx,fxDone,onUpdate,emit,burst,light,flash,shake,punch,aberr,G,fast,glowMat,fresnelMat,toon,outline,col} from './engine.js';
import {FOE_POS,decal,grassWave,skyPulse,gust,rockGeo} from './world.js';
import {sfx} from './audio.js';
import {ELC,bolt,elDust,FXK} from './spells.js';
const V3=THREE.Vector3;const v=(x,y,z)=>new V3(x,y,z);
const K=()=>FXK;// 部品は spells.js から（循環参照なので実行時に取り出す）

// ---------- 部品 ----------
const els=S=>S.c3?[S.a,S.b,S.c3]:[S.a,S.b];
const cs=S=>[S.ca[0],S.mix,S.cb[1],S.cc?S.cc[1]:S.ca[2]];
function trail(S,p,n=1,s=1){for(const e of els(S))elDust(e,p,n,s)}
const hasEarth=S=>els(S).includes('earth');
// 弾：土が入っていれば岩、ほかは光の球
function proj(S,r){const {add,mkOrb,spr}=K();
  if(hasEarth(S)){const g=new THREE.Group();const other=els(S).find(e=>e!=='earth')||'earth';
    const rk=new THREE.Mesh(rockGeo(r,1),new THREE.MeshToonMaterial({color:'#6a4a2a',emissive:ELC[other][2],emissiveIntensity:other==='earth'?.15:.45}));outline(rk,.02+r*.02);g.add(rk);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(r*1.35,18,12),fresnelMat(S.mix,1.4,2.6)));g.add(spr(S.mix,r*4,1.2));g.userData.spin=rk;return add(g)}
  return mkOrb(S.mix,r,S.ca[0])}
function hitFx(S,p,pw=1,soft){K().impact(p,cs(S),pw,{soft});for(const e of els(S))elDust(e,p,Math.round(8*pw)+4,1.2+pw*.5)}
const mid=H=>H.handsMid().add(v(0,.02,.2));
const jit=(p,a=.6)=>p.clone().add(v(R(-a,a),R(-a*.8,a),R(-.3,.3)));
// 弾を飛ばして当てる
async function shoot(S,o,from,to,ms,{arc=0,ease=easeIn,tr=1,spin=true}={}){const {fly,rm}=K();
  await fly(o,from,to,ms,{arc,ease,each:p=>{trail(S,p,tr,.8);if(spin&&o.userData.spin){o.userData.spin.rotation.x+=.2;o.userData.spin.rotation.z+=.13}}});rm(o)}
// 2次ベジェで飛ばす（追尾弾）
function curve(o,p0,c,p2,ms,each){return fxDone(ms,k=>{const e=easeIn(k)*.6+k*.4;const a=1-e;o.position.set(a*a*p0.x+2*a*e*c.x+e*e*p2.x,a*a*p0.y+2*a*e*c.y+e*e*p2.y,a*a*p0.z+2*a*e*c.z+e*e*p2.z);each&&each(o.position)})}
// 竜巻
function twister(S,p,ms,each){const {add,rm,swirlShader}=K();const tw=new THREE.Group();tw.position.copy(p);add(tw);const sh=[];const C=cs(S);
  [[1,2.3,6.5,C[1],C[2],5],[1.4,3,7,C[2],C[3],-3.5],[.6,1.5,6,C[0],C[1],7]].forEach(([a,b,h,c1,c2,sp])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(b,a,h,32,8,true).translate(0,h/2,0),swirlShader(c1,c2,sp));tw.add(m);sh.push([m,sp])});
  return fxDone(ms,(k,dt)=>{const g=k<.12?k/.12:k>.85?(1-k)/.15:1;tw.scale.set(g,lerp(.3,1,Math.min(1,k*4)),g);sh.forEach(([m,sp])=>{m.material.uniforms.t.value=G.t;m.material.uniforms.a.value=g*.6;m.rotation.y+=dt*sp});
    for(let i=0;i<2;i++){const y=R(0,6),r=lerp(.8,2.6,y/6),a=R(0,TAU);emit({p:v(p.x+Math.cos(a)*r,y,p.z+Math.sin(a)*r),v:v(0,R(1,3),0),c:pick(C),s:R(.12,.3),s1:0,l:R(.4,.8),i:2.2,d:.5,orb:{x:p.x,z:p.z,w:6}})}each&&each(k,dt)},{end:()=>rm(tw)})}
// 槍
function spear(S,len=3.2,r=.16){const {add,spr}=K();const g=new THREE.Group();
  const tip=new THREE.Mesh(new THREE.ConeGeometry(r,len,10).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:col(S.ca[0],2)}));g.add(tip);
  g.add(new THREE.Mesh(new THREE.ConeGeometry(r*2.2,len*1.1,12).rotateX(Math.PI/2),fresnelMat(S.mix,1.3,2.8)));
  for(let i=0;i<3;i++){const rg=new THREE.Mesh(new THREE.TorusGeometry(r*2.4-i*.06,.02,6,24),glowMat(col(i%2?S.cb[1]:S.ca[1],2)));rg.position.z=-len*.15-i*.35;g.add(rg)}
  g.add(spr(S.mix,1.4,1.3));return add(g)}

// ---------- 攻撃方法ごとの演出（S.hit を S.N 回呼ぶ） ----------
export const CUSTOM_FX={
  // 単発の魔弾
  shot:{pose:'thrust',run:async(S,H,F)=>{const {rm,setOrbR}=K();const f=S.fused;sfx('charge',S.a);
    await fxDone(240,k=>{setOrbR(f,lerp(.24,.42,easeOut(k)));trail(S,f.position,2,1)});rm(f);S.fused=null;
    const o=proj(S,.42);sfx('shot',S.a);sfx('whoosh',S.b,1.2);await shoot(S,o,S.from,S.tgt,330,{tr:3});
    sfx('boom',S.a,1);S.hit(1.6);hitFx(S,S.tgt,1.8);flash(S.mix,.3);K().ringAt(S.tgt,S.mix,.3,3.2,500);await wait(350)}},
  // 小さな弾を次々と
  rapid:{pose:'thrust',run:async(S,H,F)=>{K().rm(S.fused);S.fused=null;const ps=[];
    for(let i=0;i<S.N;i++){const st=H.palm(i%2?'R':'L').add(v(0,.05,.25));const o=proj(S,.13);o.position.copy(st);sfx('shot',i%2?S.b:S.a,.6);
      ps.push(shoot(S,o,st,jit(S.tgt,.7),210,{ease:k=>k,tr:1}).then(()=>{const q=jit(S.tgt,.5);S.hit(.45,q);hitFx(S,q,.5,true);sfx('hit',S.a,.5)}));await wait(95)}
    await Promise.all(ps);shake(10);await wait(300)}},
  // 極太の光線
  beam:{pose:'thrust',run:async(S,H,F)=>{const {rm,beam,killBeam,mcircle}=K();const f=S.fused;sfx('charge',S.b);
    const mc=mcircle(S.from.clone().add(v(0,0,.35)),S.ca[1],S.cb[1],.9,{normal:v(0,0,1),spin:3,seed:6});
    await fxDone(380,k=>{K().setOrbR(f,lerp(.24,.5,easeOut(k)));trail(S,f.position,2,1)});
    sfx('beam',S.a);flash(S.mix,.35);const b=beam(S.from,S.tgt,.42,S.ca[0],S.cb[1]);const b2=beam(S.from,S.tgt,.75,S.mix,S.cb[2]);b2.material.uniforms.a.value=.45;
    let acc=0,n=0;const dt0=1.1/S.N;
    await fxDone(1150,(k,dt)=>{const s=k<.1?easeOut(k/.1):1;b.scale.x=b.scale.y=s;b2.scale.x=b2.scale.y=s*(1+Math.sin(G.t*30)*.08);acc+=dt;
      if(acc>dt0&&n<S.N){acc=0;n++;S.hit(.6);sfx('hit',S.b,.5)}trail(S,S.tgt.clone().add(v(R(-.6,.6),R(-.6,.6),-.3)),2,1.4);shake(5);if(Math.random()<.3)light(S.tgt,S.mix,30,10,120)});
    killBeam(b);killBeam(b2);rm(f);S.fused=null;mc.userData.kill(300);hitFx(S,S.tgt,1.4);await wait(300)}},
  // 扇状にばらまく（必中）
  scatter:{pose:'thrust',run:async(S,H,F)=>{K().rm(S.fused);S.fused=null;sfx('boom',S.a,.6);K().ringAt(S.from,S.mix,.1,1.6,350);const ps=[];
    for(let i=0;i<S.N;i++){const k=S.N>1?i/(S.N-1)-.5:0;const o=proj(S,.17);const st=S.from.clone();o.position.copy(st);const dst=S.tgt.clone().add(v(k*2.2,R(-.6,.9),R(-.2,.2)));
      ps.push(shoot(S,o,st,dst,300+Math.abs(k)*120,{arc:R(-.4,.8),ease:easeOut,tr:1}).then(()=>{S.hit(.55,dst);hitFx(S,dst,.6,true);sfx('hit',S.b,.5)}));await wait(25)}
    sfx('whoosh',S.b,1.3);await Promise.all(ps);shake(14);await wait(320)}},
  // 弧を描いて追いかける（必中）
  homing:{pose:'raise',run:async(S,H,F)=>{const {rm,setOrbR}=K();rm(S.fused);S.fused=null;const os=[];
    for(let i=0;i<S.N;i++){const a=i/S.N*TAU;const p=v(Math.cos(a)*1.1,1.9+Math.sin(a)*.5,.3+Math.sin(a)*.4);const o=proj(S,.2);o.position.copy(p);o.scale.setScalar(.01);os.push(o);
      addFx(220,k=>o.scale.setScalar(Math.max(.01,easeBack(k))));sfx('ignite',els(S)[i%els(S).length],.6);await wait(70)}
    await wait(250);const ps=[];
    for(let i=0;i<S.N;i++){const o=os[i];const p0=o.position.clone();const side=i%2?1:-1;const c=v(side*R(3,5),R(4,7),R(3,6));const dst=jit(S.tgt,.5);
      ps.push(curve(o,p0,c,dst,620,p=>trail(S,p,1,.7)).then(()=>{rm(o);S.hit(.6,dst);hitFx(S,dst,.7,true);sfx('hit',S.a,.6)}));sfx('whoosh',S.a,.8);await wait(120)}
    await Promise.all(ps);await wait(300)}},
  // 巨大な拳で殴る
  strike:{pose:'slam',run:async(S,H,F)=>{const {rm,add,fistMesh,mcircle,fly}=K();rm(S.fused);S.fused=null;
    const st=v(0,1.6,1.2);const mc=mcircle(st.clone().add(v(0,0,-.3)),S.ca[1],S.cb[1],1.6,{normal:v(0,0,1),spin:2,seed:9});
    const fist=fistMesh(hasEarth(S)?'#8a6a42':ELC[S.a][2],1.5);fist.rotation.x=-Math.PI/2;const sh=new THREE.Mesh(new THREE.SphereGeometry(1.35,20,14),fresnelMat(S.mix,1.3,2.6));fist.add(sh);fist.position.copy(st);fist.scale.setScalar(.01);add(fist);
    sfx('charge',S.a);await fxDone(300,k=>{fist.scale.setScalar(1.5*easeBack(k));trail(S,fist.position,2,1.5)});
    sfx('whoosh',S.b,1.5);await fly(fist,st,S.front.clone().add(v(0,0,-.6)),230,{ease:easeIn,each:p=>trail(S,p,4,2)});
    sfx('boom',S.a,1.3);S.hit(2);hitFx(S,S.tgt,2.2);punch(.5);aberr(.8);flash('#ffffff',.4);K().ringAt(S.front,S.mix,.5,4,450);
    F.inner.position.z-=.6;await fxDone(260,k=>{fist.position.z-=.04;fist.scale.setScalar(1.5*(1-k))});rm(fist);mc.userData.kill(300);await wait(300)}},
  // 三日月の刃
  slash:{pose:'thrust',run:async(S,H,F)=>{const {rm,add,crescent,fly}=K();rm(S.fused);S.fused=null;const ps=[];
    for(let i=0;i<S.N;i++){const s=i%2?-1:1;const b=add(crescent(2.3,S.ca[0],S.cb[1],.2));const st=v(s*1.6,1.7,1.2);b.position.copy(st);b.lookAt(st.clone().add(v(0,0,1)));b.rotateZ(s*(.7+i*.15));
      sfx('whoosh',i%2?S.b:S.a,1.6);
      ps.push(fly(b,st,S.tgt.clone().add(v(-s*.2,0,0)),260,{ease:easeIn,each:p=>{b.rotateZ(.04*s);trail(S,p.clone().add(v(R(-1,1),R(-1,1),0)),1,.8)}}).then(()=>{
        S.hit(1);hitFx(S,S.tgt,.9,true);const sl=add(new THREE.Mesh(new THREE.PlaneGeometry(4.4,.14),glowMat(col('#ffffff',3))));sl.position.copy(S.tgt).add(v(0,0,-1));sl.rotation.z=s*(.7+i*.15)+Math.PI/2;
        addFx(260,k=>{sl.scale.set(1+k*.5,1-k,1);sl.material.opacity=1-k},{end:()=>rm(sl)});addFx(200,k=>{b.scale.setScalar(1+k*.6);b.material.uniforms.a.value=1-k},{end:()=>rm(b)})}));
      await wait(170)}
    await Promise.all(ps);await wait(380)}},
  // 魔力の槍で貫く（守り無視）
  pierce:{pose:'thrust',run:async(S,H,F)=>{const {rm,fly}=K();rm(S.fused);S.fused=null;const sp=spear(S);const st=S.from.clone().add(v(0,.1,.4));sp.position.copy(st);sp.lookAt(S.tgt);sp.scale.setScalar(.01);
    sfx('charge',S.a);await fxDone(320,k=>{sp.scale.setScalar(easeBack(k));sp.position.z=st.z-k*.4;trail(S,sp.position,2,.8)});
    sfx('whoosh',S.b,2);let hit=false;const end=S.tgt.clone().add(v(0,0,4));
    await fly(sp,sp.position.clone(),end,240,{ease:easeIn,each:p=>{K().ringAt(p.clone(),S.mix,.2,.8,200,v(0,0,1));trail(S,p,2,.8);
      if(!hit&&p.z>=S.tgt.z-.5){hit=true;S.hit(1.7);hitFx(S,S.tgt,1.8);flash(S.mix,.35);punch(.4);sfx('crack',S.a,1.2)}}});
    rm(sp);if(!hit)S.hit(1.7);await wait(450)}},
  // 魔力の拳で連打
  combo:{pose:'guard',run:async(S,H,F)=>{const {rm,add,fistMesh,fly}=K();rm(S.fused);S.fused=null;const ps=[];
    for(let i=0;i<S.N;i++){const s=i%2?-1:1;const last=i===S.N-1;const fs=fistMesh(hasEarth(S)?'#8a6a42':ELC[els(S)[i%els(S).length]][2],last?.9:.55);fs.rotation.x=-Math.PI/2;
      fs.add(new THREE.Mesh(new THREE.SphereGeometry(.85,16,10),fresnelMat(S.mix,1.4,2.4)));add(fs);const st=v(s*.7,1.5+R(-.2,.3),1);fs.position.copy(st);const dst=jit(S.front.clone().add(v(0,0,-.4)),.5);
      H.pose(i%2?'thrust':'slam',90);sfx('whoosh',S.a,1.8);
      ps.push(fly(fs,st,dst,last?220:150,{ease:easeIn,each:p=>trail(S,p,2,1)}).then(()=>{rm(fs);S.hit(last?1.4:.5,dst);hitFx(S,dst,last?1.8:.6,!last);sfx(last?'boom':'hit',S.a,last?1.1:.6);if(last){punch(.4);flash(S.mix,.3)}}));
      await wait(last?200:115)}
    await Promise.all(ps);await wait(380)}},
  // 目の前で大爆発
  explode:{pose:'thrust',run:async(S,H,F)=>{const {rm,add,setOrbR,fly}=K();const f=S.fused;const dst=S.front.clone().add(v(0,.2,-1.4));
    sfx('whoosh',S.a);await fly(f,f.position.clone(),dst,420,{arc:.6,ease:easeIO,each:p=>trail(S,p,2,1)});
    sfx('charge',S.b);await fxDone(380,k=>{setOrbR(f,lerp(.24,.9,easeIn(k)));f.position.x=dst.x+Math.sin(k*80)*.05*k;trail(S,f.position,3,1.6);if(Math.random()<.3)light(f.position,S.mix,20*k,8,120)});
    rm(f);S.fused=null;sfx('boom',S.a,1.6);S.hit(2.2);flash('#ffffff',.6);hitFx(S,dst,2.8);punch(.6);
    const ex=add(new THREE.Mesh(new THREE.SphereGeometry(1,32,20),fresnelMat(S.mix,1.2,3)));ex.position.copy(dst);const ex2=add(new THREE.Mesh(new THREE.SphereGeometry(1,24,16),glowMat(col(S.ca[0],1.6),{opacity:.6})));ex2.position.copy(dst);
    addFx(950,k=>{const e=easeOut(k);ex.scale.setScalar(.4+e*5);ex2.scale.setScalar(.3+e*3);ex.material.uniforms.a.value=1-k;ex2.material.opacity=.6*(1-k)},{end:()=>{rm(ex);rm(ex2)}});
    K().ringAt(S.gnd.clone().setY(.1),S.mix,.5,8,700,'up',.18);grassWave(S.gnd,.8);
    for(let i=0;i<18;i++)emit({p:dst.clone(),v:v(R(-2,2),R(1,3),R(-2,2)),c:'#2a2424',s:R(.8,1.4),s1:3,l:R(1.4,2.2),t:'smoke',a:.5,d:1.5});
    decal(S.gnd,'blot','#140c0a',4.5,7,S.ca[2]);await wait(550)}},
  // 空から巨大な塊を落とす
  fall:{pose:'sky',run:async(S,H,F)=>{const {rm,mcircle}=K();rm(S.fused);S.fused=null;sfx('rumble',S.a);skyPulse(.6,2600);
    const top=S.gnd.clone().setY(F.h+7);const mc=mcircle(top,S.ca[1],S.cb[1],4,{normal:v(0,-1,0),spin:.8,seed:11,i:1.3});await wait(450);
    const o=proj(S,1.1);const st=top.clone().add(v(-2,3,3));o.position.copy(st);o.scale.setScalar(.01);await fxDone(260,k=>o.scale.setScalar(easeBack(k)));
    sfx('whoosh',S.a,2);await shoot(S,o,st,S.gnd.clone().setY(1.1),720,{tr:5});mc.userData.kill(400);
    sfx('boom',S.a,1.6);S.hit(2.5);flash('#ffffff',.7);hitFx(S,S.gnd.clone().setY(1),3);punch(.6);shake(30);
    K().ringAt(S.gnd.clone().setY(.1),S.mix,.5,9,800,'up',.2);grassWave(S.gnd,1);decal(S.gnd,'blot','#140c0a',5.5,8,S.ca[2]);
    for(let i=0;i<24;i++)emit({p:S.gnd.clone().setY(.5),v:v(R(-3,3),R(1,4),R(-3,3)),c:'#2a2420',s:R(.9,1.6),s1:3.5,l:R(1.5,2.5),t:'smoke',a:.55,d:1.5});await wait(600)}},
  // 足元から突き上げる
  erupt:{pose:'slam',run:async(S,H,F)=>{const {rm,mcircle,beam,killBeam}=K();rm(S.fused);S.fused=null;
    const mc=mcircle(S.gnd.clone().setY(.07),S.ca[1],S.cb[1],2.8,{seed:4,spin:-1.4,i:1.4});sfx('rumble',S.a);shake(10);
    for(let i=0;i<30;i++){const a=R(0,TAU),r=R(0,2.4);emit({p:v(S.gnd.x+Math.cos(a)*r,.1,S.gnd.z+Math.sin(a)*r),v:v(0,R(.5,2),0),c:pick(cs(S)),s:R(.1,.25),s1:0,l:R(.4,.8),i:2})}
    await wait(380);
    for(let i=0;i<S.N;i++){const last=i===S.N-1;const p=last?S.gnd.clone():S.gnd.clone().add(v(R(-1.2,1.2),0,R(-1,1)));const b=beam(p.clone().setY(0),p.clone().setY(F.h+2.5),last?.9:.55,S.ca[0],S.cb[1]);b.material.uniforms.sp.value=-10;
      sfx('boom',els(S)[i%els(S).length],last?1.3:.8);S.hit(last?1.4:.7,p.clone().setY(S.tgt.y));hitFx(S,p.clone().setY(.6),last?1.6:.8,!last);
      F.inner.position.y=Math.max(F.inner.position.y,last?1.2:.5);addFx(350,k=>{b.scale.x=b.scale.y=k<.2?easeOut(k/.2):1},{end:()=>killBeam(b,250)});await wait(last?100:230)}
    await fxDone(400,k=>{F.inner.position.y*=.85});mc.userData.kill(400);decal(S.gnd,'blot','#140c0a',3.5,6,S.ca[2]);await wait(300)}},
  // 渦に巻き込む（必中）
  vortex:{run:async(S,H,F)=>{const {rm,fly}=K();const f=S.fused;await fly(f,f.position.clone(),S.gnd.clone().setY(.4),300,{ease:easeIn,each:p=>trail(S,p,2,1)});rm(f);S.fused=null;
    sfx('whoosh',S.b,1.6);sfx('charge',S.a);gust(1.2,1900);let acc=0,n=0;const step=1.4/S.N;
    await twister(S,S.gnd.clone(),1750,(k,dt)=>{acc+=dt;if(acc>step&&n<S.N){acc=0;n++;S.hit(.5,jit(S.tgt,.6));sfx('hit',S.a,.5);light(S.tgt,S.mix,22,10,180)}F.inner.rotation.y+=dt*6*Math.sin(k*Math.PI);grassWave(S.gnd,.5)});
    F.inner.rotation.y=0;burst(S.tgt,cs(S),40,6,{s:.25});await wait(250)}},
  // 頭上から降りそそぐ
  rain:{pose:'sky',run:async(S,H,F)=>{const {rm,mcircle}=K();rm(S.fused);S.fused=null;
    const top=S.gnd.clone().setY(F.h+5);const mc=mcircle(top,S.ca[1],S.cb[1],3.4,{normal:v(0,-1,0),spin:-1,seed:5,i:1.3});sfx('charge',S.a);await wait(420);const ps=[];
    for(let i=0;i<S.N;i++){const a=R(0,TAU),r=R(.3,2.6);const st=top.clone().add(v(Math.cos(a)*r,R(-.3,.4),Math.sin(a)*r));const dst=S.gnd.clone().add(v(R(-1,1),clamp(R(.6,S.tgt.y*1.3),.4,S.tgt.y*1.3),R(-.7,.7)));
      const o=proj(S,.2);o.position.copy(st);
      ps.push(shoot(S,o,st,dst,230,{tr:1}).then(()=>{S.hit(.5,dst);hitFx(S,dst,.55,true);sfx('hit',els(S)[i%els(S).length],.5);shake(6)}));await wait(85)}
    await Promise.all(ps);mc.userData.kill(500);decal(S.gnd,'blot',S.ca[3]||'#222',4,6,S.mix);await wait(350)}}
};
