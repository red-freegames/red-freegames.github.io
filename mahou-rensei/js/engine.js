// 描画エンジン：レンダラー・ポストエフェクト・カメラ・時間・パーティクル・画面上の文字
import * as THREE from './three.js';
export {THREE};
const V3=THREE.Vector3;
export const R=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0], TAU=Math.PI*2;
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,k)=>a+(b-a)*k;
export const easeOut=k=>1-Math.pow(1-k,3), easeIn=k=>k*k*k, easeIO=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2, easeBack=k=>1+2.7*Math.pow(k-1,3)+1.7*Math.pow(k-1,2);
export const fast=()=>!!window.__fast;

// ---------- 時間 ----------
// G.speed：タップで演出を早送り、slow：スローモーション、stop：ヒットストップ
export const G={t:0,rt:0,dt:0,speed:1,slow:1,slowT:0,stop:0};
const updaters=new Set();
export const onUpdate=f=>{updaters.add(f);return ()=>updaters.delete(f)};
let timers=[],fxs=[];
export function wait(ms){if(fast())return Promise.resolve();return new Promise(r=>timers.push({t:ms/1000,r}))}
// dur ミリ秒かけて fn(k,dt) を呼ぶ。k は 0→1
export function addFx(dur,fn,o={}){if(fast()){o.end&&o.end();return null}const e={t:0,d:Math.max(.001,dur/1000),fn,...o};fxs.push(e);return e}
export function fxDone(dur,fn,o){return new Promise(r=>{if(!addFx(dur,fn,{...o,end:()=>{o&&o.end&&o.end();r()}}))r()})}
export const slowmo=(f,ms)=>{if(fast())return;G.slow=f;G.slowT=ms/1000};
export const stop=ms=>{if(!fast())G.stop=Math.max(G.stop,ms/1000)};

