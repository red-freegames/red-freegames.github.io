// 魔法の演出：両手に属性 → 手を合わせて錬成 → 放つ。15種の専用モーションと、敵の行動の演出
import {SP3_FX} from './spells3.js';
import {CUSTOM_FX} from './spellsC.js';
import {THREE,scene,camera,R,pick,TAU,lerp,clamp,easeOut,easeIn,easeIO,easeBack,wait,addFx,fxDone,onUpdate,emit,burst,light,flash,shake,punch,aberr,lines,bars,camTo,camSet,cam,slowmo,stop,banner,chant,G,fast,glowMat,fresnelMat,toon,outline,TEX,runeTex,col} from './engine.js';
import {W,FOE_POS,react,decal,debris,grassWave,skyPulse,skyFlash,gust,setWeather,WEATHER,rockGeo} from './world.js';
import {sfx} from './audio.js';
const V3=THREE.Vector3;const v=(x,y,z)=>new V3(x,y,z);
export const ELC={fire:['#fff4c2','#ffb02e','#ff4b1f','#7a1400'],water:['#effcff','#7fdcff','#1f8fff','#0a3a8a'],wind:['#f4fff8','#b8ffd8','#3fe39a','#14704a'],earth:['#fff0d2','#e2b276','#9a6a32','#4a3016'],thunder:['#ffffff','#fff27a','#ffd000','#806000']};
const ELN={fire:'炎',water:'水',wind:'風',earth:'大地',thunder:'雷'};
export const A={hero:null,foe:null};

// ---------- カメラ ----------
export const CAMS={def:[v(2.1,2.35,-4.3),v(-.5,1.7,9),50]};
export function camDefault(ms=700){const c=CAMS.def;return camTo(c[0],c[1],ms,{fov:c[2]})}

// ---------- 部品 ----------
const objs=new Set();
function add(o){scene.add(o);objs.add(o);return o}
function rm(o){if(!o)return;scene.remove(o);objs.delete(o);o.traverse(x=>{if(x.geometry&&!x.geometry.userData.shared)x.geometry.dispose();if(x.material&&!x.material.userData?.shared)x.material.dispose?.()})}
export function clearFx(){for(const o of [...objs])rm(o)}
function spr(c,s,i=2){const o=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:col(c,i),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));o.scale.setScalar(s);return o}
function mkOrb(c,r,c2){const g=new THREE.Group();const core=new THREE.Mesh(new THREE.SphereGeometry(r*.5,20,14),new THREE.MeshBasicMaterial({color:col(c2||'#ffffff',2.4)}));const sh=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),fresnelMat(c,1.6,3.2));const gl=spr(c,r*5,1.5);g.add(core,sh,gl);g.userData.r=r;return add(g)}
function setOrbR(o,r){o.scale.setScalar(r/o.userData.r)}
// 追従：fn() の位置に毎フレーム置く
function follow(o,fn){const off=onUpdate(()=>{o.position.copy(fn())});return ()=>off()}
function ringMesh(c,w=.12,seg=64){return new THREE.Mesh(new THREE.RingGeometry(1-w,1,seg),glowMat(col(c,2.5),{side:THREE.DoubleSide}))}
// 輪が広がる（face: 'cam' | 'up' | V3法線）
function ringAt(p,c,r0,r1,ms,face='cam',w=.12){if(fast())return;const m=add(ringMesh(c,w));m.position.copy(p);
  if(face==='up')m.rotation.x=-Math.PI/2;else if(face instanceof V3)m.lookAt(p.clone().add(face));
  addFx(ms,k=>{if(face==='cam')m.quaternion.copy(camera.quaternion);m.scale.setScalar(lerp(r0,r1,easeOut(k)));m.material.opacity=1-k},{end:()=>rm(m)})}
// 魔法陣
function mcircle(p,c1,c2,r,o={}){const m=add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),glowMat('#ffffff',{map:runeTex(c1,c2,o.seed||1),opacity:0,side:THREE.DoubleSide})));m.material.color.set('#ffffff').multiplyScalar(o.i||1.8);
  m.position.copy(p);if(o.normal)m.lookAt(p.clone().add(o.normal));else m.rotation.x=-Math.PI/2;m.userData={r,spin:o.spin??1,a:1};m.scale.setScalar(.01);
  const off=onUpdate(dt=>{m.rotateZ(dt*m.userData.spin)});
  addFx(o.in||400,k=>{m.scale.setScalar(r*easeBack(k));m.material.opacity=k*m.userData.a});
  m.userData.kill=(ms=400)=>{addFx(ms,k=>{m.material.opacity=(1-k)*m.userData.a;m.scale.setScalar(r*(1+k*.3))},{end:()=>{off();rm(m)}})};
  return m}
// 稲妻（曲がりくねった光の管）
function boltGeo(a,b,dev,th){const n=14,pts=[];const d=b.clone().sub(a);const len=d.length();const s1=new V3(-d.z,0,d.x).normalize(),s2=new V3().crossVectors(d,s1).normalize();
  for(let i=0;i<=n;i++){const k=i/n;const p=a.clone().lerp(b,k);if(i>0&&i<n){const e=Math.sin(k*Math.PI)*dev*len*.12;p.addScaledVector(s1,R(-e,e)).addScaledVector(s2,R(-e,e))}pts.push(p)}
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,false,'catmullrom',.1),n*2,th,4,false)}
export function bolt(a,b,c='#fff27a',ms=260,th=.05,dev=1){if(fast())return;const m=add(new THREE.Mesh(boltGeo(a,b,dev,th),glowMat(col(c,3.2))));const core=add(new THREE.Mesh(boltGeo(a,b,dev*.1,th*.4),glowMat(col('#ffffff',3))));let acc=0;
  addFx(ms,(k,dt)=>{acc+=dt;if(acc>.05){acc=0;m.geometry.dispose();m.geometry=boltGeo(a,b,dev,th);core.geometry.dispose();core.geometry=boltGeo(a,b,dev*.15,th*.4)}m.material.opacity=core.material.opacity=k>.6?(1-k)/.4:1},{end:()=>{rm(m);rm(core)}})}
