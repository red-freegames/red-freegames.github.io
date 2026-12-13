// 主人公（魔法使い）と敵の3Dモデル
import {THREE,scene,R,pick,TAU,lerp,clamp,easeOut,toon,outline,glowMat,fresnelMat,emit,onUpdate,G,fast,camera} from './engine.js';
import {W,FOE_POS,rockGeo} from './world.js';
const V3=THREE.Vector3,Q=THREE.Quaternion;
const DOWN=new V3(0,-1,0);
const cap=(r,l,s=8)=>new THREE.CapsuleGeometry(r,l,4,s);
const sph=(r,w=20,h=14)=>new THREE.SphereGeometry(r,w,h);
function M(geo,mat,x=0,y=0,z=0,ol=.018){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=true;if(ol)outline(m,ol);return m}

// ================= 主人公 =================
// 手の位置（主人公の足元が原点・前が+Z・左手が+X）で姿勢を決める
const POSES={
  idle:{L:[.29,.86,.02],pL:[.6,-.2,-1],sp:[.02,0,0],hip:0,st:.07,kn:.05,hd:[0,0,0]},
  ready:{L:[.36,1.05,.24],pL:[1,-.4,-.6],sp:[.08,0,0],hip:-.03,st:.16,kn:.25,hd:[.05,0,0]},
  spread:{L:[.66,1.36,.22],pL:[0,-1,-.4],sp:[-.1,0,0],hip:-.05,st:.2,kn:.3,hd:[-.08,0,0],palm:1},
  raise:{L:[.32,2.08,.12],pL:[1,0,.2],sp:[-.18,0,0],hip:-.02,st:.18,kn:.2,hd:[-.35,0,0]},
  clap:{L:[.03,1.34,.38],pL:[1,-.8,-.2],sp:[.12,0,0],hip:-.08,st:.22,kn:.4,hd:[.12,0,0]},
  thrust:{L:[.08,1.42,.72],pL:[1,-1,0],sp:[.22,0,0],hip:-.1,st:.26,kn:.45,hd:[.05,0,0],lunge:1},
  sky:{L:[.1,2.1,.35],pL:[1,0,0],sp:[-.25,0,0],hip:-.05,st:.22,kn:.3,hd:[-.4,0,0]},
  slam:{L:[.1,.9,.55],pL:[1,0,0],sp:[.4,0,0],hip:-.25,st:.3,kn:.9,hd:[.2,0,0],lunge:1},
  guard:{L:[-.08,1.46,.32],R:[.1,1.36,.36],pL:[1,-1,0],sp:[.1,0,0],hip:-.08,st:.22,kn:.4,hd:[.1,0,0]},
  hurt:{L:[.36,1.02,-.12],pL:[1,0,-1],sp:[-.3,0,0],hip:-.04,st:.12,kn:.2,hd:[-.25,0,0]},
  victory:{L:[.27,.92,.06],R:[-.16,2.12,.08],pL:[.3,0,-1],pR:[-1,0,0],sp:[-.06,0,0],hip:0,st:.12,kn:.05,hd:[-.2,0,0]},
  down:{L:[.3,.55,.3],pL:[1,0,0],sp:[.5,0,0],hip:-.42,st:.2,kn:1.6,hd:[.4,0,0]}
};
const mirror=a=>[-a[0],a[1],a[2]];
export class Hero{
  constructor(){
    const g=this.g=new THREE.Group();
    const skin=toon('#ffd9c4'),hair=toon('#e9eeff'),coat=toon('#26357a'),coat2=toon('#151c44'),trim=toon('#f0c050'),pants=toon('#1c1c30'),boot=toon('#3a2416'),glove=toon('#2a2c48');
    this.mats=[skin,hair,coat,coat2,trim,pants,boot,glove];
    this.hips=new THREE.Group();this.hips.position.y=.95;g.add(this.hips);
    this.hips.add(M(cap(.15,.1),pants,0,0,0));
    // 脚
    this.th=[];this.kn=[];
    for(const s of[1,-1]){const t=new THREE.Group();t.position.set(s*.1,-.02,0);this.hips.add(t);t.add(M(cap(.075,.3),pants,0,-.22,0));
      const k=new THREE.Group();k.position.y=-.44;t.add(k);k.add(M(cap(.065,.3),pants,0,-.2,0));k.add(M(new THREE.BoxGeometry(.12,.12,.24),boot,0,-.43,.05));k.add(M(cap(.07,.12),boot,0,-.3,0));
      this.th.push(t);this.kn.push(k)}
    // 胴
    const sp=this.spine=new THREE.Group();sp.position.y=.04;this.hips.add(sp);
    const torso=M(cap(.16,.26,10),coat,0,.3,0);torso.scale.set(1.1,1,.78);sp.add(torso);
    sp.add(M(new THREE.TorusGeometry(.17,.025,6,20).rotateX(Math.PI/2),trim,0,.1,0,0));
    const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.19,.36,.62,14,1,true),coat2);skirt.material.side=THREE.DoubleSide;skirt.position.y=-.24;skirt.castShadow=true;sp.add(skirt);this.skirt=skirt;
    sp.add(M(new THREE.CylinderGeometry(.11,.15,.14,12,1,true),coat2,0,.52,-.01,.012));// 立ち襟
    // 頭
    const hd=this.head=new THREE.Group();hd.position.y=.56;sp.add(hd);
    hd.add(M(sph(.135),skin,0,.13,0));
    const hb=M(sph(.15),hair,0,.17,-.025);hb.scale.set(1,.95,1.02);hd.add(hb);
    const spike=(x,y,z,rx,rz,l=.24,r=.06)=>{const c=M(new THREE.ConeGeometry(r,l,6),hair,x,y,z,.012);c.rotation.set(rx,0,rz);hd.add(c)};
    for(let i=0;i<7;i++){const a=(i/6-.5)*1.9;spike(Math.sin(a)*.1,.22,-.09,-1.9,a*.9,.3)}
    for(let i=0;i<5;i++){const a=(i/4-.5)*1.6;spike(Math.sin(a)*.12,.3,-.02,-.9,a*1.1,.26)}
    for(let i=0;i<4;i++){const x=(i/3-.5)*.17;spike(x,.2,.12,2.5+R(-.1,.1),x*1.5,.15,.05)}
    spike(.13,.12,.02,3.1,.3,.16,.04);spike(-.13,.12,.02,3.1,-.3,.16,.04);
    this.eyeMat=new THREE.MeshBasicMaterial({color:'#20264a'});
    for(const s of[1,-1]){const e=new THREE.Mesh(sph(.024,10,8),this.eyeMat);e.scale.set(.75,1.2,.4);e.position.set(s*.048,.13,.124);hd.add(e)}
    // 腕
    this.arm={};
    for(const [k,s] of[['L',1],['R',-1]]){
      const sh=new THREE.Group();sh.position.set(s*.22,.44,0);sp.add(sh);sh.add(M(sph(.075),coat,0,0,0));
      sh.add(M(cap(.058,.2),coat,0,-.14,0));
      const el=new THREE.Group();el.position.y=-.28;sh.add(el);el.add(M(cap(.05,.18),coat,0,-.12,0));el.add(M(new THREE.CylinderGeometry(.07,.06,.07,10),trim,0,-.2,0,.012));
      const hand=new THREE.Group();hand.position.y=-.26;el.add(hand);const hm=M(sph(.058),glove,0,-.04,0,.012);hm.scale.set(.9,1.15,.6);hand.add(hm);
      const palm=new THREE.Object3D();palm.position.set(0,-.07,.05);hand.add(palm);
      this.arm[k]={sh,el,hand,palm,s}}
    // マフラー
    this.scarf=[0,1].map(i=>this.makeScarf(i?.05:-.05,i));
    // 足元の影
    g.traverse(o=>{if(o.isMesh&&o.name!=='outline')o.castShadow=true});
    // 状態
    this.cur=JSON.parse(JSON.stringify(POSES.idle));this.from=null;this.to=POSES.idle;this.k=1;this.dur=.3;this.name='idle';
    this.eyeGlow=0;this.eyeC=new THREE.Color('#ffffff');this.hurtT=0;this.lunge=0;
    this.aura=null;this.auraK=0;
    scene.add(g);
    this.tmp={S:new V3(),T:new V3(),u:new V3(),f:new V3(),p:new V3(),q:new Q(),qi:new Q()};
  }
  makeScarf(ox,i){
    const n=13,pts=[],old=[];for(let j=0;j<n;j++){pts.push(new V3(ox,1.45-j*.02,-.12-j*.09));old.push(pts[j].clone())}
    const geo=new THREE.BufferGeometry();const pos=new Float32Array(n*2*3);geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const idx=[];for(let j=0;j<n-1;j++){const a=j*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}geo.setIndex(idx);
    const mat=toon('#d42a40',{side:THREE.DoubleSide});const m=new THREE.Mesh(geo,mat);m.castShadow=true;m.frustumCulled=false;scene.add(m);
    return {pts,old,geo,pos,m,ox,n,seg:i?.085:.1,w:i?.075:.09}
  }
  pose(name,ms=300){const p=POSES[name];if(!p)return;this.from=JSON.parse(JSON.stringify(this.cur));this.to=p;this.k=0;this.dur=Math.max(.001,ms/1000);this.name=name;if(fast())this.k=1}
  // 手のひら（ワールド座標）
  palm(k,out=new V3()){return this.arm[k].palm.getWorldPosition(out)}
  chest(out=new V3()){return this.spine.localToWorld(out.set(0,.32,.25))}
  headTop(out=new V3()){return this.head.localToWorld(out.set(0,.55,0))}
  handsMid(out=new V3()){const a=this.palm('L'),b=this.palm('R');return out.copy(a).add(b).multiplyScalar(.5)}
  solve(k,target,pole){
    const A=this.arm[k],t=this.tmp;
    this.g.updateMatrixWorld(true);
    const S=A.sh.getWorldPosition(t.S),T=this.g.localToWorld(t.T.set(...target));
    const a=.28,b=.3;const d=Math.min(S.distanceTo(T),a+b-.005);
    const dir=t.f.subVectors(T,S).normalize();
    const P=this.g.localToWorld(t.p.set(...pole)).sub(this.g.getWorldPosition(new V3())).normalize();
    const pp=P.clone().addScaledVector(dir,-P.dot(dir)).normalize();
    const al=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));
    const u=t.u.copy(dir).multiplyScalar(Math.cos(al)).addScaledVector(pp,Math.sin(al)).normalize();
    // 親（胴）の回転を打ち消す
    const pq=A.sh.parent.getWorldQuaternion(t.q);const pqi=t.qi.copy(pq).invert();
    const ul=u.clone().applyQuaternion(pqi);A.sh.quaternion.setFromUnitVectors(DOWN,ul);
    const E=S.clone().addScaledVector(u,a);const fdir=T.clone().sub(E).normalize();
    const sq=A.sh.getWorldQuaternion(new Q()).invert();A.el.quaternion.setFromUnitVectors(DOWN,fdir.applyQuaternion(sq));
  }
  update(dt){
    // 姿勢の補間
    if(this.k<1){this.k=Math.min(1,this.k+dt/this.dur);const e=easeOut(this.k),f=this.from,to=this.to;
      const L=(a,b)=>a.map((v,i)=>lerp(v,b[i],e));
      this.cur={L:L(f.L,to.L),R:L(f.R||mirror(f.L),to.R||mirror(to.L)),pL:L(f.pL,to.pL),pR:L(f.pR||mirror(f.pL),to.pR||mirror(to.pL)),sp:L(f.sp,to.sp),hd:L(f.hd,to.hd),hip:lerp(f.hip,to.hip,e),st:lerp(f.st,to.st,e),kn:lerp(f.kn,to.kn,e),lunge:lerp(f.lunge||0,to.lunge||0,e)}}
    const c=this.cur,t=G.t;const br=Math.sin(t*2.2)*.012;
    this.hurtT=Math.max(0,this.hurtT-dt*2.5);
    this.hips.position.y=.95+c.hip+br*.5-this.hurtT*.05;this.hips.position.z=(c.lunge||0)*.18-this.hurtT*.25;
    this.spine.rotation.set(c.sp[0]-this.hurtT*.4+br,c.sp[1],c.sp[2]);this.head.rotation.set(c.hd[0],c.hd[1],c.hd[2]);
    for(let i=0;i<2;i++){const s=i?-1:1;this.th[i].rotation.set(-c.kn*.55,0,s*c.st);this.kn[i].rotation.x=c.kn;}
    // 脚の補正（ひざを曲げたぶん腰が下がる）
    const L=c.L.slice(),Rr=(c.R||mirror(c.L)).slice();const bob=Math.sin(t*2.2)*.01;L[1]+=bob;Rr[1]+=bob;
    const hl=this.hurtT*.1;L[2]-=hl;Rr[2]-=hl;
    this.solve('L',L,c.pL);this.solve('R',Rr,c.pR||mirror(c.pL));
    // 手首
    for(const k of['L','R'])this.arm[k].hand.rotation.set(0,0,0);
    // 目
    this.eyeGlow=Math.max(0,this.eyeGlow-dt*.6);
    if(this.eyeGlow>.02)this.eyeMat.color.copy(this.eyeC).multiplyScalar(1+this.eyeGlow*4);else this.eyeMat.color.set('#20264a');
    // マフラー（ベルレ積分）
    this.g.updateMatrixWorld(true);
    for(const S of this.scarf)this.stepScarf(S,dt);
    // オーラ
    if(this.aura){const a=this.aura;a.m.material.uniforms.t.value=t;a.m.material.uniforms.a.value=lerp(a.m.material.uniforms.a.value,a.on?a.int:0,1-Math.exp(-dt*6));a.m.position.copy(this.g.position);
      if(a.on&&!fast()){const n=Math.ceil(dt*60*a.int*2);for(let i=0;i<n;i++){const an=R(0,TAU),r=R(.3,.6);emit({p:new V3(this.g.position.x+Math.sin(an)*r,R(0,.4),this.g.position.z+Math.cos(an)*r),v:new V3(0,R(2,4),0),c:pick(a.cs),s:R(.06,.14),l:R(.4,.9),i:2.5,d:.5})}}}
  }
  stepScarf(S,dt){
    if(dt<=0)return;const anc=this.spine.localToWorld(new V3(S.ox,.5,-.13));
    const wind=new V3(W.windDir.x,0,W.windDir.y).multiplyScalar(W.wind*6);const back=new V3(0,0,-1).applyQuaternion(this.g.quaternion).multiplyScalar(2+this.gust*14);
    const t=G.t;const h=Math.min(dt,1/30);
    for(let j=1;j<S.n;j++){const p=S.pts[j],o=S.old[j];const v=p.clone().sub(o).multiplyScalar(.97);o.copy(p);
      const fl=Math.sin(t*7+j*.7+S.ox*30)*(1.5+this.gust*6+W.wind*2);
      p.add(v).add(new V3(fl*.3,-7+this.gust*4,fl*.2).add(wind).add(back).multiplyScalar(h*h));if(p.y<.04)p.y=.04}
    S.pts[0].copy(anc);
    for(let it=0;it<4;it++)for(let j=1;j<S.n;j++){const a=S.pts[j-1],b=S.pts[j];const d=b.clone().sub(a);const L=d.length()||1e-4;const df=(L-S.seg)/L;if(j===1)b.addScaledVector(d,-df);else{a.addScaledVector(d,df*.5);b.addScaledVector(d,-df*.5)}}
    const side=new V3(1,0,0).applyQuaternion(this.g.quaternion);
    for(let j=0;j<S.n;j++){const p=S.pts[j];const w=S.w*(1-j/S.n*.3);S.pos.set([p.x-side.x*w/2,p.y,p.z-side.z*w/2,p.x+side.x*w/2,p.y,p.z+side.z*w/2],j*6)}
    S.geo.attributes.position.needsUpdate=true;S.geo.computeVertexNormals();S.geo.computeBoundingSphere();
  }
  setAura(on,cs=['#ffffff'],int=1){
    if(!this.aura){const mat=new THREE.ShaderMaterial({uniforms:{t:{value:0},a:{value:0},c1:{value:new THREE.Color()},c2:{value:new THREE.Color()}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
        vertexShader:`varying vec2 vU;varying vec3 vN;varying vec3 vV;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
        fragmentShader:`uniform float t,a;uniform vec3 c1,c2;varying vec2 vU;varying vec3 vN;varying vec3 vV;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){float fl=n(vec2(vU.x*10.,vU.y*3.-t*3.))*.7+n(vec2(vU.x*22.,vU.y*6.-t*5.))*.5;float e=pow(1.-abs(dot(vN,vV)),1.5);float v=smoothstep(.35,1.,fl*(1.15-vU.y))*e*(1.-vU.y);gl_FragColor=vec4(mix(c1,c2,vU.y)*v*a*2.2,1.);}`});
      const m=new THREE.Mesh(new THREE.CylinderGeometry(.5,.62,2.4,24,1,true),mat);m.position.y=0;m.geometry.translate(0,1.2,0);m.renderOrder=6;scene.add(m);this.aura={m,on:false,int:1,cs}}
    const a=this.aura;a.on=on;a.int=int;a.cs=cs;if(on){a.m.material.uniforms.c1.value.set(cs[0]).multiplyScalar(1.4);a.m.material.uniforms.c2.value.set(cs[1]||cs[0])}
  }
  hurt(){this.hurtT=1}
}
Hero.prototype.gust=0;

// ================= 敵 =================
function eyeTex(iris,slit){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#f4eef0';g.fillRect(0,0,256,256);
  g.strokeStyle='rgba(200,30,40,.5)';g.lineWidth=2;for(let i=0;i<14;i++){g.beginPath();let x=R(0,256),y=i%2?0:256;g.moveTo(x,y);for(let j=0;j<5;j++){x+=R(-20,20);y+=(i%2?1:-1)*R(10,24);g.lineTo(x,y)}g.stroke()}
  const r=g.createRadialGradient(128,128,10,128,128,70);r.addColorStop(0,'#fff');r.addColorStop(.25,iris);r.addColorStop(1,'#1a0420');g.fillStyle=r;g.beginPath();g.arc(128,128,68,0,TAU);g.fill();
  g.fillStyle='#050008';g.beginPath();if(slit)g.ellipse(128,128,12,52,0,0,TAU);else g.arc(128,128,26,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(105,100,12,0,TAU);g.fill();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function wingGeo(span,h,n=4,bat=true){const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(span*.35,h*.55);s.lineTo(span,h*.4);
  for(let i=n;i>0;i--){const x=span*i/n,x2=span*(i-1)/n;s.quadraticCurveTo((x+x2)/2,bat?-h*.05:-h*.3,x2,i>1?(bat?-h*.1:-h*.35)*(i/n):0)}
  const g=new THREE.ShapeGeometry(s);return g}
function cartoonEyes(g,y,z,sep,r,pupil='#120818',white='#ffffff'){const w=toon(white),p=new THREE.MeshBasicMaterial({color:pupil});const out=[];
  for(const s of[1,-1]){const e=M(sph(r),w,s*sep,y,z,.012);const pu=new THREE.Mesh(sph(r*.55),p);pu.position.set(0,0,r*.6);pu.scale.z=.5;e.add(pu);const hl=new THREE.Mesh(sph(r*.18),new THREE.MeshBasicMaterial({color:'#fff'}));hl.position.set(-r*.25,r*.3,r*.9);e.add(hl);g.add(e);out.push(e)}return out}
function glowEyes(g,y,z,sep,r,c){const m=new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3)});for(const s of[1,-1]){const e=new THREE.Mesh(sph(r,10,8),m);e.position.set(s*sep,y,z);e.scale.set(1.3,.7,.5);g.add(e)}}

const SPEC={
  dummy(g,P){const wood=toon('#7a5230');g.add(M(new THREE.CylinderGeometry(.08,.1,2.6,8),wood,0,1.3,0));const bar=M(new THREE.CylinderGeometry(.06,.06,1.8,8),wood,0,1.9,0);bar.rotation.z=Math.PI/2;g.add(bar);
    const ct=document.createElement('canvas');ct.width=ct.height=128;const c=ct.getContext('2d');c.fillStyle='#e8d0a0';c.fillRect(0,0,128,128);['#d02a2a','#f4ead0','#d02a2a','#f4ead0','#d02a2a'].forEach((cc,i)=>{c.fillStyle=cc;c.beginPath();c.arc(64,64,56-i*12,0,TAU);c.fill()});
    const tx=new THREE.CanvasTexture(ct);tx.colorSpace=THREE.SRGBColorSpace;
    const body=M(new THREE.CylinderGeometry(.42,.36,1,14),[toon('#d8c090'),toon('#d8c090'),toon('#d8c090')],0,1.5,0);
    const tgt=new THREE.Mesh(new THREE.CircleGeometry(.34,24),new THREE.MeshToonMaterial({map:tx}));tgt.position.set(0,1.5,.43);g.add(body,tgt);
    const head=M(sph(.3),toon('#e8d4a0'),0,2.3,0);g.add(head);const k=new THREE.MeshBasicMaterial({color:'#2a1a10'});
    for(const s of[1,-1])for(const r of[.7,-.7]){const b=new THREE.Mesh(new THREE.BoxGeometry(.1,.02,.02),k);b.position.set(s*.1,2.34,.28);b.rotation.z=r;g.add(b)}
    for(let i=0;i<8;i++){const st=M(new THREE.ConeGeometry(.04,.35,4),toon('#e0c070'),R(-.3,.3),1.0,R(-.2,.2),0);st.rotation.z=R(-.3,.3);g.add(st)}
    return {h:2.6,c:1.6,r:.6,upd(t){g.rotation.z=Math.sin(t*1.3)*.02}}},
  blob(g,P){const body=M(sph(1,32,20),toon(P.m),0,.9,0,.03);body.scale.set(1.25,.95,1.2);g.add(body);
    const hl=new THREE.Mesh(sph(.25),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.7}));hl.position.set(-.45,.6,.55);hl.scale.set(1,.6,.4);body.add(hl);
    const f=new THREE.Group();f.position.set(0,.95,1.02);g.add(f);cartoonEyes(f,.12,0,.3,.14);
    const mo=M(new THREE.TorusGeometry(.12,.025,6,12,Math.PI),new THREE.MeshBasicMaterial({color:'#0a2050'}),0,-.15,.04,0);mo.rotation.z=Math.PI;f.add(mo);
    return {h:1.9,c:.9,r:1.3,upd(t){const s=Math.sin(t*3.2);body.scale.set(1.25-s*.05,.95+s*.07,1.2-s*.05);f.position.y=.95+s*.06}}},
  bat(g,P){const b=new THREE.Group();b.position.y=2.2;g.add(b);const m=toon(P.m),d=toon(P.d,{side:THREE.DoubleSide});
    const body=M(sph(.5),m,0,0,0,.025);body.scale.set(1,1.1,.9);b.add(body);
    for(const s of[1,-1]){const e=M(new THREE.ConeGeometry(.16,.45,6),m,s*.25,.55,0);e.rotation.z=-s*.3;b.add(e)}
    glowEyes(b,.08,.42,.17,.07,P.e);const fang=toon('#ffffff');for(const s of[1,-1])b.add(M(new THREE.ConeGeometry(.03,.1,4).rotateX(Math.PI),fang,s*.07,-.18,.42,0));
    const wings=[];for(const s of[1,-1]){const w=new THREE.Group();w.position.set(s*.35,.1,0);b.add(w);const wm=new THREE.Mesh(wingGeo(1.8,1,4),d);wm.castShadow=true;if(s<0)wm.scale.x=-1;w.add(wm);wings.push([w,s])}
    return {h:2.8,c:2.2,r:1,upd(t){b.position.y=2.2+Math.sin(t*4)*.18;for(const [w,s] of wings)w.rotation.y=s*Math.sin(t*12)*.7}}},
  wisp(g,P){const b=new THREE.Group();b.position.y=1.6;g.add(b);
    const core=new THREE.Mesh(sph(.6),new THREE.MeshToonMaterial({color:P.l,emissive:P.m,emissiveIntensity:1.2}));b.add(core);
    const shell=new THREE.Mesh(sph(.95),fresnelMat(P.m,1.6,2.5));b.add(shell);
    const fl=[];for(let i=0;i<7;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(.35,1.4,8),glowMat(new THREE.Color(P.m).multiplyScalar(1.5),{opacity:.55}));const a=i/7*TAU;c.position.set(Math.sin(a)*.3,.7,Math.cos(a)*.3);b.add(c);fl.push(c)}
    const f=new THREE.Group();f.position.set(0,0,.55);b.add(f);const k=new THREE.MeshBasicMaterial({color:P.e});for(const s of[1,-1]){const e=new THREE.Mesh(sph(.08),k);e.scale.set(.8,1.4,.4);e.position.set(s*.18,.05,0);f.add(e)}
    return {h:3,c:1.6,r:1,upd(t){b.position.y=1.6+Math.sin(t*2)*.15;fl.forEach((c,i)=>{c.scale.y=1+Math.sin(t*9+i*2)*.3;c.rotation.z=Math.sin(t*5+i)*.2});if(!fast()&&Math.random()<.5)emit({p:new V3(R(-.4,.4),b.position.y+.4,FOE_POS.z+R(-.4,.4)),v:new V3(0,R(1,2),0),c:pick([P.m,P.l]),s:R(.1,.25),l:.7,i:2.5,d:.5})}}},
  golem(g,P){const m=toon(P.m),d=toon(P.d),eg=new THREE.MeshBasicMaterial({color:new THREE.Color(P.e).multiplyScalar(3)});
    const body=M(rockGeo(1.1,1),m,0,2.1,0,.03);body.scale.set(1.15,1,.85);g.add(body);
    const head=M(rockGeo(.5,1),d,0,3.25,.2,.03);g.add(head);const eye=new THREE.Mesh(new THREE.BoxGeometry(.5,.1,.1),eg);eye.position.set(0,3.3,.62);g.add(eye);
    const arms=[];for(const s of[1,-1]){const a=new THREE.Group();a.position.set(s*1.25,2.6,0);g.add(a);a.add(M(rockGeo(.45,0),d,0,0,0,.025));a.add(M(rockGeo(.38,0),m,s*.1,-.8,.1,.025));a.add(M(rockGeo(.55,0),d,s*.15,-1.6,.25,.025));arms.push([a,s])}
    for(const s of[1,-1])g.add(M(rockGeo(.45,0),d,s*.55,.5,0,.025));
    for(let i=0;i<6;i++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(.12),eg);c.position.set(R(-.7,.7),R(1.6,2.6),.85);g.add(c)}
    return {h:3.8,c:2.1,r:1.5,upd(t){const s=Math.sin(t*1.6);body.position.y=2.1+s*.04;head.position.y=3.25+s*.05;arms.forEach(([a,k])=>a.rotation.x=Math.sin(t*1.6+k)*.08)}}},
  plant(g,P){const st=toon('#2a7a3a'),m=toon(P.m),l=toon(P.l),tooth=toon('#fff8e0'),inner=toon('#5a0a1a');
    const curve=new THREE.CatmullRomCurve3([new V3(0,0,0),new V3(.3,.8,-.2),new V3(-.2,1.6,.1),new V3(0,2.3,.2)]);g.add(M(new THREE.TubeGeometry(curve,20,.16,8),st,0,0,0,.02));
    for(let i=0;i<5;i++){const lf=M(sph(.6),st,0,.1,0,.02);lf.scale.set(1,.15,.45);const a=i/5*TAU;lf.position.set(Math.sin(a)*.8,.15,Math.cos(a)*.8);lf.rotation.y=a+Math.PI/2;g.add(lf)}
    const hd=new THREE.Group();hd.position.set(0,2.6,.3);g.add(hd);
    const up=new THREE.Group(),lo=new THREE.Group();hd.add(up,lo);
    const top=M(new THREE.SphereGeometry(.85,24,12,0,TAU,0,Math.PI/2),m,0,0,0,.025);up.add(top);const bot=M(new THREE.SphereGeometry(.85,24,12,0,TAU,Math.PI/2,Math.PI/2),m,0,0,0,.025);lo.add(bot);
    const ins=new THREE.Mesh(new THREE.CircleGeometry(.8,20).rotateX(Math.PI/2),inner);up.add(ins);const ins2=new THREE.Mesh(new THREE.CircleGeometry(.8,20).rotateX(-Math.PI/2),inner);lo.add(ins2);
    for(let i=0;i<9;i++){const a=(i/8-.5)*2.6;const t1=new THREE.Mesh(new THREE.ConeGeometry(.07,.25,4).rotateX(Math.PI),tooth);t1.position.set(Math.sin(a)*.72,-.1,Math.cos(a)*.72);up.add(t1);const t2=new THREE.Mesh(new THREE.ConeGeometry(.07,.22,4),tooth);t2.position.set(Math.sin(a+.15)*.72,.1,Math.cos(a+.15)*.72);lo.add(t2)}
    for(let i=0;i<7;i++){const s=new THREE.Mesh(sph(.12,8,6),l);const a=R(0,TAU),b=R(.2,1.2);s.position.set(Math.sin(a)*Math.sin(b)*.84,Math.cos(b)*.84,Math.cos(a)*Math.sin(b)*.84);s.scale.setScalar(R(.6,1.3));up.add(s)}
    return {h:3.6,c:2.5,r:1.2,upd(t){const o=(Math.sin(t*3)*.5+.5)*.5;up.rotation.x=-o;lo.rotation.x=o*.4;hd.rotation.z=Math.sin(t*1.4)*.08}}},
  bird(g,P){const b=new THREE.Group();b.position.y=2.6;g.add(b);const m=toon(P.m),d=toon(P.d),l=toon(P.l,{side:THREE.DoubleSide});
    const body=M(sph(.6),m,0,0,0,.025);body.scale.set(.9,.9,1.3);b.add(body);const hd=M(sph(.38),m,0,.55,.6,.025);b.add(hd);
    hd.add(M(new THREE.ConeGeometry(.1,.4,6).rotateX(Math.PI/2),toon('#ff9a2a'),0,-.05,.4,.015));glowEyes(hd,.08,.3,.17,.06,P.e);
    for(let i=0;i<4;i++){const c=M(new THREE.ConeGeometry(.06,.5,5),toon(P.e),0,.35+i*.02,-.1-i*.12,.012);c.rotation.x=-.7-i*.25;hd.add(c)}
    const wings=[];for(const s of[1,-1]){const w=new THREE.Group();w.position.set(s*.45,.2,0);b.add(w);const wm=new THREE.Mesh(wingGeo(2.2,1.1,5,false),l);if(s<0)wm.scale.x=-1;wm.rotation.x=-.2;w.add(wm);wings.push([w,s])}
    for(let i=0;i<3;i++){const tf=M(new THREE.BoxGeometry(.25,.04,1.2),d,(i-1)*.2,-.1,-1.2,.012);tf.rotation.y=(i-1)*.3;b.add(tf)}
    return {h:3.6,c:2.7,r:1.2,upd(t){b.position.y=2.6+Math.sin(t*3)*.25;for(const [w,s] of wings)w.rotation.z=s*Math.sin(t*7)*.6;if(!fast()&&Math.random()<.3)emit({p:new V3(R(-1.5,1.5),b.position.y+R(-.5,.5),FOE_POS.z+R(-.5,.5)),v:new V3(0,0,0),c:P.e,s:.15,l:.2,i:3,t:'star'})}}},
  knight(g,P){const m=toon(P.m),d=toon(P.d),l=toon(P.l),eg=new THREE.MeshBasicMaterial({color:new THREE.Color(P.e).multiplyScalar(3)});
    for(const s of[1,-1]){g.add(M(cap(.18,.8),d,s*.3,.7,0,.02))}
    const torso=M(new THREE.CylinderGeometry(.75,.5,1.3,6),m,0,1.9,0,.025);g.add(torso);g.add(M(new THREE.CylinderGeometry(.5,.55,.3,6),d,0,1.15,0,.02));
    for(const s of[1,-1]){const pa=M(new THREE.SphereGeometry(.42,12,8,0,TAU,0,Math.PI/2),l,s*.82,2.45,0,.02);g.add(pa)}
    const hel=new THREE.Group();hel.position.y=3;g.add(hel);hel.add(M(new THREE.CylinderGeometry(.38,.42,.7,10),l,0,0,0,.02));hel.add(M(new THREE.ConeGeometry(.42,.5,10),m,0,.6,0,.02));
    const vis=new THREE.Mesh(new THREE.BoxGeometry(.5,.08,.1),eg);vis.position.set(0,.05,.4);hel.add(vis);const pl=M(new THREE.ConeGeometry(.08,.9,6),toon(P.e),0,1,-.1,.01);pl.rotation.x=-.5;hel.add(pl);
    const ra=new THREE.Group();ra.position.set(-.95,2.3,.1);g.add(ra);ra.add(M(cap(.15,.6),d,0,-.4,0,.02));
    const sw=new THREE.Group();sw.position.set(0,-.9,.1);ra.add(sw);sw.add(M(new THREE.BoxGeometry(.12,2.4,.04),new THREE.MeshToonMaterial({color:P.l,emissive:P.e,emissiveIntensity:.35}),0,1.1,0,.012));sw.add(M(new THREE.BoxGeometry(.5,.1,.12),d,0,-.05,0,.012));sw.rotation.x=.4;
    const la=new THREE.Group();la.position.set(.95,2.3,.1);g.add(la);la.add(M(cap(.15,.6),d,0,-.4,0,.02));const sh=M(new THREE.CylinderGeometry(.7,.7,.12,6).rotateX(Math.PI/2),l,0,-.8,.25,.02);la.add(sh);
    return {h:3.8,c:2,r:1.3,upd(t){const s=Math.sin(t*1.5);torso.position.y=1.9+s*.03;hel.position.y=3+s*.04;ra.rotation.x=-.2+s*.05}}},
  eye(g,P){const b=new THREE.Group();b.position.y=3;g.add(b);
    const ball=M(sph(1.25,32,20),new THREE.MeshToonMaterial({map:eyeTex(P.m,true)}),0,0,0,.03);ball.rotation.y=-Math.PI/2;b.add(ball);
    const lid=M(new THREE.SphereGeometry(1.32,24,12,0,TAU,0,1.1),toon(P.d),0,0,0,.02);lid.rotation.x=-.4;b.add(lid);
    const ten=[];for(let i=0;i<7;i++){const a=i/7*TAU;const segs=[];for(let j=0;j<7;j++){const s=M(sph(.2*(1-j/9)),toon(j%2?P.m:P.d),0,0,0,.012);g.add(s);segs.push(s)}ten.push({a,segs})}
    return {h:4.4,c:3,r:1.5,upd(t){b.position.y=3+Math.sin(t*1.5)*.15;ball.rotation.x=Math.sin(t*.7)*.08;ball.rotation.y=-Math.PI/2+Math.sin(t*.5)*.12;
      for(const T of ten){let x=Math.sin(T.a)*.8,z=Math.cos(T.a)*.8,y=b.position.y-.9;T.segs.forEach((s,j)=>{s.position.set(x,y,z);x+=Math.sin(T.a)*.12+Math.sin(t*2.3+j*.6+T.a*3)*.1;z+=Math.cos(T.a)*.12+Math.cos(t*2+j*.5+T.a)*.1;y-=.32})}}}},
  dragon(g,P){const m=toon(P.m),d=toon(P.d),l=toon(P.l),mem=toon(P.d,{side:THREE.DoubleSide}),eg=new THREE.MeshBasicMaterial({color:new THREE.Color(P.e).multiplyScalar(3)});
    const body=M(sph(1.2),m,0,2.6,0,.03);body.scale.set(1,.95,1.5);g.add(body);const belly=M(sph(1),l,0,2.4,.5,0);belly.scale.set(.8,.8,1.1);g.add(belly);
    const neck=[];for(let i=0;i<5;i++){const s=M(sph(.5-i*.04),m,0,0,0,.02);g.add(s);neck.push(s)}
    const hd=new THREE.Group();g.add(hd);hd.add(M(new THREE.BoxGeometry(.8,.55,1.1),m,0,0,.2,.025));hd.add(M(new THREE.BoxGeometry(.6,.3,.8),m,0,-.05,.85,.02));
    const jaw=M(new THREE.BoxGeometry(.55,.15,.8),d,0,-.3,.7,.02);hd.add(jaw);glowEyes(hd,.15,.62,.25,.08,P.e);
    for(const s of[1,-1]){const h=M(new THREE.ConeGeometry(.1,.8,6),l,s*.3,.4,-.2,.015);h.rotation.x=-1;h.rotation.z=-s*.3;hd.add(h)}
    const wings=[];for(const s of[1,-1]){const w=new THREE.Group();w.position.set(s*.7,3.2,-.2);g.add(w);const wm=new THREE.Mesh(wingGeo(4,2.4,4),mem);wm.castShadow=true;if(s<0)wm.scale.x=-1;w.add(wm);
      const arm=M(cap(.08,4),d,s*1.6,1.1,0,.012);arm.rotation.z=-s*1.15;w.add(arm);wings.push([w,s])}
    const tail=[];for(let i=0;i<8;i++){const s=M(sph(.45-i*.05),m,0,0,0,.015);g.add(s);tail.push(s)}
    for(const s of[1,-1])for(const z of[.8,-.8])g.add(M(cap(.22,.7),d,s*.7,1.1,z,.02));
    return {h:6,c:3,r:2,head:hd,upd(t){const br=Math.sin(t*1.6);body.position.y=2.6+br*.08;belly.position.y=2.4+br*.08;
      const hp=new V3(0,4.6+br*.15,1.9);neck.forEach((s,i)=>{const k=(i+1)/6;s.position.set(Math.sin(t+i)*.05,lerp(3.1,hp.y,k)+Math.sin(k*Math.PI)*.3,lerp(.9,hp.z,k))});
      hd.position.copy(hp);hd.rotation.x=.15+Math.sin(t*1.3)*.05;jaw.rotation.x=Math.max(0,Math.sin(t*1.3))*.25;
      for(const [w,s] of wings){w.rotation.z=s*(.25+Math.sin(t*2.2)*.35);w.rotation.y=s*-.3}
      tail.forEach((s,i)=>s.position.set(Math.sin(t*1.5+i*.6)*.15*i,2.4-i*.25,-1.4-i*.5))}}},
  angel(g,P){const m=toon(P.m),d=toon(P.d),l=toon(P.l,{side:THREE.DoubleSide}),gold=new THREE.MeshToonMaterial({color:'#ffd84a',emissive:'#ffb020',emissiveIntensity:1});
    const b=new THREE.Group();b.position.y=.4;g.add(b);
    b.add(M(new THREE.ConeGeometry(.9,2.4,14,1,true),m,0,1.2,0,.025));b.add(M(cap(.38,.6),m,0,2.6,0,.025));b.add(M(sph(.3),l,0,3.4,0,.02));
    const halo=new THREE.Mesh(new THREE.TorusGeometry(.38,.05,8,32).rotateX(Math.PI/2),gold);halo.position.y=3.9;b.add(halo);
    const wings=[];for(const s of[1,-1]){const w=new THREE.Group();w.position.set(s*.3,2.8,-.3);b.add(w);for(let i=0;i<6;i++){const f=M(new THREE.PlaneGeometry(.45,1.9-i*.18),l,s*(.4+i*.33),.3-i*.1,-i*.02,0);f.rotation.z=s*(.6+i*.18);w.add(f)}wings.push([w,s])}
    for(const s of[1,-1]){const a=M(cap(.12,.8),m,s*.55,2.4,.2,.02);a.rotation.x=-.6;a.rotation.z=s*.3;b.add(a)}
    const sp=M(new THREE.CylinderGeometry(.04,.04,3.6,6),gold,-.7,2.2,.5,.012);b.add(sp);sp.add(M(new THREE.ConeGeometry(.12,.5,6),gold,0,2,0,.012));
    return {h:4.6,c:2.4,r:1.3,upd(t){b.position.y=.4+Math.sin(t*1.2)*.12;halo.rotation.y=t;for(const [w,s] of wings)w.rotation.y=s*(.2+Math.sin(t*1.5)*.12)}}}
};
const SPMAP={blob:'blob',bat:'bat',wisp:'wisp',golem:'golem',plant:'plant',bird:'bird',knight:'knight',eye:'eye',dragon:'dragon',angel:'angel',dummy:'dummy'};
export class Enemy{
  constructor(d){
    this.d=d;const g=this.g=new THREE.Group();this.inner=new THREE.Group();g.add(this.inner);g.position.copy(FOE_POS);g.rotation.y=Math.PI;
    this.info=SPEC[SPMAP[d.sp]||'blob'](this.inner,d.pal||{m:'#888',d:'#444',l:'#ccc',e:'#fff'});
    const sc=d.boss?1.25:1;this.inner.scale.setScalar(sc);this.sc=sc;
    this.mats=[];this.inner.traverse(o=>{if(o.isMesh&&o.name!=='outline'){o.castShadow=true;const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m.isMeshToonMaterial&&!this.mats.includes(m))this.mats.push(m)}});
    this.mats.forEach(m=>{m.userData.e0=m.emissive.clone();m.userData.ei=m.emissiveIntensity});
    this.white=0;this.kb=0;this.dead=0;this.tint=null;this.tintK=0;
    scene.add(g);
  }
  get h(){return this.info.h*this.sc}
  center(out=new V3()){return out.set(FOE_POS.x,this.info.c*this.sc,FOE_POS.z)}
  top(out=new V3()){return out.set(FOE_POS.x,this.h+.3,FOE_POS.z)}
  front(out=new V3()){return out.set(FOE_POS.x,this.info.c*this.sc,FOE_POS.z-this.info.r*this.sc)}
  hit(p=1){this.white=1;this.kb=Math.min(1.2,this.kb+.4*p)}
  update(dt){const t=G.t;
    if(this.dead>0){this.g.scale.setScalar(Math.max(.001,1-this.dead));this.g.position.y=this.dead*.5;}
    this.info.upd(t,dt);
    this.kb*=Math.exp(-dt*6);this.lv=lerp(this.lv||0,this.lunge||0,1-Math.exp(-dt*14));this.inner.position.z=-this.kb*.6+this.lv*2.2;this.inner.rotation.x=-this.kb*.12;this.inner.rotation.z=Math.sin(t*40)*this.kb*.04;
    this.white=Math.max(0,this.white-dt*5);this.tintK=Math.max(0,this.tintK-dt*.8);
    for(const m of this.mats){m.emissive.copy(m.userData.e0);m.emissiveIntensity=m.userData.ei;if(this.tintK>0&&this.tint){m.emissive.lerp(this.tint,this.tintK);m.emissiveIntensity=Math.max(m.emissiveIntensity,this.tintK*.8)}if(this.white>0){m.emissive.lerp(new THREE.Color(1,1,1),this.white);m.emissiveIntensity=Math.max(m.emissiveIntensity,this.white*1.5)}}
  }
  setTint(c,k=1){this.tint=new THREE.Color(c);this.tintK=k}
  remove(){scene.remove(this.g)}
}