// ---------- レンダラー ----------
export const scene=new THREE.Scene();
export const camera=new THREE.PerspectiveCamera(50,16/9,.1,900);
export let renderer=null;
let composer,bloom,post,cv,ov,W=960,H=540;
const POST={
  uniforms:{tDiffuse:{value:null},uT:{value:0},uAb:{value:0},uFlash:{value:0},uFlashC:{value:new THREE.Color(1,1,1)},uLines:{value:0},uBars:{value:0},uVig:{value:.55},uAsp:{value:16/9},uSat:{value:1.12},uTint:{value:new THREE.Color(1,1,1)}},
  vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float uT,uAb,uFlash,uLines,uBars,uVig,uAsp,uSat;uniform vec3 uFlashC,uTint;varying vec2 vUv;
  float h(float n){return fract(sin(n)*43758.5453);}
  void main(){vec2 c=vUv-.5;float r=length(c*vec2(uAsp,1.));
    vec2 off=c*uAb*.035;
    vec3 col=vec3(texture2D(tDiffuse,vUv+off).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-off).b);
    float l=dot(col,vec3(.299,.587,.114));col=mix(vec3(l),col,uSat)*uTint;
    col*=1.-uVig*smoothstep(.45,1.25,r);
    if(uLines>0.){float a=atan(c.y,c.x);float id=floor(a*95.);float n=h(id+floor(uT*24.)*13.7);
      float ln=step(.72,n)*smoothstep(.28,.95,r)*(.55+.45*h(id*3.1));col=mix(col,vec3(1.),ln*uLines*.75);}
    col=mix(col,uFlashC,clamp(uFlash,0.,1.));
    float bar=uBars*.11;if(vUv.y<bar||vUv.y>1.-bar)col=vec3(0.);
    gl_FragColor=vec4(col,1.);}`
};
export const post0={ab:0,flash:0,lines:0,bars:0,barsT:0,vig:.55};
export function init(canvas,overlay){
  cv=canvas;ov=overlay;
  renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  composer=new THREE.EffectComposer(renderer);
  composer.addPass(new THREE.RenderPass(scene,camera));
  bloom=new THREE.UnrealBloomPass(new THREE.Vector2(480,270),.5,.45,.9);
  composer.addPass(bloom);
  composer.addPass(new THREE.OutputPass());
  post=new THREE.ShaderPass(POST);composer.addPass(post);
  addEventListener('resize',resize);resize();
  requestAnimationFrame(frame);
}
export let DPR=1;
let ASPK=1;
export function resize(){
  const r=cv.getBoundingClientRect();if(!r.width)return;
  DPR=Math.min(window.devicePixelRatio||1,r.width<700?1.75:1.5);
  W=r.width;H=r.height>10?r.height:r.width*9/16;ASPK=Math.max(1,(16/9)/(W/H));
  const pw=Math.min(1700,Math.round(W*DPR));DPR=pw/W;
  renderer.setPixelRatio(DPR);renderer.setSize(W,H,false);composer.setPixelRatio(DPR);composer.setSize(W,H);
  bloom.resolution.set(W*DPR/2,H*DPR/2);
  camera.aspect=W/H;camera.updateProjectionMatrix();
  PS.forEach(p=>p.mat.uniforms.uScale.value=H*DPR/(2*Math.tan(camera.fov*Math.PI/360)));
}

// ---------- カメラ ----------
export const cam={pos:new V3(2,2.4,-4.4),look:new V3(0,1.4,9),tw:null,shake:0,fov:50,fovK:0,roll:0,rollT:0,drift:1,orbit:null};
export function camLock(p,l,fov){if(!p){cam.lock=null;return}cam.lock=true;cam.tw=null;cam.orbit=null;cam.pos.copy(p);cam.look.copy(l);if(fov)cam.fov=fov}
export function camSet(p,l,fov){if(cam.lock)return;cam.tw=null;cam.orbit=null;cam.pos.copy(p);cam.look.copy(l);if(fov)cam.fov=fov}
export function camTo(p,l,ms,o={}){if(cam.lock)return wait(ms);cam.orbit=null;cam.tw={p0:cam.pos.clone(),l0:cam.look.clone(),p1:p.clone(),l1:l.clone(),f0:cam.fov,f1:o.fov||cam.fov,t:0,d:Math.max(.001,ms/1000),e:o.ease||easeIO};if(fast()){cam.pos.copy(p);cam.look.copy(l);cam.tw=null}return wait(ms)}
export const shake=a=>{cam.shake=Math.max(cam.shake,a)};
export const punch=a=>{cam.fovK=Math.max(cam.fovK,a)};
export const flash=(c,a)=>{if(fast())return;POST.uniforms.uFlashC.value.set(c);post0.flash=Math.max(post0.flash,a*.45)};
export const aberr=a=>{post0.ab=Math.max(post0.ab,a)};
export const lines=(a)=>{post0.lines=a};
export const bars=on=>{post0.barsT=on?1:0};

// ---------- テクスチャ ----------
function ctex(sz,draw){const c=document.createElement('canvas');c.width=c.height=sz;draw(c.getContext('2d'),sz);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
export const TEX={
  soft:ctex(64,(g,s)=>{const r=g.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.25,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,s,s)}),
  star:ctex(64,(g,s)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.15,'rgba(255,255,255,.6)');r.addColorStop(.4,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,s,s);g.fillStyle='#fff';g.beginPath();g.moveTo(32,0);g.quadraticCurveTo(34,30,64,32);g.quadraticCurveTo(34,34,32,64);g.quadraticCurveTo(30,34,0,32);g.quadraticCurveTo(30,30,32,0);g.fill()}),
  smoke:ctex(64,(g,s)=>{for(let i=0;i<9;i++){const x=R(18,46),y=R(18,46),rr=R(10,20);const r=g.createRadialGradient(x,y,0,x,y,rr);r.addColorStop(0,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,s,s)}}),
  drop:ctex(64,(g,s)=>{const r=g.createLinearGradient(32,0,32,64);r.addColorStop(0,'rgba(255,255,255,0)');r.addColorStop(1,'rgba(255,255,255,1)');g.fillStyle=r;g.fillRect(29,0,6,64)})
};
const runeCache={};
export function runeTex(c1,c2,seed=1){const k=c1+c2+seed;if(runeCache[k])return runeCache[k];
  let s=seed*9301+49297;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280};
  const t=ctex(512,(g,S)=>{g.translate(256,256);g.lineCap='round';
    const ring=(r,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()};
    ring(246,6,c1);ring(232,2,c2);ring(170,4,c1);ring(160,1.5,c2);ring(80,3,c2);
    g.strokeStyle=c1;g.lineWidth=3;const n=6;g.beginPath();for(let i=0;i<=n*2;i++){const a=i*TAU*2/n/2+Math.PI/2;g.lineTo(Math.cos(a)*170,Math.sin(a)*170)}g.stroke();
    g.beginPath();for(let i=0;i<=n;i++){const a=i*TAU/n-Math.PI/2;g.lineTo(Math.cos(a)*230,Math.sin(a)*230)}g.stroke();
    g.strokeStyle=c2;g.lineWidth=3;
    for(let i=0;i<28;i++){const a=i/28*TAU;g.save();g.rotate(a);g.translate(0,-201);
      g.beginPath();const m=2+(rnd()*3|0);for(let j=0;j<m;j++){g.moveTo(R(-9,9)*0+(rnd()-.5)*16,(rnd()-.5)*18);g.lineTo((rnd()-.5)*16,(rnd()-.5)*18)}g.stroke();g.restore()}
    for(let i=0;i<6;i++){const a=i/6*TAU;g.beginPath();g.arc(Math.cos(a)*120,Math.sin(a)*120,14,0,TAU);g.stroke()}
  });runeCache[k]=t;return t}

// ---------- マテリアル ----------
const grad=(()=>{const d=new Uint8Array([70,70,70,255,150,150,150,255,255,255,255,255]);const t=new THREE.DataTexture(d,3,1);t.minFilter=t.magFilter=THREE.NearestFilter;t.needsUpdate=true;return t})();
export function toon(color,o={}){return new THREE.MeshToonMaterial({color,gradientMap:grad,...o})}
// 輪郭光（アニメ風のリムライト）を足す
export function addRim(m,c='#ffffff',i=.45,pw=3){if(m.userData.rim)return m;m.userData.rim={c:new THREE.Color(c),i,pw};
  m.onBeforeCompile=sh=>{sh.uniforms.rimC={value:m.userData.rim.c};sh.uniforms.rimI={value:i};sh.uniforms.rimP={value:pw};m.userData.rimU=sh.uniforms;
    sh.fragmentShader='uniform vec3 rimC;uniform float rimI,rimP;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','float rimF=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),rimP);outgoingLight+=rimC*rimF*rimI;\n#include <opaque_fragment>')};
  m.customProgramCacheKey=()=>'rim';m.needsUpdate=true;return m}
const OUT=new THREE.ShaderMaterial({uniforms:{w:{value:.025},c:{value:new THREE.Color('#0d0716')}},side:THREE.BackSide,
  vertexShader:`uniform float w;void main(){vec3 p=position+normal*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}`});
const outMats={};
export function outline(mesh,w=.025){const k=w.toFixed(3);if(!outMats[k]){outMats[k]=OUT.clone();outMats[k].uniforms.w.value=w}const o=new THREE.Mesh(mesh.geometry,outMats[k]);o.name='outline';mesh.add(o);return mesh}
// 発光（加算）
export function glowMat(color,o={}){return new THREE.MeshBasicMaterial({color,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,...o})}
// ふちが光る球
export function fresnelMat(color,power=2,intensity=2){return new THREE.ShaderMaterial({uniforms:{c:{value:new THREE.Color(color)},p:{value:power},i:{value:intensity},a:{value:1}},transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
  vertexShader:`varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 c;uniform float p,i,a;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),p);gl_FragColor=vec4(c*(f*i*.6+.12)*a,1.);}`})}
export const col=(c,m=1)=>new THREE.Color(c).multiplyScalar(m>1?1+(m-1)*.4:m);

// ---------- パーティクル ----------
class PSys{
  constructor(n,blend,tex){
    this.n=n;this.i=0;const g=new THREE.BufferGeometry();
    this.pos=new Float32Array(n*3);this.col=new Float32Array(n*3);this.size=new Float32Array(n);this.al=new Float32Array(n);
    this.vel=new Float32Array(n*3);this.life=new Float32Array(n);this.max=new Float32Array(n);this.s0=new Float32Array(n);this.s1=new Float32Array(n);this.a0=new Float32Array(n);this.gr=new Float32Array(n);this.dr=new Float32Array(n);this.c0=new Float32Array(n*3);
    this.orb=new Float32Array(n*4); // 渦：中心x,z,角速度,吸い込み
    g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('color',new THREE.BufferAttribute(this.col,3));
    g.setAttribute('size',new THREE.BufferAttribute(this.size,1));g.setAttribute('alpha',new THREE.BufferAttribute(this.al,1));
    this.geo=g;
    this.mat=new THREE.ShaderMaterial({uniforms:{uTex:{value:tex},uScale:{value:500}},transparent:true,depthWrite:false,blending:blend,
      vertexShader:`attribute float size;attribute float alpha;attribute vec3 color;varying vec3 vC;varying float vA;uniform float uScale;
        void main(){vC=color;vA=alpha;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*uScale/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:blend===THREE.AdditiveBlending?`uniform sampler2D uTex;varying vec3 vC;varying float vA;void main(){vec4 t=texture2D(uTex,gl_PointCoord);gl_FragColor=vec4(vC*t.a*vA*.6,1.);}`
        :`uniform sampler2D uTex;varying vec3 vC;varying float vA;void main(){vec4 t=texture2D(uTex,gl_PointCoord);gl_FragColor=vec4(vC,t.a*vA);}`});
    this.pts=new THREE.Points(g,this.mat);this.pts.frustumCulled=false;this.pts.renderOrder=5;scene.add(this.pts);
  }
  emit(o){
    const i=this.i;this.i=(this.i+1)%this.n;const p=o.p,v=o.v||ZERO,c=o.c;
    this.pos[i*3]=p.x;this.pos[i*3+1]=p.y;this.pos[i*3+2]=p.z;this.vel[i*3]=v.x;this.vel[i*3+1]=v.y;this.vel[i*3+2]=v.z;
    const m=o.i??1;this.c0[i*3]=c.r*m;this.c0[i*3+1]=c.g*m;this.c0[i*3+2]=c.b*m;
    this.life[i]=this.max[i]=o.l||1;this.s0[i]=o.s||.2;this.s1[i]=o.s1??o.s*.2;this.a0[i]=o.a??1;this.gr[i]=o.g||0;this.dr[i]=o.d??1.5;
    if(o.orb){this.orb[i*4]=o.orb.x;this.orb[i*4+1]=o.orb.z;this.orb[i*4+2]=o.orb.w||3;this.orb[i*4+3]=o.orb.pull||0}else this.orb[i*4+2]=0;
  }
  update(dt){
    for(let i=0;i<this.n;i++){
      if(this.life[i]<=0){if(this.al[i]!==0){this.al[i]=0;this.size[i]=0}continue}
      this.life[i]-=dt;const k=1-Math.max(0,this.life[i])/this.max[i];const j=i*3;
      const dr=Math.exp(-this.dr[i]*dt);this.vel[j]*=dr;this.vel[j+1]=this.vel[j+1]*dr-this.gr[i]*dt;this.vel[j+2]*=dr;
      if(this.orb[i*4+2]){const cx=this.orb[i*4],cz=this.orb[i*4+1],w=this.orb[i*4+2],pl=this.orb[i*4+3];let dx=this.pos[j]-cx,dz=this.pos[j+2]-cz;const a=w*dt,ca=Math.cos(a),sa=Math.sin(a);const nx=dx*ca-dz*sa,nz=dx*sa+dz*ca;const f=Math.max(0,1-pl*dt);this.pos[j]=cx+nx*f;this.pos[j+2]=cz+nz*f}
      this.pos[j]+=this.vel[j]*dt;this.pos[j+1]+=this.vel[j+1]*dt;this.pos[j+2]+=this.vel[j+2]*dt;
      this.size[i]=lerp(this.s0[i],this.s1[i],k);const fade=k<.1?k/.1:1-Math.pow((k-.1)/.9,2);this.al[i]=this.a0[i]*fade;
      this.col[j]=this.c0[j];this.col[j+1]=this.c0[j+1];this.col[j+2]=this.c0[j+2];
    }
    const a=this.geo.attributes;a.position.needsUpdate=a.color.needsUpdate=a.size.needsUpdate=a.alpha.needsUpdate=true;
  }
}
const ZERO=new V3();
const PS=[];
let PA,PSM,PST;
export function initParticles(){PA=new PSys(4000,THREE.AdditiveBlending,TEX.soft);PST=new PSys(800,THREE.AdditiveBlending,TEX.star);PSM=new PSys(900,THREE.NormalBlending,TEX.smoke);PSM.pts.renderOrder=4;PS.push(PA,PST,PSM);resize()}
const _c=new THREE.Color();
export function emit(o){if(fast())return;const c=o.c instanceof THREE.Color?o.c:_c.set(o.c||'#fff');const ps=o.t==='smoke'?PSM:o.t==='star'?PST:PA;ps.emit({...o,c})}
// p の周りにはじける粒
export function burst(p,colors,n=30,sp=4,o={}){if(fast())return;for(let i=0;i<n;i++){const d=new V3(R(-1,1),R(-.6,1),R(-1,1)).normalize().multiplyScalar(sp*R(.3,1));emit({p,v:d,c:pick(colors),s:o.s||R(.12,.3),s1:0,l:R(.4,1)*(o.l||1),g:o.g??3,d:o.d??2,i:o.i??2.2,t:o.t})}}