// 光の柱・ビーム
const beamShader=(c1,c2)=>new THREE.ShaderMaterial({uniforms:{t:{value:0},a:{value:1},c1:{value:col(c1,1)},c2:{value:col(c2,1)},sp:{value:6}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:`varying vec2 vU;varying vec3 vN;varying vec3 vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float t,a,sp;uniform vec3 c1,c2;varying vec2 vU;varying vec3 vN;varying vec3 vV;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float e=abs(dot(vN,vV));float core=pow(e,2.5);float fl=n(vec2(vU.x*8.,vU.y*20.-t*sp))*.6+n(vec2(vU.x*17.,vU.y*45.-t*sp*1.7))*.4;vec3 c=mix(c2,c1,core)*(1.2+fl*1.4)+vec3(1.)*pow(core,6.)*1.5;gl_FragColor=vec4(c*a*(.35+core)*.62,1.);}`});
function beam(from,to,r,c1,c2,o={}){const len=from.distanceTo(to);const g=new THREE.CylinderGeometry(r*(o.taper??1),r,len,20,1,true);g.rotateX(Math.PI/2);g.translate(0,0,len/2);const m=add(new THREE.Mesh(g,beamShader(c1,c2)));m.position.copy(from);m.lookAt(to);const off=onUpdate(()=>{m.material.uniforms.t.value=G.t});m.userData.off=off;return m}
function killBeam(m,ms=250){addFx(ms,k=>{m.material.uniforms.a.value=1-k;m.scale.x=m.scale.y=1-k*.7},{end:()=>{m.userData.off();rm(m)}})}
// 三日月の刃
function crescent(r,c1,c2,th=.35){const g=new THREE.RingGeometry(r*(1-th),r,48,1,-Math.PI*.5,Math.PI);const m=new THREE.ShaderMaterial({uniforms:{c1:{value:col(c1,2)},c2:{value:col(c2,2.5)},a:{value:1},r:{value:r},th:{value:th}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 c1,c2;uniform float a,r,th;varying vec3 vP;void main(){float ang=atan(vP.y,vP.x);float k=clamp(ang/3.14159+.5,0.,1.);float prof=sin(k*3.14159);float rad=(length(vP.xy)/r-(1.-th))/th;float edge=smoothstep(0.,.25,rad)*smoothstep(1.,.55,rad);float w=step(1.-prof,rad*1.1+.05);
    gl_FragColor=vec4(mix(c2,c1,rad)*prof*prof*a*(.4+edge),1.);}`});return new THREE.Mesh(g,m)}
// 竜巻
const swirlShader=(c1,c2,sp)=>new THREE.ShaderMaterial({uniforms:{t:{value:0},a:{value:0},c1:{value:col(c1,1.6)},c2:{value:col(c2,1.6)},sp:{value:sp}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float t,a,sp;uniform vec3 c1,c2;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float s=n(vec2(vU.x*7.+vU.y*5.-t*sp,vU.y*3.))*.7+n(vec2(vU.x*15.+vU.y*9.-t*sp*1.6,vU.y*7.))*.5;float v=smoothstep(.45,1.,s)*smoothstep(0.,.15,vU.y)*smoothstep(1.,.75,vU.y);gl_FragColor=vec4(mix(c1,c2,vU.y)*v*a,1.);}`});
// 岩の拳
function fistMesh(c,sc=1){const g=new THREE.Group();const m=toon(c);const palm=new THREE.Mesh(rockGeo(.5,1),m);palm.scale.set(1,.9,1.1);g.add(outline(palm,.03));
  for(let i=0;i<4;i++){const f=new THREE.Mesh(rockGeo(.2,0),m);f.position.set((i-1.5)*.24,.35,.38);f.scale.set(1,1.3,1.1);g.add(outline(f,.02))}
  const th=new THREE.Mesh(rockGeo(.2,0),m);th.position.set(.45,0,.3);g.add(outline(th,.02));g.scale.setScalar(sc);g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
// 属性ごとの粒
export function elDust(el,p,n=1,s=1,vel){if(fast())return;const C=ELC[el];for(let i=0;i<n;i++){const q=p.clone().add(v(R(-.15,.15),R(-.15,.15),R(-.15,.15)).multiplyScalar(s));const bv=vel||v(0,0,0);
  if(el==='fire'){emit({p:q,v:v(R(-.5,.5),R(1,2.5),R(-.5,.5)).multiplyScalar(s).add(bv),c:pick(C.slice(0,3)),s:R(.15,.35)*s,s1:0,l:R(.35,.7),i:2.6,d:1});if(Math.random()<.15)emit({p:q,v:v(0,R(.5,1.5),0),c:'#3a2a2a',s:.3*s,s1:.8*s,l:1,t:'smoke',a:.4})}
  else if(el==='water'){emit({p:q,v:v(R(-2,2),R(0,3),R(-2,2)).multiplyScalar(s).add(bv),c:pick(C.slice(0,3)),s:R(.06,.14)*s,s1:.04,l:R(.4,.8),g:9,i:2,d:.5});if(Math.random()<.2)emit({p:q,v:v(0,.3,0),c:'#c8e8ff',s:.3*s,s1:.9*s,l:.8,t:'smoke',a:.3})}
  else if(el==='wind'){const a=R(0,TAU);emit({p:q,v:v(Math.cos(a)*3,R(-.5,1.5),Math.sin(a)*3).multiplyScalar(s).add(bv),c:pick(C.slice(0,3)),s:R(.05,.12)*s,s1:.02,l:R(.3,.6),i:2,d:2,t:Math.random()<.4?'star':undefined})}
  else if(el==='earth'){emit({p:q,v:v(R(-1.5,1.5),R(0,3),R(-1.5,1.5)).multiplyScalar(s).add(bv),c:pick(C.slice(1,4)),s:R(.08,.16)*s,s1:.06,l:R(.5,.9),g:8,i:1.4,d:.5});if(Math.random()<.25)emit({p:q,v:v(R(-.5,.5),.5,R(-.5,.5)),c:'#8a6a4a',s:.35*s,s1:1*s,l:1,t:'smoke',a:.45})}
  else if(el==='thunder'){emit({p:q,v:v(R(-3,3),R(-3,3),R(-3,3)).multiplyScalar(s).add(bv),c:pick(C.slice(0,3)),s:R(.08,.2)*s,s1:0,l:R(.1,.3),i:3.5,d:3,t:'star'})}}}
function impact(p,cs,pw=1,o={}){if(fast())return;light(p,cs[1],40*pw,14,400);burst(p,[cs[0],cs[1],cs[2]],Math.round(30*pw),6*pw,{s:.22});ringAt(p,cs[1],.2,2.2*pw,380);if(!o.soft){stop(50*Math.min(pw,2));shake(8+pw*10);aberr(.35*pw)}}
const mixC=(a,b,k=.5)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),k).getHexString();
function fly(o,from,to,ms,{arc=0,ease=easeIn,each}={}){return fxDone(ms,(k,dt)=>{const e=ease(k);o.position.lerpVectors(from,to,e);o.position.y+=Math.sin(e*Math.PI)*arc;each&&each(o.position,k,dt)})}

export const FXK={add,rm,spr,mkOrb,setOrbR,ringAt,mcircle,beam,killBeam,crescent,swirlShader,fistMesh,impact,fly};

// ================= 唱える =================
export async function castSpell(parts,onHit,o={}){
  const H=A.hero,F=A.foe;const els=parts.map(p=>p.e);const a=els[0],b=els[1]||els[0],c3=els[2]||null;
  const key=[a,b].sort().join('+');const N=Math.max(1,o.hits||1);let n=0;
  const S={a,b,c3,ca:ELC[a],cb:ELC[b],cc:c3?ELC[c3]:null,N,tier:o.tier||1,
    tgt:F.center(),top:F.top(),gnd:FOE_POS.clone(),front:F.front(),
    mix:mixC(ELC[a][1],ELC[b][1]),
    hit(p=1,pos){if(n>=N)return;n++;const q=(pos||S.tgt).clone();onHit(n,N,p,q);F.hit(p);if(c3)elDust(c3,q,10,1.4);
      if(n===N&&!fast()){react(S.tier,els,S.gnd);if(S.tier>=4&&o.wx){setWeather(o.wx);sfx('weather');setTimeout(()=>banner(`天候が変わった！`,{sub:WEATHER[o.wx].n,c:'#ffffff',c2:ELC[o.wx][1],life:1.8,cls:'wx'}),500)}}}};
  if(fast()){while(n<N)S.hit(1);return}
  const key3=c3?els.slice().sort().join('+'):null;const P=(o.m&&o.m!=='base'&&CUSTOM_FX[o.m])||(key3&&SP3_FX[key3])||SP_FX[key];
  // --- 1. 両手に属性 ---
  bars(true);H.gust=.2;
  const mc=mcircle(v(0,.06,0),S.ca[1],S.cb[1],1.5,{seed:3,spin:1.2});
  camSet(v(1.9,1.0,3.4),v(0,1.35,0),44);camTo(v(1.05,1.25,2.45),v(0,1.42,0),1100,{fov:42,ease:easeOut});
  H.pose('spread',420);await wait(260);
  const orbs=[];
  const ignite=(k,el,txt)=>{const C=ELC[el];chant(txt,C[1]);sfx('ignite',el);const ob=mkOrb(C[1],.09,C[0]);const f=()=>H.palm(k).add(v(0,.06,0));ob.position.copy(f());const off=follow(ob,f);
    const t0=onUpdate(()=>elDust(el,ob.position,1,.55));addFx(300,kk=>setOrbR(ob,.09*easeBack(kk)));light(ob.position,C[1],12,4,600);burst(ob.position,C.slice(0,3),18,2,{s:.12,g:0});orbs.push({ob,off,t0,el,f});return ob};
  ignite('L',a,`${ELN[a]}よ――`);await wait(420);
  ignite('R',b,a===b?`もっと強く――`:`${ELN[b]}よ――`);await wait(460);
  let head=null;
  if(c3){H.pose('raise',320);sfx('charge',c3);camTo(v(1.5,1.55,3.1),v(0,1.9,0),520,{fov:48,ease:easeIO});
    for(const k of['L','R']){const r=add(ringMesh(S.cc[1],.15));r.rotation.x=-Math.PI/2;const st=H.palm(k);addFx(520,kk=>{const e=easeIO(kk);const hp=H.headTop().add(v(0,.35,0));r.position.lerpVectors(st,hp,e);r.scale.setScalar(lerp(.12,.32,e));r.material.opacity=1},{end:()=>rm(r)})}
    await wait(520);chant(`${ELN[c3]}よ、目覚めよ――`,S.cc[1]);
    head=mkOrb(S.cc[1],.14,S.cc[0]);const hf=()=>H.headTop().add(v(0,.38,0));const hoff=follow(head,hf);head.userData.off=hoff;const ht=onUpdate(()=>elDust(c3,head.position,1,.7));head.userData.t0=ht;
    const hr=add(ringMesh(S.cc[1],.08));const hro=onUpdate(dt=>{hr.position.copy(head.position);hr.rotation.x=-Math.PI/2;hr.rotation.z+=dt*3;hr.scale.setScalar(.32)});head.userData.ring=[hr,hro];
    burst(head.position,S.cc.slice(0,3),30,3,{s:.12,g:0});light(head.position,S.cc[1],20,5,700);sfx('ignite',c3);
    await wait(520);H.pose('spread',260);await wait(200)}
  // --- 2. 手を合わせて錬成 ---
  camTo(v(.42,1.52,1.38),v(0,1.37,.36),320,{fov:38});
  H.pose('clap',260);await wait(250);
  for(const q of orbs){q.off();q.t0();rm(q.ob)}
  const mid=()=>H.handsMid().add(v(0,.02,.05));
  const fused=mkOrb(S.mix,.16,'#ffffff');fused.position.copy(mid());const foff=follow(fused,mid);const ft=onUpdate(()=>{elDust(a,fused.position,1,.6);elDust(b,fused.position,1,.6)});
  sfx('clap');flash('#ffffff',.6);punch(.45);aberr(1.2);slowmo(.22,520);lines(1);
  ringAt(fused.position,'#ffffff',.05,1.4,520);ringAt(fused.position,S.mix,.05,2.4,700,'cam',.05);
  burst(fused.position,[S.ca[0],S.cb[0],'#ffffff'],70,5,{s:.12,g:0});light(fused.position,'#ffffff',70,8,600);
  H.eyeGlow=1.6;H.eyeC.set(S.mix);H.setAura(true,[S.ca[1],S.cb[1]],.5+S.tier*.25);H.gust=1;gust(.5+S.tier*.4,2200);
  if(S.tier>=3)skyPulse(.35*S.tier/4,1600);
  banner(o.name||'',{c:S.ca[0],c2:S.cb[1],sub:c3?`${ELN[c3]}の覚醒`:'',cls:'spell',life:1.7});
  addFx(700,k=>setOrbR(fused,lerp(.16,.24,easeOut(k))));
  await wait(620);lines(0);
  // --- 3. 放つ ---
  if(head){head.userData.off();head.userData.t0();const[hr,hro]=head.userData.ring;hro();rm(hr);await fly(head,head.position.clone(),mid(),140,{ease:easeIn});rm(head);flash(S.cc[1],.3);burst(fused.position,S.cc.slice(0,3),40,4,{s:.12,g:0})}
  foff();ft();S.fused=fused;S.from=fused.position.clone();
  camTo(v(-1.3,.95,-2.55),v(.2,2.1,10),360,{fov:56,ease:easeOut});
  H.pose(P.pose||'thrust',170);sfx('whoosh',a);
  mc.userData.kill(500);
  let big=null,bigR=null;
  if(c3){skyPulse(.75,3800);gust(1,3000);big=mcircle(v(0,.07,0),S.cc[1],S.mix,4.2,{seed:13,spin:-.5,i:1.3});bigR=mcircle(v(0,.08,0),S.ca[1],S.cb[1],2.6,{seed:2,spin:1.1,i:1.2});
    H.setAura(true,[S.ca[1],S.cb[1],S.cc[1]],1.6);const aoff=onUpdate(()=>{if(Math.random()<.5)emit({p:v(R(-3,3),0,R(-3,3)),v:v(0,R(2,5),0),c:pick([S.ca[1],S.cb[1],S.cc[1]]),s:R(.05,.12),s1:0,l:R(.6,1.2),i:2,t:'star'})});big.userData.aoff=aoff}
  try{await P.run(S,H,F)}catch(e){console.error(e)}
  if(S.fused&&S.fused.parent)rm(S.fused);
  if(big){big.userData.aoff();big.userData.kill(600);bigR.userData.kill(500)}
  F.inner.position.y=0;F.inner.rotation.y=0;
  while(n<N)S.hit(.5);
  await wait(320);
  H.setAura(false);H.gust=0;bars(false);H.pose('ready',450);
  await camDefault(750);
}

// ================= 15種の魔法 =================
const SP_FX={
  // 火＋火：フレアバースト
  'fire+fire':{run:async(S,H,F)=>{const f=S.fused;sfx('charge','fire');
    await fxDone(260,k=>{setOrbR(f,lerp(.24,.55,easeOut(k)));elDust('fire',f.position,3,1.4)});
    camTo(v(3,1.6,1),v(0,2,8),700,{fov:50});
    await fly(f,f.position.clone(),S.tgt,520,{arc:.4,ease:easeIn,each:p=>{elDust('fire',p,4,2);emit({p:p.clone(),v:v(0,.5,0),c:'#40302a',s:.5,s1:1.6,l:1.2,t:'smoke',a:.45})}});
    rm(f);S.fused=null;sfx('boom','fire',1.2);S.hit(1.8);flash('#ffd0a0',.5);impact(S.tgt,ELC.fire,2.2);
    const ex=add(new THREE.Mesh(new THREE.SphereGeometry(1,32,20),fresnelMat(col('#ff7a2a',1),1.2,3)));ex.position.copy(S.tgt);
    const ex2=add(new THREE.Mesh(new THREE.SphereGeometry(1,24,16),glowMat(col('#ffd27a',2.2),{opacity:.8})));ex2.position.copy(S.tgt);
    addFx(900,k=>{const e=easeOut(k);ex.scale.setScalar(.5+e*4);ex2.scale.setScalar(.3+e*2.6);ex.material.uniforms.a.value=1-k;ex2.material.opacity=.8*(1-k)},{end:()=>{rm(ex);rm(ex2)}});
    ringAt(S.gnd.clone().setY(.1),'#ff8a3a',.5,7,700,'up',.2);
    for(let i=0;i<60;i++)emit({p:S.tgt.clone(),v:v(R(-1,1),R(-.2,1),R(-1,1)).normalize().multiplyScalar(R(3,9)),c:pick(ELC.fire.slice(0,3)),s:R(.3,.7),s1:0,l:R(.5,1),i:2.5,d:2.5});
    for(let i=0;i<20;i++)emit({p:S.tgt.clone(),v:v(R(-2,2),R(1,3),R(-2,2)),c:'#2a2020',s:R(.8,1.5),s1:3,l:R(1.5,2.5),t:'smoke',a:.55,d:1.5});
    decal(S.gnd,'blot','#140804',5,7,'#ff5a10');await wait(500)}},
  // 火＋水：スチームキャノン
  'fire+water':{run:async(S,H,F)=>{const f=S.fused;
    for(let i=0;i<3;i++){ringAt(f.position.clone().add(v(0,0,.3+i*.35)),'#ffffff',.2,.5,300,v(0,0,1));}
    sfx('shot','water');sfx('whoosh','water',1.4);
    await fly(f,f.position.clone(),S.tgt,240,{ease:k=>k,each:(p,k)=>{for(let j=0;j<3;j++){const a=k*30+j*2.1;emit({p:p.clone().add(v(Math.cos(a)*.25,Math.sin(a)*.25,0)),v:v(0,R(0,.4),0),c:'#e8f4ff',s:.25,s1:1.1,l:.9,t:'smoke',a:.5})}elDust('fire',p,1,1)}});
    rm(f);S.fused=null;sfx('boom','water',.7);S.hit(1.3);impact(S.tgt,ELC.water,1.5);
    for(let i=0;i<40;i++)emit({p:S.tgt.clone(),v:v(R(-1,1),R(-.3,1),R(-1,1)).normalize().multiplyScalar(R(2,5)),c:'#f0f8ff',s:R(.6,1.2),s1:R(2.5,3.5),l:R(1.2,2),t:'smoke',a:.6,d:2});
    elDust('water',S.tgt,30,2.5);elDust('fire',S.tgt,14,2);await wait(400)}},
  // 水＋水：アイシクルレイン
  'water+water':{pose:'sky',run:async(S,H,F)=>{rm(S.fused);S.fused=null;
    camTo(v(4.5,1.2,3),v(0,4,10),600,{fov:58});
    const top=S.gnd.clone().setY(F.h+4.5);const mc=mcircle(top,ELC.water[1],'#ffffff',3.2,{seed:5,spin:-1});await wait(350);
    const spears=[];for(let i=0;i<8;i++){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.ConeGeometry(.18,1.6,6),new THREE.MeshToonMaterial({color:'#bfefff',emissive:'#4ab8ff',emissiveIntensity:.6}));outline(m,.02);m.rotation.x=Math.PI;g.add(m);g.add(new THREE.Mesh(new THREE.ConeGeometry(.26,1.8,6).rotateX(Math.PI),fresnelMat('#7fdcff',1.5,2)));
      const a=i/8*TAU;g.position.copy(top).add(v(Math.cos(a)*2.2,R(-.3,.3),Math.sin(a)*2.2));g.scale.setScalar(.01);add(g);spears.push(g);addFx(250,k=>g.scale.setScalar(easeBack(k)))}
    sfx('ice','water');await wait(380);
    for(let i=0;i<8;i++){const g=spears[i];const dst=S.gnd.clone().add(v(R(-.8,.8),Math.min(S.tgt.y,R(.6,S.tgt.y*1.2)),R(-.6,.6)));
      fly(g,g.position.clone(),dst,190,{ease:easeIn,each:p=>emit({p:p.clone(),v:v(0,1,0),c:'#bfefff',s:.18,s1:0,l:.3,i:2})}).then(()=>{rm(g);sfx('ice','water');S.hit(.55,dst);
        for(let j=0;j<14;j++)emit({p:dst.clone(),v:v(R(-4,4),R(1,5),R(-4,4)),c:pick(['#ffffff','#bfefff','#7fdcff']),s:R(.06,.14),s1:0,l:R(.4,.8),g:10,i:2.5,t:'star'});
        emit({p:dst.clone(),v:v(0,.5,0),c:'#dff4ff',s:.8,s1:2.2,l:1.2,t:'smoke',a:.45});shake(6);light(dst,'#9adcff',20,6,200)});
      await wait(90)}
    await wait(260);decal(S.gnd,'blot','#d8f4ff',5,8,'#7fdcff');mc.userData.kill(500);await wait(300)}},
  // 火＋風：ファイアストーム
  'fire+wind':{run:async(S,H,F)=>{const f=S.fused;await fly(f,f.position.clone(),S.gnd.clone().setY(.4),300,{ease:easeIn,each:p=>elDust('fire',p,2,1)});rm(f);S.fused=null;
    camTo(v(5,2.2,3),v(0,3.2,10),700,{fov:56});sfx('whoosh','wind',1.5);sfx('charge','fire');
    const tw=new THREE.Group();tw.position.copy(S.gnd);add(tw);const shells=[];
    [[1.1,2.4,7,'#ffb02e','#ff4b1f',5],[1.6,3.2,8,'#ff4b1f','#ffd27a',-3.5],[.7,1.6,6.5,'#fff4c2','#ff8a2a',7]].forEach(([r0,r1,h,c1,c2,sp])=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r0,h,32,8,true).translate(0,h/2,0),swirlShader(c1,c2,sp));tw.add(m);shells.push([m,sp])});
    const hl=light;let acc=0,hits=0;
    await fxDone(1700,(k,dt)=>{const g=k<.15?k/.15:k>.85?(1-k)/.15:1;tw.scale.set(g,lerp(.3,1,Math.min(1,k*4)),g);shells.forEach(([m,sp])=>{m.material.uniforms.t.value=G.t;m.material.uniforms.a.value=g;m.rotation.y+=dt*sp});
      for(let i=0;i<4;i++){const y=R(0,7),r=lerp(.8,2.8,y/7);const a=R(0,TAU);emit({p:v(Math.cos(a)*r,y,S.gnd.z+Math.sin(a)*r),v:v(0,R(1,3),0),c:pick(ELC.fire.slice(0,3)),s:R(.15,.35),s1:0,l:R(.4,.8),i:2.5,d:.5,orb:{x:0,z:S.gnd.z,w:6}})}
      acc+=dt;if(acc>.24&&hits<S.N){acc=0;hits++;S.hit(.5,S.tgt.clone().add(v(R(-.6,.6),R(-.5,1),0)));sfx('hit','fire',.6);hl(S.tgt,'#ff7a2a',25,10,200)}
      grassWave(S.gnd,.6)});
    rm(tw);burst(S.tgt,ELC.fire.slice(0,3),50,7,{s:.3});await wait(200)}},
  // 水＋風：ウォーターカッター
  'water+wind':{run:async(S,H,F)=>{const f=S.fused;rm(f);S.fused=null;camTo(v(3.6,1.8,4),v(0,2,9.5),500,{fov:54});
    const angs=[0,.7,-.7,Math.PI/2];
    for(let i=0;i<4;i++){const b=add(crescent(1.6,'#ffffff',ELC.water[1],.22));const st=H.handsMid().add(v(R(-.3,.3),R(-.2,.3),.4));b.position.copy(st);b.lookAt(st.clone().add(v(0,0,1)));b.rotateZ(angs[i]);
      sfx('whoosh','water',1.2);
      fly(b,st,S.tgt.clone().add(v(0,0,-.3)),210,{ease:easeIn,each:p=>{emit({p:p.clone(),v:v(R(-1,1),R(-1,1),-2),c:pick(['#ffffff','#7fdcff']),s:R(.05,.12),s1:0,l:.4,g:6,i:2})}}).then(()=>{
        S.hit(.6);const sl=add(new THREE.Mesh(new THREE.PlaneGeometry(4.2,.12),glowMat(col('#ffffff',3))));sl.position.copy(S.tgt).add(v(0,0,-1));sl.rotation.z=angs[i]+Math.PI/2;sl.quaternion.premultiply(new THREE.Quaternion());
        addFx(260,k=>{sl.scale.set(1+k*.5,1-k,1);sl.material.opacity=1-k},{end:()=>rm(sl)});elDust('water',S.tgt,25,2.2);sfx('hit','water',.7);
        addFx(160,k=>{b.scale.setScalar(1+k);b.material.uniforms.a.value=1-k},{end:()=>rm(b)})});
      await wait(150)}
    await wait(420)}},
  // 風＋風：かまいたち
  'wind+wind':{run:async(S,H,F)=>{rm(S.fused);S.fused=null;camTo(v(0,2.6,-3.6),v(0,2,10),400,{fov:54});
    for(let i=0;i<2;i++){const s=i?-1:1;const b=add(crescent(2.6,'#ffffff',ELC.wind[1],.18));const st=v(s*2.2,1.6,1);b.position.copy(st);b.lookAt(st.clone().add(v(0,0,1)));b.rotateZ(s*.8);
      sfx('whoosh','wind',1.6);
      fly(b,st,S.tgt.clone().add(v(-s*.3,0,0)),300,{ease:easeIn,each:p=>{b.rotateZ(.05*s);for(let j=0;j<2;j++)emit({p:p.clone().add(v(R(-1.4,1.4),R(-1.4,1.4),0)),v:v(0,0,-3),c:pick(['#ffffff','#b8ffd8']),s:.06,s1:0,l:.35,i:2,t:'star'})}}).then(()=>{
        S.hit(1);elDust('wind',S.tgt,40,2.5);gust(1.2,700);addFx(220,k=>{b.scale.setScalar(1+k*.6);b.material.uniforms.a.value=1-k},{end:()=>rm(b)})});
      await wait(60)}
    await wait(380);for(let i=0;i<24;i++)emit({p:S.tgt.clone(),v:v(R(-6,6),R(-1,4),R(-6,6)),c:'#3fe39a',s:R(.1,.2),s1:0,l:R(.6,1.2),g:2,i:1.6,d:1});await wait(200)}},
  // 土＋火：メテオフォール
  'earth+fire':{pose:'sky',run:async(S,H,F)=>{rm(S.fused);S.fused=null;sfx('rumble','earth');
    camTo(v(2.5,1.1,-1.5),v(-2,9,14),700,{fov:62});skyPulse(.9,3200);
    const sk=v(-6,26,26);const mc=mcircle(sk,ELC.fire[1],ELC.earth[1],6,{seed:7,normal:v(.2,-1,-.5),spin:.8});await wait(500);
    const met=new THREE.Group();const rk=new THREE.Mesh(rockGeo(1.5,1),new THREE.MeshToonMaterial({color:'#4a2a1a',emissive:'#ff4a10',emissiveIntensity:.5}));outline(rk,.05);met.add(rk);met.add(new THREE.Mesh(new THREE.SphereGeometry(2.1,24,16),fresnelMat('#ff6a1a',1.3,3.5)));met.add(spr('#ff8a3a',8,1.6));
    met.position.copy(sk);add(met);sfx('whoosh','fire',2);
    camTo(v(6,3,2),v(0,4,10),900,{fov:58});
    await fly(met,sk,S.gnd.clone().setY(1),950,{ease:easeIn,each:(p,k)=>{rk.rotation.x+=.05;rk.rotation.z+=.03;for(let j=0;j<5;j++)emit({p:p.clone().add(v(R(-1,1),R(-1,1),R(-1,1))),v:v(R(-1,1),R(1,3),R(-1,1)),c:pick(ELC.fire.slice(0,3)),s:R(.4,.9),s1:0,l:R(.4,.8),i:2.6,d:1});
      emit({p:p.clone(),v:v(R(-.5,.5),R(.5,1.5),R(-.5,.5)),c:'#2a1a14',s:1.4,s1:3.5,l:2,t:'smoke',a:.6,d:.8});if(k>.6)grassWave(S.gnd,.4)}});
    rm(met);mc.userData.kill(400);sfx('boom','earth',1.6);S.hit(2.4,S.tgt);flash('#ffffff',.9);impact(S.gnd.clone().setY(1),ELC.fire,3);punch(.6);skyFlash(.6);
    const dome=add(new THREE.Mesh(new THREE.SphereGeometry(1,32,20,0,TAU,0,Math.PI/2),fresnelMat('#ff7a2a',1.1,3.5)));dome.position.copy(S.gnd);addFx(1100,k=>{dome.scale.setScalar(.5+easeOut(k)*9);dome.material.uniforms.a.value=1-k},{end:()=>rm(dome)});
    ringAt(S.gnd.clone().setY(.15),'#ffb02e',.5,14,900,'up',.08);debris(S.gnd,26,'#3a2418',13);
    for(let i=0;i<40;i++)emit({p:S.gnd.clone().add(v(R(-2,2),.5,R(-2,2))),v:v(R(-5,5),R(1,6),R(-5,5)),c:'#3a2a24',s:R(1.2,2.4),s1:R(4,6),l:R(2,3.5),t:'smoke',a:.6,d:1.2});
    decal(S.gnd,'crack','#0a0404',10,10,'#ff5a10');decal(S.gnd,'blot','#120806',8,10);await wait(700)}},
  // 土＋水：マッドラッシュ
  'earth+water':{pose:'slam',run:async(S,H,F)=>{rm(S.fused);S.fused=null;camTo(v(5.5,2,5),v(0,1.8,10),500,{fov:55});sfx('rumble','earth');grassWave(v(0,0,0),1);
    for(let i=0;i<7;i++){const a=i/7*TAU+R(-.2,.2),r=2.4;const st=S.gnd.clone().add(v(Math.cos(a)*r,-1.5,Math.sin(a)*r));const fm=fistMesh('#5a3a22',.9);fm.position.copy(st);fm.lookAt(S.tgt);add(fm);
      const hit=S.tgt.clone().add(v(Math.cos(a)*.5,R(-.4,.4),Math.sin(a)*.5));
      for(let j=0;j<10;j++)emit({p:st.clone().setY(.1),v:v(R(-2,2),R(2,5),R(-2,2)),c:'#6a4a2a',s:R(.1,.2),s1:.05,l:.8,g:12,i:1.2});
      fly(fm,st,hit,200,{ease:easeOut}).then(()=>{S.hit(.45,hit);sfx('hit','earth',.8);elDust('water',hit,18,2);elDust('earth',hit,10,2);shake(7);
        addFx(300,k=>{fm.scale.setScalar(.9*(1-k));},{end:()=>rm(fm)})});
      await wait(130)}
    await wait(400);decal(S.gnd,'blot','#2a1a0a',6,8)}},
  // 土＋風：ブラックホール
  'earth+wind':{run:async(S,H,F)=>{const f=S.fused;await fly(f,f.position.clone(),S.tgt,380,{ease:easeIn});rm(f);S.fused=null;
    camTo(v(3.5,3,4.5),v(0,2.4,10),900,{fov:56});sfx('charge','earth');sfx('rumble','wind');
    const bh=new THREE.Group();bh.position.copy(S.tgt);add(bh);const core=new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.MeshBasicMaterial({color:'#000000'}));bh.add(core);
    const rim=new THREE.Mesh(new THREE.SphereGeometry(1.12,32,20),fresnelMat('#b06aff',2.2,4));bh.add(rim);
    const disk=new THREE.Mesh(new THREE.RingGeometry(1.2,3.6,64,2),swirlShader('#ffffff','#7a3aff',4));disk.rotation.x=-Math.PI/2+.35;bh.add(disk);
    const disk2=new THREE.Mesh(new THREE.RingGeometry(1.4,2.8,64,2),swirlShader(ELC.wind[1],'#3a1a6a',-6));disk2.rotation.x=-Math.PI/2+.35;bh.add(disk2);
    let acc=0,hits=0;const pulled=[];
    await fxDone(1900,(k,dt)=>{const g=k<.2?easeOut(k/.2):1;bh.scale.setScalar(g*(1+Math.sin(G.t*20)*.02));[disk,disk2].forEach(d=>{d.material.uniforms.t.value=G.t;d.material.uniforms.a.value=g;d.rotation.z+=dt*(d===disk?2:-3)});
      for(let i=0;i<6;i++){const a=R(0,TAU),r=R(4,9);emit({p:S.tgt.clone().add(v(Math.cos(a)*r,R(-2,3),Math.sin(a)*r)),v:v(0,0,0),c:pick(['#b06aff','#ffffff',ELC.wind[1],ELC.earth[1]]),s:R(.08,.18),s1:0,l:R(.5,.9),i:2.6,d:0,orb:{x:S.tgt.x,z:S.tgt.z,w:4,pull:2.2}})}
      if(Math.random()<dt*14&&pulled.length<14){const r=new THREE.Mesh(rockGeo(R(.15,.35),0),toon(W.area.g2));const a=R(0,TAU);r.position.set(Math.cos(a)*R(4,7),.2,S.tgt.z+Math.sin(a)*R(4,7));add(r);pulled.push(r)}
      for(const r of pulled){r.position.lerp(S.tgt,dt*1.6);r.rotation.x+=dt*5;r.scale.multiplyScalar(1-dt*.6)}
      F.g.scale.setScalar(1-Math.sin(k*Math.PI)*.12);
      acc+=dt;if(k>.15&&acc>.24&&hits<S.N-1){acc=0;hits++;S.hit(.45,S.tgt);sfx('hit','earth',.5)}
      gust(1.5,100);shake(3)});
    pulled.forEach(rm);F.g.scale.setScalar(1);
    addFx(200,k=>bh.scale.setScalar(1-k),{end:()=>rm(bh)});await wait(180);
    sfx('boom','wind',1.3);S.hit(1.4,S.tgt);flash('#ffffff',.7);impact(S.tgt,['#ffffff','#c8a8ff','#7a3aff'],2.6);ringAt(S.tgt,'#c8a8ff',.2,9,700,'cam',.06);await wait(400)}},
  // 土＋土：ギガントフィスト
  'earth+earth':{pose:'slam',run:async(S,H,F)=>{rm(S.fused);S.fused=null;sfx('rumble','earth');shake(10);
    camTo(v(4.5,1.6,-2.5),v(0,2.6,6),600,{fov:58});
    const fm=fistMesh('#8a6a42',.2);const st=v(0,3.4,2.5);fm.position.copy(st);fm.rotation.set(0,0,0);add(fm);
    for(let i=0;i<20;i++){const r=new THREE.Mesh(rockGeo(R(.15,.35),0),toon('#6a4a2a'));const a=R(0,TAU);const from=v(Math.cos(a)*R(3,6),0,2.5+Math.sin(a)*R(3,6));r.position.copy(from);add(r);fly(r,from,st,R(350,600),{ease:easeIn}).then(()=>rm(r))}
    addFx(650,k=>fm.scale.setScalar(lerp(.2,2.6,easeBack(k))));await wait(700);
    sfx('whoosh','earth',2);camTo(v(4,2.2,3),v(0,2.5,10),300,{fov:56});
    await fly(fm,st,S.front.clone().add(v(0,.3,-.6)),260,{ease:easeIn,each:p=>emit({p:p.clone(),v:v(R(-1,1),R(-1,1),-3),c:'#8a6a4a',s:.8,s1:1.8,l:.7,t:'smoke',a:.5})});
    sfx('boom','earth',1.4);S.hit(2,S.tgt);impact(S.tgt,ELC.earth,2.5);flash('#fff0d2',.5);debris(S.tgt,20,'#6a4a2a',11);
    addFx(300,k=>{fm.scale.setScalar(2.6*(1-k));},{end:()=>rm(fm)});
    for(let i=0;i<30;i++)emit({p:S.tgt.clone(),v:v(R(-4,4),R(0,4),R(-4,4)),c:'#8a6a4a',s:R(.8,1.6),s1:3,l:R(1.4,2.2),t:'smoke',a:.55,d:1.4});
    decal(S.gnd,'crack','#1a1008',7,9);await wait(500)}},
  // 火＋雷：オーバーロード
  'fire+thunder':{run:async(S,H,F)=>{const f=S.fused;sfx('charge','thunder');
    const st=f.position.clone();
    await fxDone(500,k=>{setOrbR(f,lerp(.24,.45,k));if(Math.random()<.5)bolt(st,st.clone().add(v(R(-1.5,1.5),R(-1,1.5),R(-.5,1))),pick(['#fff27a','#ff8a3a']),120,.02,1.5);elDust('thunder',st,2,1.5)});
    camTo(v(3.2,1.4,-1),v(0,1.8,8),400,{fov:58});
    sfx('beam','thunder');const bm=beam(st,S.tgt,.42,'#ffe9a8','#ff6a1a',{taper:.6});const bm2=beam(st,S.tgt,.95,'#fff27a','#ff3a0a',{taper:.4});bm2.material.uniforms.sp.value=-9;
    let acc=0,hits=0;
    await fxDone(1400,(k,dt)=>{const w=1+Math.sin(G.t*60)*.08;bm.scale.set(w,w,1);bm2.scale.set(w*1.05,w*1.05,1);
      if(Math.random()<.6){const kk=R(0,1);const p=st.clone().lerp(S.tgt,kk);bolt(p,p.clone().add(v(R(-1.6,1.6),R(-1.6,1.6),R(-.5,.5))),pick(['#fff27a','#ffffff','#ff8a3a']),110,.025,1.2)}
      for(let i=0;i<4;i++)emit({p:S.tgt.clone().add(v(R(-.4,.4),R(-.4,.4),-.6)),v:v(R(-5,5),R(-2,5),R(-6,-1)),c:pick(['#ffffff','#fff27a','#ff6a1a']),s:R(.12,.3),s1:0,l:R(.3,.6),i:3,d:1.5});
      shake(5);light(S.tgt,'#ff9a3a',12,10,80);aberr(.3);
      acc+=dt;if(acc>.35&&hits<S.N-1){acc=0;hits++;S.hit(.6,S.tgt);sfx('hit','thunder',.6)}});
    killBeam(bm);killBeam(bm2);rm(f);S.fused=null;sfx('boom','fire',1.5);S.hit(2,S.tgt);flash('#ffffff',.5);impact(S.tgt,ELC.thunder,3);
    const ex=add(new THREE.Mesh(new THREE.SphereGeometry(1,32,20),fresnelMat('#ffb02e',1.2,3.5)));ex.position.copy(S.tgt);addFx(800,k=>{ex.scale.setScalar(.5+easeOut(k)*5);ex.material.uniforms.a.value=1-k},{end:()=>rm(ex)});
    for(let i=0;i<6;i++)bolt(S.tgt,S.tgt.clone().add(v(R(-6,6),R(-1,5),R(-6,6))),'#fff27a',300,.04,1);decal(S.gnd,'blot','#140804',6,8,'#ff9a10');await wait(500)}},
  // 雷＋水：スパークレイン
  'thunder+water':{pose:'sky',run:async(S,H,F)=>{const f=S.fused;await fly(f,f.position.clone(),S.top.clone().add(v(0,4,0)),420,{ease:easeOut,each:p=>elDust('water',p,2,1)});rm(f);S.fused=null;
    camTo(v(4.5,1.4,4),v(0,4,10),600,{fov:60});
    const cy=F.h+5;for(let i=0;i<40;i++)emit({p:S.gnd.clone().add(v(R(-3,3),cy+R(-.4,.4),R(-3,3))),v:v(R(-.2,.2),0,R(-.2,.2)),c:'#2a3040',s:R(1.6,2.6),s1:3,l:2.6,t:'smoke',a:.8,d:1});
    await wait(350);
    await fxDone(500,()=>{for(let i=0;i<10;i++)emit({p:S.gnd.clone().add(v(R(-3,3),cy,R(-3,3))),v:v(0,-16,0),c:'#9ad0ff',s:.06,s1:.06,l:.35,i:2,t:'star'})});
    for(let i=0;i<S.N;i++){const at=S.gnd.clone().add(v(R(-.9,.9),R(.3,S.tgt.y*1.4),R(-.6,.6)));bolt(at.clone().setY(cy).add(v(R(-1,1),0,R(-1,1))),at,pick(['#ffffff','#fff27a','#9adcff']),160,.06,.7);
      sfx('crack','thunder');S.hit(.4,at);light(at,'#bfe8ff',35,12,120);flash('#d8e8ff',.12);elDust('water',at,10,1.6);elDust('thunder',at,8,1.5);skyFlash(.4);await wait(75)}
    await wait(300)}},
  // 雷＋風：雷神剣
  'thunder+wind':{pose:'sky',run:async(S,H,F)=>{rm(S.fused);S.fused=null;sfx('charge','thunder');skyPulse(.7,2400);
    camTo(v(3,.7,2),v(0,8,10),600,{fov:64});
    const sw=new THREE.Group();const bm=new THREE.MeshBasicMaterial({color:col('#fff8c0',2.8)});
    const blade=new THREE.Mesh(new THREE.BoxGeometry(.6,9,.12),bm);blade.position.y=-4.5;sw.add(blade);const tip=new THREE.Mesh(new THREE.ConeGeometry(.42,1.4,4).rotateX(Math.PI),bm);tip.position.y=-9.6;tip.scale.z=.3;sw.add(tip);
    const gl=new THREE.Mesh(new THREE.BoxGeometry(1.2,10,.6),fresnelMat('#ffd000',1,2.5));gl.position.y=-5;sw.add(gl);
    const guard=new THREE.Mesh(new THREE.BoxGeometry(2.4,.35,.35),new THREE.MeshToonMaterial({color:'#e8c050',emissive:'#ffb020',emissiveIntensity:.6}));sw.add(guard);
    const grip=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,1.6,8),toon('#3a2a50'));grip.position.y=.9;sw.add(grip);
    const sp=S.gnd.clone().setY(F.h+11);sw.position.copy(sp);sw.scale.setScalar(.01);add(sw);
    sfx('crack','thunder');bolt(sp.clone().add(v(0,14,0)),sp,'#fff27a',300,.12,.5);skyFlash(1);flash('#fff8c0',.4);
    await fxDone(600,k=>{sw.scale.setScalar(easeBack(k));if(Math.random()<.7)bolt(sp.clone().add(v(R(-.4,.4),-R(1,9),0)),sp.clone().add(v(R(-2.5,2.5),-R(0,9),R(-1,1))),'#fff27a',100,.03,1.3);
      for(let i=0;i<3;i++){const a=R(0,TAU),y=R(-9,0);emit({p:sp.clone().add(v(Math.cos(a)*1.6,y,Math.sin(a)*1.6)),v:v(0,2,0),c:pick(['#b8ffd8','#ffffff']),s:.12,s1:0,l:.5,i:2,orb:{x:sp.x,z:sp.z,w:8},t:'star'})}});
    camTo(v(5,1.4,4),v(0,3.5,10),260,{fov:56});sfx('whoosh','thunder',2);
    await fly(sw,sp,S.gnd.clone().setY(F.h+.6+2.2),220,{ease:easeIn});
    sfx('boom','thunder',1.6);sfx('crack','thunder');S.hit(2.3,S.tgt);flash('#ffffff',.9);impact(S.tgt,ELC.thunder,3);skyFlash(1);punch(.5);
    for(let i=0;i<10;i++)bolt(S.gnd.clone().setY(.2),S.gnd.clone().add(v(R(-8,8),.1,R(-8,8))),'#fff27a',350,.05,.8);
    ringAt(S.gnd.clone().setY(.2),'#fff27a',.5,10,600,'up',.06);decal(S.gnd,'crack','#0a0a14',8,9,'#fff27a');
    addFx(450,k=>{sw.scale.setScalar(1+k*.2);bm.opacity=1-k;bm.transparent=true},{end:()=>rm(sw)});await wait(500)}},
  // 土＋雷：レールガン
  'earth+thunder':{run:async(S,H,F)=>{const f=S.fused;const st=f.position.clone();
    camTo(v(1.6,1.6,-1.2),v(0,1.6,8),400,{fov:52});
    const rings=[];for(let i=0;i<5;i++){const p=st.clone().lerp(S.tgt,(i+1)/7);const r=add(ringMesh('#fff27a',.1));r.position.copy(p);r.lookAt(S.tgt);r.scale.setScalar(.01);rings.push(r);addFx(220,k=>r.scale.setScalar(easeBack(k)*.7));sfx('shot','thunder');bolt(p.clone().add(v(.7,0,0)),p.clone().add(v(-.7,0,0)),'#fff27a',200,.02,1);await wait(70)}
    rm(f);S.fused=null;const slug=new THREE.Group();const sm=new THREE.Mesh(rockGeo(.22,0),new THREE.MeshToonMaterial({color:'#6a5a4a',emissive:'#ffd000',emissiveIntensity:.8}));slug.add(sm);slug.add(spr('#fff27a',2,2));slug.position.copy(st);add(slug);
    await wait(200);sfx('crack','thunder');sfx('boom','thunder',.8);flash('#fff8c0',.35);punch(.5);
    await fly(slug,st,S.tgt,140,{ease:k=>k,each:p=>{for(const r of rings)if(r.position.distanceTo(p)<.9){r.scale.setScalar(1.2);r.material.opacity=1}}});
    const tr=beam(st,S.tgt.clone().add(v(0,0,8)),.12,'#ffffff','#fff27a');addFx(500,k=>{tr.material.uniforms.a.value=1-k},{end:()=>{tr.userData.off();rm(tr)}});
    S.hit(1.2,S.tgt);impact(S.tgt,ELC.thunder,2);rm(slug);rings.forEach(r=>addFx(300,k=>{r.material.opacity=1-k;r.scale.setScalar(1.2+k)},{end:()=>rm(r)}));
    await wait(260);const back=S.tgt.clone().add(v(0,0,2.5));sfx('boom','earth',1.2);S.hit(1.3,S.tgt);impact(back,ELC.earth,2.4);debris(back,16,'#4a3a2a',10);flash('#ffffff',.4);await wait(400)}},
  // 雷＋雷：ジャッジメントレイ
  'thunder+thunder':{pose:'sky',run:async(S,H,F)=>{const f=S.fused;await fly(f,f.position.clone(),v(0,12,6),400,{ease:easeIn});rm(f);S.fused=null;skyPulse(.8,2600);
    camTo(v(6,1.5,2),v(0,6,10),700,{fov:62});sfx('charge','thunder');
    const pts=[0,1,2,3,4].map(i=>{const a=i/5*TAU;return S.gnd.clone().add(v(Math.cos(a)*1.1,0,Math.sin(a)*1.1))});
    const mcs=pts.map((p,i)=>mcircle(p.clone().setY(F.h+7),'#fff27a','#ffffff',1.3,{seed:9+i,normal:v(0,-1,0),spin:2}));
    const big=mcircle(S.gnd.clone().setY(F.h+7.4),'#ffd000','#ffffff',3.6,{seed:2,normal:v(0,-1,0),spin:-.6});
    await wait(500);camTo(v(4.5,2,5),v(0,2.5,10),400,{fov:56});
    for(let i=0;i<S.N;i++){const p=pts[i%5];const top=p.clone().setY(F.h+7);const bm=beam(top,p.clone().setY(0),.5,'#ffffff','#ffd000');sfx('crack','thunder');
      S.hit(.55,v(p.x,S.tgt.y,p.z));impact(v(p.x,.3,p.z),ELC.thunder,1.4,{soft:i<S.N-1});skyFlash(.5);ringAt(v(p.x,.15,p.z),'#fff27a',.3,3,400,'up',.1);
      addFx(380,k=>{bm.material.uniforms.a.value=1-k;bm.scale.set(1-k*.6,1-k*.6,1)},{end:()=>{bm.userData.off();rm(bm)}});await wait(150)}
    flash('#ffffff',.6);shake(20);mcs.forEach(m=>m.userData.kill(400));big.userData.kill(500);decal(S.gnd,'blot','#fff8d0',6,6,'#ffd000');await wait(450)}}
};