// ---------- 一時的な光 ----------
const LP=[];
export function initLights(){for(let i=0;i<4;i++){const l=new THREE.PointLight(0xffffff,0,12,1.6);l.userData.t=0;scene.add(l);LP.push(l)}}
export function light(p,c,inten=30,dist=12,ms=500){if(fast())return;const l=LP.reduce((a,b)=>a.userData.t<b.userData.t?a:b);l.position.copy(p);l.color.set(c);l.distance=dist;inten*=.55;l.userData={t:ms/1000,d:ms/1000,i:inten};l.intensity=inten}

// ---------- 画面の文字 ----------
const _v=new V3();
export function project(p){_v.copy(p).project(camera);return {x:(_v.x+1)/2*W,y:(1-_v.y)/2*H,vis:_v.z<1}}
export function ftext(t,p,c='#fff',s=30,life=1.1,cls=''){if(fast())return;const q=project(p);const d=document.createElement('div');d.className='ft '+cls;d.textContent=t;d.style.cssText=`left:${q.x+R(-14,14)}px;top:${q.y}px;color:${c};font-size:${s*W/960}px;animation-duration:${life}s`;ov.append(d);setTimeout(()=>d.remove(),life*1000)}
let banEl=null;
export function banner(t,o={}){if(fast())return;banEl&&banEl.remove();const d=document.createElement('div');d.className='ban '+(o.cls||'');d.style.setProperty('--c',o.c||'#ffe39a');d.style.setProperty('--c2',o.c2||'#ff9a2a');
  d.innerHTML=`<div class="bt"></div>${o.sub?'<div class="bs"></div>':''}`;d.querySelector('.bt').textContent=t;if(o.sub)d.querySelector('.bs').textContent=o.sub;
  d.style.animationDuration=(o.life||1.6)+'s';ov.append(d);banEl=d;setTimeout(()=>d.remove(),(o.life||1.6)*1000)}