// ================= そのほかの演出 =================
export async function foeAttack(big,el){
  const H=A.hero,F=A.foe;if(fast())return;const C=ELC[el]||['#ffffff','#e0c0ff','#a060ff','#301060'];
  if(big){camTo(v(2.2,2.4,5.6),F.center().add(v(0,.3,0)),400,{fov:46});F.setTint(C[2],1);sfx('charge',el);
    for(let i=0;i<40;i++){const a=R(0,TAU),r=R(2,4);emit({p:F.center().add(v(Math.cos(a)*r,R(-1,2),Math.sin(a)*r)),v:v(0,0,0),c:'#ff3a3a',s:R(.1,.2),s1:0,l:.6,i:3,d:0,orb:{x:FOE_POS.x,z:FOE_POS.z,w:3,pull:2.5}})}
    await wait(650);flash(C[2],.3);banner('大技！',{c:'#ffffff',c2:'#ff3a3a',life:.9,cls:'foe'})}
  camTo(v(1.6,2.1,-3.2),v(0,1.4,6),350,{fov:52});
  F.lunge=1;sfx('whoosh',el);await wait(140);
  const st=F.front();const to=H.chest();const ob=mkOrb(C[1],big?.6:.32,C[0]);ob.position.copy(st);
  await fly(ob,st,to,big?380:300,{ease:easeIn,each:p=>{elDust(el,p,big?3:2,big?1.6:1)}});
  rm(ob);H.hurt();impact(to,C,big?2:1.2);flash('#ff2a2a',big?.4:.22);sfx('hurt');sfx('hit',el,big?1.2:.8);
  if(big){shake(25);aberr(1)}F.lunge=0;
  await wait(380);await camDefault(500)
}
export async function foeCharge(){const F=A.foe;if(fast())return;F.setTint('#ff2a2a',.9);sfx('charge','fire');
  for(let i=0;i<50;i++){const a=R(0,TAU),r=R(2,4);emit({p:F.center().add(v(Math.cos(a)*r,R(-1,2),Math.sin(a)*r)),v:v(0,0,0),c:'#ff4a4a',s:R(.08,.18),s1:0,l:.8,i:3,d:0,orb:{x:FOE_POS.x,z:FOE_POS.z,w:2,pull:2}})}await wait(700)}
export async function foeGuard(){const F=A.foe;if(fast())return;sfx('buff','earth');const m=add(new THREE.Mesh(new THREE.IcosahedronGeometry(F.info.r*F.sc+.8,1),fresnelMat('#c8d8ff',1.8,3)));m.position.copy(F.center());
  const w=add(new THREE.Mesh(new THREE.IcosahedronGeometry(F.info.r*F.sc+.82,1),new THREE.MeshBasicMaterial({color:col('#c8d8ff',1.6),wireframe:true,transparent:true,blending:THREE.AdditiveBlending})));w.position.copy(m.position);
  await fxDone(900,k=>{const s=easeBack(Math.min(1,k*3));m.scale.setScalar(s);w.scale.setScalar(s);const a=k>.6?(1-k)/.4:1;m.material.uniforms.a.value=a;w.material.opacity=a});rm(m);rm(w)}
export async function foeHeal(){const F=A.foe;if(fast())return;sfx('buff','wind');ringAt(FOE_POS.clone().setY(.15),'#8affb0',.5,3,800,'up');
  await fxDone(800,()=>{for(let i=0;i<3;i++)emit({p:F.center().add(v(R(-1,1),R(-1.5,0),R(-1,1))),v:v(0,R(1.5,3),0),c:pick(['#8affb0','#ffffff']),s:R(.08,.16),s1:0,l:.8,i:2.5,t:'star'})})}