export function chant(t,c='#fff'){if(fast())return;const d=document.createElement('div');d.className='chant';d.textContent=t;d.style.color=c;ov.append(d);setTimeout(()=>d.remove(),1300)}

// ---------- メインループ ----------
let last=0;const sh=new V3();
function frame(ts){
  requestAnimationFrame(frame);
  try{
    const rdt=Math.min(.05,(ts-last)/1000||.016);last=ts;G.rt+=rdt;
    if(G.slowT>0){G.slowT-=rdt;if(G.slowT<=0)G.slow=1}
    let dt=rdt*G.speed*G.slow;if(G.stop>0){G.stop-=rdt;dt=0}
    G.dt=dt;G.t+=dt;
    for(const t of timers)t.t-=dt;
    const done=timers.filter(t=>t.t<=0);timers=timers.filter(t=>t.t>0);done.forEach(t=>t.r());
    const live=[];for(const e of fxs){e.t+=dt;const k=Math.min(1,e.t/e.d);try{e.fn(k,dt,e)}catch(err){console.error(err)}if(k<1)live.push(e);else e.end&&e.end()}fxs=live;
    for(const f of updaters)f(dt,rdt);
    for(const p of PS)p.update(dt);
    for(const l of LP){if(l.userData.t>0){l.userData.t-=dt;l.intensity=l.userData.i*Math.max(0,l.userData.t/l.userData.d)}else l.intensity=0}
    // カメラ
    if(cam.tw){const w=cam.tw;w.t+=dt;const k=Math.min(1,w.t/w.d),e=w.e(k);cam.pos.lerpVectors(w.p0,w.p1,e);cam.look.lerpVectors(w.l0,w.l1,e);cam.fov=lerp(w.f0,w.f1,e);if(k>=1)cam.tw=null}
    if(cam.orbit){const o=cam.orbit;o.a+=o.w*rdt;cam.pos.set(o.c.x+Math.sin(o.a)*o.r,o.c.y+o.h,o.c.z+Math.cos(o.a)*o.r);cam.look.copy(o.c)}
    cam.shake*=Math.exp(-rdt*7);cam.fovK*=Math.exp(-rdt*6);
    const s=cam.shake*.012,tt=G.rt;sh.set((Math.random()-.5)*s,(Math.random()-.5)*s,(Math.random()-.5)*s);
    camera.position.copy(cam.pos).add(sh);camera.position.x+=Math.sin(tt*.7)*.03*cam.drift;camera.position.y+=Math.sin(tt*.9)*.025*cam.drift;
    camera.lookAt(cam.look);camera.rotation.z+=cam.roll;
    const f0=cam.fov-cam.fovK*12;const fv=ASPK>1.001?2*Math.atan(Math.tan(f0*Math.PI/360)*ASPK)*180/Math.PI:f0;if(Math.abs(camera.fov-fv)>.01){camera.fov=fv;camera.updateProjectionMatrix()}
    // ポスト
    post0.ab*=Math.exp(-rdt*5);post0.flash*=Math.exp(-rdt*7);post0.bars=lerp(post0.bars,post0.barsT,1-Math.exp(-rdt*6));
    const u=POST.uniforms;u.uT.value=G.rt;u.uAb.value=post0.ab;u.uFlash.value=post0.flash;u.uLines.value=post0.lines;u.uBars.value=post0.bars;u.uAsp.value=W/H;
    composer.render(rdt);
  }catch(err){console.error(err)}
}
export const postU=POST.uniforms;
export function setBloom(s,th){bloom.strength=s;if(th!=null)bloom.threshold=th}