export async function foeDrain(){const H=A.hero,F=A.foe;if(fast())return;sfx('charge','thunder');
  await fxDone(700,()=>{for(let i=0;i<4;i++){const s=H.chest().add(v(R(-.3,.3),R(-.3,.3),R(-.3,.3)));const d=F.center().sub(s).multiplyScalar(R(1.2,1.6));emit({p:s,v:d,c:pick(['#c08aff','#8a4aff']),s:R(.1,.2),s1:.05,l:.7,i:2.6,d:0})}})}
export async function playerGuard(){const H=A.hero;if(fast())return;sfx('buff','earth');H.pose('guard',200);
  const m=add(new THREE.Mesh(new THREE.CircleGeometry(1.1,6),fresnelMat('#bfd8ff',1,2)));m.material.side=THREE.DoubleSide;m.position.set(0,1.3,.9);
  const w=add(new THREE.Mesh(new THREE.CircleGeometry(1.1,6),new THREE.MeshBasicMaterial({color:col('#bfd8ff',2),wireframe:true,transparent:true,blending:THREE.AdditiveBlending})));w.position.copy(m.position);
  H.guardFx=[m,w];await fxDone(400,k=>{m.scale.setScalar(easeBack(k));w.scale.setScalar(easeBack(k))})}
export function dropGuard(){const H=A.hero;if(H.guardFx){const [m,w]=H.guardFx;H.guardFx=null;addFx(300,k=>{m.material.uniforms.a.value=1-k;w.material.opacity=1-k},{end:()=>{rm(m);rm(w)}})}}
export async function playerRest(){const H=A.hero;if(fast())return;sfx('buff','water');H.pose('clap',300);const mc=mcircle(v(0,.06,0),'#8ad0ff','#ffffff',1.4,{seed:4});
  await fxDone(800,()=>{for(let i=0;i<3;i++){const a=R(0,TAU);emit({p:v(Math.cos(a)*.8,R(0,.3),Math.sin(a)*.8),v:v(0,R(1.5,2.5),0),c:pick(['#8ad0ff','#ffffff']),s:R(.06,.12),s1:0,l:.9,i:2.5,orb:{x:0,z:0,w:3}})}});mc.userData.kill(300);H.pose('ready',300)}
export async function victoryFx(pal){const H=A.hero,F=A.foe;if(fast())return;sfx('win');
  camTo(v(3,2.4,6),F.center(),500,{fov:48});
  await fxDone(1200,k=>{F.dead=easeIn(k);for(let i=0;i<8;i++)emit({p:F.center().add(v(R(-1.5,1.5),R(-1.5,1.5),R(-1.5,1.5)).multiplyScalar(1-k*.5)),v:v(R(-1,1),R(1,4),R(-1,1)),c:pick([pal.l,pal.m,'#ffffff']),s:R(.08,.2),s1:0,l:R(.6,1.4),i:2.4,t:Math.random()<.3?'star':undefined})});
  flash('#ffffff',.4);H.pose('victory',400);camTo(v(1.2,1.5,2.6),v(0,1.5,0),700,{fov:44});banner('VICTORY',{c:'#ffe39a',c2:'#ff9a2a',life:2.2,cls:'big'});
  if(!cam.lock)cam.orbit={c:v(0,1.4,0),a:.45,w:.25,r:2.8,h:.2};await wait(1400)}
export async function defeatFx(){const H=A.hero;if(fast())return;H.pose('down',500);camTo(v(1.5,1.2,2.2),v(0,.8,0),800,{fov:46});await wait(900)}
