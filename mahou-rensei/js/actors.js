// 主人公（魔法使い）と敵の3Dモデル
import {THREE,scene,R,pick,TAU,lerp,clamp,easeOut,toon,addRim,outline,glowMat,fresnelMat,emit,onUpdate,G,fast,camera} from './engine.js';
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
    const hair2=toon('#97a8e2'),lining=toon('#7a1830',{side:THREE.DoubleSide}),gem=new THREE.MeshBasicMaterial({color:new THREE.Color('#7ad8ff').multiplyScalar(1.6)});
    this.mats=[skin,hair,hair2,coat,coat2,trim,pants,boot,glove,lining];this.mats.forEach(m=>addRim(m,'#a8ccff',.38,2.4));
    this.hips=new THREE.Group();this.hips.position.y=.95;g.add(this.hips);
    this.hips.add(M(cap(.15,.1),pants,0,0,0));
    // 脚
    this.th=[];this.kn=[];
    for(const s of[1,-1]){const t=new THREE.Group();t.position.set(s*.1,-.02,0);this.hips.add(t);t.add(M(cap(.075,.3),pants,0,-.22,0));
      const k=new THREE.Group();k.position.y=-.44;t.add(k);k.add(M(cap(.065,.3),pants,0,-.2,0));k.add(M(new THREE.BoxGeometry(.12,.12,.24),boot,0,-.43,.05));k.add(M(cap(.07,.12),boot,0,-.3,0));k.add(M(new THREE.TorusGeometry(.075,.014,5,14).rotateX(Math.PI/2),trim,0,-.22,0,0));
      this.th.push(t);this.kn.push(k)}
    // 胴
    const sp=this.spine=new THREE.Group();sp.position.y=.04;this.hips.add(sp);
    const torso=M(cap(.16,.26,10),coat,0,.3,0);torso.scale.set(1.1,1,.78);sp.add(torso);
    sp.add(M(new THREE.TorusGeometry(.17,.025,6,20).rotateX(Math.PI/2),trim,0,.1,0,0));
    const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.19,.36,.62,14,1,true),coat2);skirt.material.side=THREE.DoubleSide;skirt.position.y=-.24;skirt.castShadow=true;sp.add(skirt);this.skirt=skirt;
    sp.add(M(new THREE.CylinderGeometry(.11,.15,.14,12,1,true),coat2,0,.52,-.01,.012));// 立ち襟
    sp.add(M(new THREE.TorusGeometry(.355,.016,5,32).rotateX(Math.PI/2),trim,0,-.54,0,0));// 裾の金縁
    sp.add(M(new THREE.TorusGeometry(.12,.012,5,16).rotateX(Math.PI/2),trim,0,.59,-.01,0));
    const buckle=M(new THREE.BoxGeometry(.07,.055,.02),trim,0,.1,.13,.008);sp.add(buckle);const bg=new THREE.Mesh(new THREE.OctahedronGeometry(.018),gem);bg.position.set(0,.1,.142);sp.add(bg);
    sp.add(M(new THREE.BoxGeometry(.07,.08,.05),boot,.15,.06,.05,.008));// ポーチ
    // 前合わせの金ライン
    for(const s2 of[1,-1]){const ln=new THREE.Mesh(new THREE.BoxGeometry(.012,.36,.012),trim);ln.position.set(s2*.03,.3,.128);sp.add(ln)}
    // コートの尾（背中側で二つに割れる）
    this.tails=[];for(const s2 of[1,-1]){const tg=new THREE.Group();tg.position.set(s2*.1,.06,-.19);sp.add(tg);
      const gm=new THREE.PlaneGeometry(.2,.78,2,6);gm.translate(0,-.39,0);const ps=gm.attributes.position;for(let i=0;i<ps.count;i++){const x=ps.getX(i),y=ps.getY(i);ps.setZ(i,-Math.cos(x*8)*.025+y*.3);ps.setX(i,x*(1-y*.5))}gm.computeVertexNormals();
      const fl=new THREE.Mesh(gm,coat2);fl.material.side=THREE.DoubleSide;fl.castShadow=true;tg.add(fl);const ln=new THREE.Mesh(gm.clone().translate(0,0,.004),lining);ln.scale.set(.92,.99,1);tg.add(ln);
      const hm=new THREE.Mesh(new THREE.BoxGeometry(.26,.02,.02),trim);hm.position.set(0,-.78,-.235);hm.scale.x=1.4;tg.add(hm);this.tails.push([tg,s2])}
    // 背中の紋章（後ろから見える）
    {const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.strokeStyle='#f6d36a';x.lineWidth=5;x.beginPath();x.arc(64,64,54,0,TAU);x.stroke();x.lineWidth=3;x.beginPath();x.arc(64,64,42,0,TAU);x.stroke();
      x.beginPath();for(let i=0;i<=5;i++){const a=-Math.PI/2+i*TAU*2/5;x[i?'lineTo':'moveTo'](64+Math.cos(a)*40,64+Math.sin(a)*40)}x.stroke();x.fillStyle='#8fe0ff';x.beginPath();x.arc(64,64,9,0,TAU);x.fill();
      const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const em=new THREE.Mesh(new THREE.PlaneGeometry(.2,.2),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));em.position.set(0,.33,-.132);em.rotation.y=Math.PI;sp.add(em)}
    // 頭
    const hd=this.head=new THREE.Group();hd.position.y=.56;sp.add(hd);
    hd.add(M(sph(.135),skin,0,.13,0));
    const hb=M(sph(.15),hair,0,.17,-.025);hb.scale.set(1,.95,1.02);hd.add(hb);
    const spike=(x,y,z,rx,rz,l=.24,r=.06)=>{const c=M(new THREE.ConeGeometry(r,l,6),hair,x,y,z,.012);c.rotation.set(rx,0,rz);hd.add(c)};
    for(let i=0;i<7;i++){const a=(i/6-.5)*1.9;spike(Math.sin(a)*.1,.22,-.09,-1.9,a*.9,.3)}
    for(let i=0;i<5;i++){const a=(i/4-.5)*1.6;spike(Math.sin(a)*.12,.3,-.02,-.9,a*1.1,.26)}
    for(let i=0;i<4;i++){const x=(i/3-.5)*.17;spike(x,.2,.12,2.5+R(-.1,.1),x*1.5,.15,.05)}
    spike(.13,.12,.02,3.1,.3,.16,.04);spike(-.13,.12,.02,3.1,-.3,.16,.04);
    const spike2=(x,y,z,rx,rz,l,r)=>{const c=M(new THREE.ConeGeometry(r,l,6),hair2,x,y,z,.012);c.rotation.set(rx,0,rz);hd.add(c)};
    for(let i=0;i<6;i++){const a=(i/5-.5)*1.7;spike2(Math.sin(a)*.11,.08,-.1,-2.6,a*.6,.26,.055)}
    for(let i=0;i<3;i++){const a=(i/2-.5)*1.2;spike(Math.sin(a)*.07,.33,-.1,-1.5,a*.8,.22,.05)}
    // 眉
    for(const s2 of[1,-1]){const b=new THREE.Mesh(new THREE.BoxGeometry(.045,.008,.006),new THREE.MeshBasicMaterial({color:'#5a6aa0'}));b.position.set(s2*.05,.168,.127);b.rotation.z=-s2*.15;hd.add(b)}
    this.eyeMat=new THREE.MeshBasicMaterial({color:'#20264a'});
    for(const s of[1,-1]){const e=new THREE.Mesh(sph(.024,10,8),this.eyeMat);e.scale.set(.75,1.2,.4);e.position.set(s*.048,.13,.124);hd.add(e)}
    // 腕
    this.arm={};
    for(const [k,s] of[['L',1],['R',-1]]){
      const sh=new THREE.Group();sh.position.set(s*.22,.44,0);sp.add(sh);sh.add(M(sph(.075),coat,0,0,0));{const pd=M(new THREE.SphereGeometry(.098,14,8,0,TAU,0,Math.PI*.45),coat2,s*.012,.01,0,.012);pd.rotation.z=-s*.35;sp.add(pd);pd.position.add(sh.position);const pt=new THREE.Mesh(new THREE.TorusGeometry(.098*Math.sin(Math.PI*.45),.01,5,18).rotateX(Math.PI/2),trim);pt.position.y=.098*Math.cos(Math.PI*.45);pd.add(pt)}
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
    for(const [tg,s2] of this.tails){tg.rotation.x=.02+(c.lunge||0)*.3+Math.sin(t*3+s2)*.04+this.gust*.5+c.kn*.25;tg.rotation.z=s2*(.05+Math.sin(t*2.4+s2*2)*.03)}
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
  for(const s of[1,-1]){const e=M(sph(r),w,s*sep,y,z,.012);const pu=new THREE.Mesh(sph(r*.55),p);pu.position.set(0,0,r*.84);pu.scale.z=.45;e.add(pu);const hl=new THREE.Mesh(sph(r*.18),new THREE.MeshBasicMaterial({color:'#fff'}));hl.position.set(-r*.22,r*.28,r*1.02);e.add(hl);g.add(e);out.push(e)}return out}
function glowEyes(g,y,z,sep,r,c){const m=new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(3)});for(const s of[1,-1]){const e=new THREE.Mesh(sph(r,10,8),m);e.position.set(s*sep,y,z);e.scale.set(1.3,.7,.5);g.add(e)}}

// ---- 敵用の形の部品 ----
function featherGeo(w,l,seg=6){const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(w,l*.35,w*.25,l*.9);s.quadraticCurveTo(0,l*1.02,-w*.25,l*.9);s.quadraticCurveTo(-w,l*.35,0,0);return new THREE.ShapeGeometry(s,seg)}
function lathe(pts,seg=32){return new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),seg)}
const smoothPts=(pts,n=24)=>{const c=new THREE.SplineCurve(pts.map(([x,y])=>new THREE.Vector2(x,y)));return c.getPoints(n).map(p=>[Math.max(0,p.x),p.y])};
const glowM=(c,k=2)=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k)});
const emis=(c,e,i=.6,o={})=>new THREE.MeshToonMaterial({color:c,emissive:e,emissiveIntensity:i,...o});
// 骨付きの膜の翼（コウモリ・竜）
function boneWing(span,h,boneMat,memMat,n=4){const w=new THREE.Group();const tips=[];for(let i=0;i<=n;i++){const k=i/n;tips.push(new V3(span*(.35+.65*Math.cos(k*1.25)),h*(.55-k*1.25),0))}
  const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(tips[0].x,tips[0].y);for(let i=1;i<=n;i++){const a=tips[i-1],b=tips[i];s.quadraticCurveTo((a.x+b.x)/2*.82,(a.y+b.y)/2*.82,b.x,b.y)}s.lineTo(0,-h*.15);s.lineTo(0,0);
  const mem=new THREE.Mesh(new THREE.ShapeGeometry(s,8),memMat);mem.castShadow=true;w.add(mem);
  for(const t of tips){const len=t.length();const b=new THREE.Mesh(new THREE.CylinderGeometry(.025*span/2,.05*span/2,len,5),boneMat);b.position.copy(t).multiplyScalar(.5);b.quaternion.setFromUnitVectors(new V3(0,1,0),t.clone().normalize());w.add(b)}
  const cl=new THREE.Mesh(new THREE.ConeGeometry(.05*span/2,.25*span/2,5),boneMat);cl.position.copy(tips[0]);cl.rotation.z=-.6;w.add(cl);return w}
// 羽を重ねた翼（鳥・天使）
function featherWing(len,cols,n=7,o={}){const w=new THREE.Group();const fm=cols.map(c=>typeof c==='string'?toon(c,{side:THREE.DoubleSide}):c);
  for(let row=0;row<3;row++){const rn=n-row*2;for(let i=0;i<rn;i++){const k=i/(rn-1||1);const L=len*(row===0?lerp(1,.45,k):row===1?lerp(.55,.3,k):lerp(.32,.2,k));const f=new THREE.Mesh(featherGeo(L*.17,L),fm[Math.min(row,fm.length-1)]);
      f.position.set(len*(.08+k*.62)*(1-row*.12),row*.05-.02,-row*.02-i*.004);f.rotation.z=-(Math.PI*.42+k*.75)+row*.18;w.add(f)}}
  if(o.tip){for(let i=0;i<n;i++){const k=i/(n-1);const t=new THREE.Mesh(featherGeo(len*.06,len*.22),o.tip);t.position.set(len*(.08+k*.62)+Math.cos(-(Math.PI*.42+k*.75)+Math.PI/2)*len*lerp(1,.45,k)*.78,Math.sin(-(Math.PI*.42+k*.75)+Math.PI/2)*len*lerp(1,.45,k)*.78,.01);t.rotation.z=-(Math.PI*.42+k*.75);w.add(t)}}
  return w}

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
  // スライム：しずく形のぷるぷるボディ
  blob(g,P){const prof=smoothPts([[0,0],[1.05,.12],[1.28,.55],[1.1,1.1],[.7,1.55],[.3,1.9],[.06,2.12],[0,2.16]],30);
    const body=M(lathe(prof,40),toon(P.m),0,0,0,.03);g.add(body);
    const gel=new THREE.Mesh(lathe(prof.map(([x,y])=>[x*1.04,y*1.02]),40),fresnelMat(P.l,2.2,1.1));body.add(gel);
    const hl=new THREE.Mesh(sph(.3,16,10),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.85}));hl.position.set(-.55,1.3,.62);hl.scale.set(.9,.5,.3);hl.rotation.z=.5;body.add(hl);
    const hl2=new THREE.Mesh(sph(.1,10,8),hl.material);hl2.position.set(-.28,1.62,.5);body.add(hl2);
    const bub=[];for(let i=0;i<5;i++){const b=new THREE.Mesh(sph(R(.05,.11),10,8),new THREE.MeshBasicMaterial({color:new THREE.Color(P.l).multiplyScalar(1.2),transparent:true,opacity:.6}));b.userData={x:R(-.6,.6),z:R(-.3,.4),o:R(0,1)};body.add(b);bub.push(b)}
    const f=new THREE.Group();f.position.set(0,.8,1.2);body.add(f);
    const eyes=cartoonEyes(f,.18,0,.36,.17);eyes.forEach(e=>e.scale.set(1,1.25,1));
    const mo=new THREE.Mesh(new THREE.CircleGeometry(.14,16,Math.PI,Math.PI),new THREE.MeshBasicMaterial({color:'#2a0a20'}));mo.position.set(0,-.12,.05);f.add(mo);
    const tg=new THREE.Mesh(new THREE.CircleGeometry(.07,12,Math.PI,Math.PI),new THREE.MeshBasicMaterial({color:'#ff7a9a'}));tg.position.set(0,-.2,.06);f.add(tg);
    for(const s of[1,-1]){const ch=new THREE.Mesh(new THREE.CircleGeometry(.1,14),new THREE.MeshBasicMaterial({color:'#ff8ab0',transparent:true,opacity:.6}));ch.position.set(s*.58,-.05,-.05);ch.rotation.y=s*.45;f.add(ch)}
    return {h:2.2,c:.95,r:1.3,upd(t){const s=Math.sin(t*3.2);body.scale.set(1+s*.05,1-s*.07,1+s*.05);body.rotation.z=Math.sin(t*1.6)*.04;
      for(const b of bub){const k=(t*.25+b.userData.o)%1;b.position.set(b.userData.x*(1-k*.6),.25+k*1.4,b.userData.z)}}}},
  // コウモリ：骨のある膜の翼・ふさふさの襟
  bat(g,P){const b=new THREE.Group();b.position.y=2.2;g.add(b);const m=toon(P.m),d=toon(P.d),l=toon(P.l);
    const body=M(sph(.5,24,16),m,0,0,0,.025);body.scale.set(1,1.12,.9);b.add(body);
    for(let i=0;i<14;i++){const a=i/14*TAU;const c=M(new THREE.ConeGeometry(.09,.32,5),d,Math.sin(a)*.42,-.22,Math.cos(a)*.36,0);c.rotation.set(Math.cos(a)*-.9+Math.PI,0,Math.sin(a)*.9);b.add(c)}
    for(const s of[1,-1]){const e=M(new THREE.ConeGeometry(.17,.55,6),m,s*.27,.6,0,.02);e.rotation.z=-s*.35;b.add(e);const ei=new THREE.Mesh(new THREE.ConeGeometry(.1,.38,6),toon('#ff8ab8'));ei.position.set(s*.27,.57,.06);ei.rotation.z=-s*.35;b.add(ei)}
    glowEyes(b,.1,.43,.17,.08,P.e);const mo=new THREE.Mesh(new THREE.CircleGeometry(.12,14,Math.PI,Math.PI),new THREE.MeshBasicMaterial({color:'#2a0818'}));mo.position.set(0,-.12,.45);b.add(mo);
    const fang=toon('#ffffff');for(const s of[1,-1])b.add(M(new THREE.ConeGeometry(.035,.12,4).rotateX(Math.PI),fang,s*.07,-.17,.46,0));
    for(const s of[1,-1]){const ft=M(new THREE.ConeGeometry(.05,.2,4),d,s*.15,-.6,0,.01);ft.rotation.x=Math.PI;b.add(ft)}
    const mem=toon(P.d,{side:THREE.DoubleSide,transparent:true,opacity:.92});const wings=[];
    for(const s of[1,-1]){const w=new THREE.Group();w.position.set(s*.38,.15,-.05);b.add(w);const bw=boneWing(2,1.1,l,mem,4);if(s<0)bw.scale.x=-1;w.add(bw);wings.push([w,s])}
    return {h:2.9,c:2.2,r:1,upd(t){b.position.y=2.2+Math.sin(t*4)*.18;b.rotation.z=Math.sin(t*2)*.06;for(const [w,s] of wings){w.rotation.y=s*Math.sin(t*12)*.7;w.rotation.z=s*Math.sin(t*12+1)*.15}}}},
  // 炎の精：二重の炎・周りを回る火の玉
  wisp(g,P){const b=new THREE.Group();b.position.y=1.6;g.add(b);
    const core=new THREE.Mesh(sph(.62,28,20),emis(P.l,P.m,1));b.add(core);
    b.add(new THREE.Mesh(sph(.95,28,20),fresnelMat(P.m,1.5,2.2)));b.add(new THREE.Mesh(sph(1.3,24,16),fresnelMat(P.d,2.5,1.2)));
    const fl=[];for(const [n,r,h,c,op] of [[9,.45,1.7,P.m,.5],[6,.25,1.2,P.l,.6]])for(let i=0;i<n;i++){const cm=new THREE.Mesh(new THREE.ConeGeometry(r*.9,h,8),glowMat(new THREE.Color(c).multiplyScalar(1.3),{opacity:op}));const a=i/n*TAU;cm.position.set(Math.sin(a)*r*.7,.55+h*.3,Math.cos(a)*r*.7);b.add(cm);fl.push(cm)}
    const orbs=[];for(let i=0;i<3;i++){const o=new THREE.Group();const oc=new THREE.Mesh(sph(.13,12,8),glowM(P.l,1.6));o.add(oc,new THREE.Mesh(sph(.24,12,8),fresnelMat(P.m,1.5,2)));b.add(o);orbs.push(o)}
    const f=new THREE.Group();f.position.set(0,.02,.6);b.add(f);const k=new THREE.MeshBasicMaterial({color:P.e});for(const s of[1,-1]){const e=new THREE.Mesh(sph(.09,10,8),k);e.scale.set(.8,1.4,.4);e.position.set(s*.2,.06,0);f.add(e);const br=new THREE.Mesh(new THREE.BoxGeometry(.18,.035,.02),k);br.position.set(s*.2,.24,0);br.rotation.z=s*.35;f.add(br)}
    const mo=new THREE.Mesh(new THREE.CircleGeometry(.1,12,Math.PI,Math.PI),k);mo.position.set(0,-.16,0);f.add(mo);
    return {h:3.2,c:1.6,r:1,upd(t){b.position.y=1.6+Math.sin(t*2)*.15;fl.forEach((c,i)=>{c.scale.y=1+Math.sin(t*9+i*2)*.3;c.rotation.z=Math.sin(t*5+i)*.2});
      orbs.forEach((o,i)=>{const a=t*1.8+i/3*TAU;o.position.set(Math.cos(a)*1.4,Math.sin(t*2+i)*.4,Math.sin(a)*1.4)});
      if(!fast()&&Math.random()<.5)emit({p:new V3(R(-.4,.4),b.position.y+.6,FOE_POS.z+R(-.4,.4)),v:new V3(0,R(1,2),0),c:pick([P.m,P.l]),s:R(.1,.25),l:.7,i:2.2,d:.5})}}},
  // ゴーレム：岩の積み重ね＋苔／溶岩の亀裂・胸の紋章
  golem(g,P){const hot=new THREE.Color(P.e).b<.1;const m=toon(P.m),d=toon(P.d),eg=glowM(P.e,2.2);const moss=toon(hot?'#2a0a04':'#4a7a3a');
    const crack=hot?emis('#3a0a02',P.e,1.2):null;
    const torso=M(rockGeo(1.05,1),m,0,2.15,0,.03);torso.scale.set(1.2,1,.85);g.add(torso);
    const belly=M(rockGeo(.7,1),d,0,1.35,.1,.025);belly.scale.set(1.2,.7,.9);g.add(belly);
    const chest=new THREE.Mesh(new THREE.TorusGeometry(.32,.05,6,24),eg);chest.position.set(0,2.3,.86);g.add(chest);const rune=new THREE.Mesh(new THREE.OctahedronGeometry(.16),eg);rune.position.set(0,2.3,.9);g.add(rune);
    const head=M(rockGeo(.48,1),d,0,3.3,.25,.03);head.scale.set(1.1,.85,1);g.add(head);const brow=M(new THREE.BoxGeometry(.7,.14,.25),m,0,3.42,.58,.015);brow.rotation.x=.2;g.add(brow);
    const eye=new THREE.Mesh(new THREE.BoxGeometry(.48,.08,.1),eg);eye.position.set(0,3.27,.66);g.add(eye);
    const caps=[];for(const s of[1,-1]){const c=M(rockGeo(.62,1),m,s*1.2,2.75,0,.025);c.scale.set(1,.85,1);g.add(c);const mc=M(sph(.5,12,8),moss,s*1.2,3.15,0,.015);mc.scale.set(1.1,.35,1);g.add(mc);caps.push(c)}
    const mt=M(sph(.65,12,8),moss,0,2.95,-.1,.015);mt.scale.set(1.4,.35,1);g.add(mt);
    const arms=[];for(const s of[1,-1]){const a=new THREE.Group();a.position.set(s*1.3,2.55,0);g.add(a);a.add(M(rockGeo(.38,0),d,s*.05,-.55,.05,.025));a.add(M(rockGeo(.34,0),m,s*.1,-1.05,.12,.025));const fist=M(rockGeo(.6,1),d,s*.15,-1.75,.3,.03);a.add(fist);arms.push([a,s])}
    for(const s of[1,-1]){g.add(M(rockGeo(.5,0),d,s*.6,.55,0,.025));g.add(M(rockGeo(.4,0),m,s*.62,.15,.2,.02))}
    if(hot){for(let i=0;i<12;i++){const c=new THREE.Mesh(new THREE.BoxGeometry(R(.04,.07),R(.4,.9),.06),crack);const a=R(-1.2,1.2);c.position.set(Math.sin(a)*1.05,R(1.5,2.8),Math.cos(a)*.76+.05);c.rotation.set(0,a,R(-.8,.8));g.add(c)}}
    else{for(let i=0;i<5;i++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(R(.09,.15)),eg);c.position.set(R(-.8,.8),R(1.6,2.7),.88);g.add(c)}}
    return {h:3.9,c:2.1,r:1.5,upd(t){const s=Math.sin(t*1.6);torso.position.y=2.15+s*.04;head.position.y=3.3+s*.05;rune.rotation.y=t*1.5;chest.rotation.z=t*.5;arms.forEach(([a,k])=>a.rotation.x=Math.sin(t*1.6+k)*.08);
      if(hot&&!fast()&&Math.random()<.25)emit({p:new V3(R(-1,1),R(1.5,3),FOE_POS.z+R(-.3,.5)),v:new V3(0,R(.5,1.2),0),c:pick([P.e,'#ffb040']),s:R(.05,.1),l:R(.6,1.2),i:2.5,d:.3})}}},
  // 人喰い大花：花びらに囲まれた大口・トゲのツタ
  plant(g,P){const st=toon('#2a7a3a'),dk=toon('#1a5028'),m=toon(P.m),l=toon(P.l),pet=toon(P.e,{side:THREE.DoubleSide}),pet2=toon('#ffd0e0',{side:THREE.DoubleSide}),tooth=toon('#fff8e0'),inner=toon('#5a0a1a');
    const curve=new THREE.CatmullRomCurve3([new V3(0,0,0),new V3(.3,.8,-.2),new V3(-.2,1.6,.1),new V3(0,2.3,.2)]);g.add(M(new THREE.TubeGeometry(curve,24,.2,10),st,0,0,0,.02));
    for(let i=0;i<10;i++){const p=curve.getPoint(i/10);const th=M(new THREE.ConeGeometry(.05,.18,4),dk,p.x+R(-.15,.15),p.y,p.z+.15,0);th.rotation.x=1.2;g.add(th)}
    for(let i=0;i<6;i++){const lf=new THREE.Mesh(featherGeo(.45,1.5),toon(i%2?'#2a8a3a':'#3a9a48',{side:THREE.DoubleSide}));const a=i/6*TAU;lf.position.set(Math.sin(a)*.2,.08,Math.cos(a)*.2);lf.rotation.set(-Math.PI/2+.25,0,0);const gw=new THREE.Group();gw.rotation.y=a;gw.add(lf);g.add(gw)}
    const vines=[];for(const s of[1,-1]){const segs=[];for(let j=0;j<8;j++){const sp=M(sph(.12*(1-j/11),8,6),j%2?st:dk,0,0,0,.01);g.add(sp);segs.push(sp)}vines.push([segs,s])}
    const hd=new THREE.Group();hd.position.set(0,2.6,.3);g.add(hd);
    for(let i=0;i<10;i++){const a=i/10*TAU;const pp=new THREE.Mesh(featherGeo(.55,1.25),i%2?pet:pet2);pp.position.set(0,0,-.35);pp.rotation.set(0,0,a);const pg=new THREE.Group();pg.rotation.x=-.25;pg.add(pp);hd.add(pg)}
    const up=new THREE.Group(),lo=new THREE.Group();hd.add(up,lo);
    const top=M(new THREE.SphereGeometry(.85,28,14,0,TAU,0,Math.PI/2),m,0,0,0,.025);up.add(top);const bot=M(new THREE.SphereGeometry(.85,28,14,0,TAU,Math.PI/2,Math.PI/2),m,0,0,0,.025);lo.add(bot);
    const ins=new THREE.Mesh(new THREE.CircleGeometry(.8,24).rotateX(Math.PI/2),inner);up.add(ins);const ins2=new THREE.Mesh(new THREE.CircleGeometry(.8,24).rotateX(-Math.PI/2),inner);lo.add(ins2);
    const tg=M(sph(.35,12,8),toon('#ff5a7a'),0,.06,.2,.01);tg.scale.set(1,.35,1.3);lo.add(tg);
    for(let i=0;i<11;i++){const a=(i/10-.5)*2.8;const t1=new THREE.Mesh(new THREE.ConeGeometry(.07,.3,4).rotateX(Math.PI),tooth);t1.position.set(Math.sin(a)*.72,-.12,Math.cos(a)*.72);up.add(t1);const t2=new THREE.Mesh(new THREE.ConeGeometry(.07,.25,4),tooth);t2.position.set(Math.sin(a+.14)*.72,.1,Math.cos(a+.14)*.72);lo.add(t2)}
    for(let i=0;i<9;i++){const s=new THREE.Mesh(sph(.12,8,6),l);const a=R(-.8,.8),b=R(.3,1.2);s.position.set(Math.sin(a)*Math.sin(b)*.84,Math.cos(b)*.84,Math.cos(a)*Math.sin(b)*.84);s.scale.setScalar(R(.6,1.3));up.add(s)}
    glowEyes(up,.45,.7,.28,.06,'#ffe04a');
    return {h:3.8,c:2.5,r:1.3,upd(t){const o=(Math.sin(t*3)*.5+.5)*.55;up.rotation.x=-o;lo.rotation.x=o*.4;hd.rotation.z=Math.sin(t*1.4)*.08;
      for(const [segs,s] of vines){let x=s*.25,y=.3,z=.1;segs.forEach((sp,j)=>{sp.position.set(x,y,z);x+=s*(.16+Math.sin(t*2+j*.7)*.06);y+=.16+Math.cos(t*1.7+j*.5)*.08;z+=Math.sin(t*2.3+j)*.08})}}}},
  // いかずち鳥：重ねた羽・光る冠羽と尾羽
  bird(g,P){const b=new THREE.Group();b.position.y=2.6;g.add(b);const m=toon(P.m),d=toon(P.d),el=emis(P.l,P.e,.7,{side:THREE.DoubleSide});
    const body=M(lathe(smoothPts([[0,-.9],[.42,-.6],[.58,0],[.45,.55],[.25,.85],[0,.95]],20),24),m,0,0,0,.025);body.rotation.x=Math.PI/2;b.add(body);
    const breast=M(sph(.45,16,12),toon(P.l),0,-.12,.35,.015);breast.scale.set(.9,.9,.8);b.add(breast);
    const hd=M(sph(.36,20,14),m,0,.5,.75,.025);b.add(hd);
    hd.add(M(new THREE.ConeGeometry(.11,.45,6).rotateX(Math.PI/2),toon('#ff9a2a'),0,-.06,.42,.015));glowEyes(hd,.08,.3,.17,.06,P.e);
    for(let i=0;i<5;i++){const c=new THREE.Mesh(featherGeo(.12,.7),el);c.position.set((i-2)*.05,.25,-.05);c.rotation.set(-.9-Math.abs(i-2)*.1,0,(i-2)*.25);hd.add(c)}
    const wings=[];for(const s of[1,-1]){const w=new THREE.Group();w.position.set(s*.42,.2,0);b.add(w);const fw=featherWing(2.4,[P.d,P.m,P.l],7,{tip:glowM(P.e,1.4)});fw.rotation.x=-.35;fw.rotation.z=.5;if(s<0){fw.scale.x=-1;fw.rotation.z=-.5}w.add(fw);wings.push([w,s])}
    const tail=new THREE.Group();tail.position.set(0,-.1,-.85);b.add(tail);for(let i=0;i<5;i++){const tf=new THREE.Mesh(featherGeo(.16,1.6),i%2?el:toon(P.d,{side:THREE.DoubleSide}));tf.rotation.set(-Math.PI/2-.25,0,Math.PI+(i-2)*.22);tail.add(tf)}
    for(const s of[1,-1]){const ft=M(new THREE.CylinderGeometry(.03,.03,.4,5),toon('#ff9a2a'),s*.2,-.6,.1,.01);b.add(ft)}
    return {h:3.7,c:2.7,r:1.2,upd(t){b.position.y=2.6+Math.sin(t*3)*.25;for(const [w,s] of wings){w.rotation.z=s*Math.sin(t*7)*.5;w.rotation.y=s*.25}tail.rotation.x=Math.sin(t*3)*.12;
      if(!fast()&&Math.random()<.3)emit({p:new V3(R(-1.8,1.8),b.position.y+R(-.4,.5),FOE_POS.z+R(-.5,.5)),v:new V3(0,0,0),c:P.e,s:.15,l:.2,i:2.6,t:'star'})}}},
  // 氷の騎士：マント・胸の宝石・氷のトゲ
  knight(g,P){const m=toon(P.m),d=toon(P.d),l=toon(P.l),eg=glowM(P.e,2),ice=emis('#dff6ff',P.e,.45),gold=toon('#d8c070');
    for(const s of[1,-1]){g.add(M(cap(.19,.75),d,s*.3,.72,0,.02));g.add(M(new THREE.BoxGeometry(.36,.3,.5),l,s*.3,.15,.08,.02))}
    const skirt=M(new THREE.CylinderGeometry(.55,.75,.6,8,1,true),m,0,1.25,0,.02);g.add(skirt);
    const torso=M(new THREE.CylinderGeometry(.78,.5,1.3,8),m,0,1.95,0,.025);g.add(torso);g.add(M(new THREE.TorusGeometry(.55,.06,6,16).rotateX(Math.PI/2),gold,0,1.38,0,0));
    const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.16),eg);gem.position.set(0,2.15,.72);g.add(gem);g.add(M(new THREE.TorusGeometry(.2,.035,6,16),gold,0,2.15,.7,0));
    for(const s of[1,-1]){g.add(M(new THREE.SphereGeometry(.45,14,8,0,TAU,0,Math.PI/2),l,s*.85,2.5,0,.02));for(let i=0;i<3;i++){const sp=M(new THREE.ConeGeometry(.08,.5,5),ice,s*(.85+i*.12-.12),2.75+i*.05,-.1+i*.08,.01);sp.rotation.z=-s*(.4+i*.25);g.add(sp)}}
    const cape=new THREE.PlaneGeometry(1.7,2.6,6,10);const cp=cape.attributes.position;for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i);cp.setZ(i,-Math.cos(x*1.6)*.25-(1.3-y)*.12)}cape.computeVertexNormals();
    const cm=new THREE.Mesh(cape,toon(P.d,{side:THREE.DoubleSide}));cm.position.set(0,1.35,-.5);g.add(cm);
    const hel=new THREE.Group();hel.position.y=3;g.add(hel);hel.add(M(new THREE.CylinderGeometry(.38,.42,.72,12),l,0,0,0,.02));hel.add(M(new THREE.ConeGeometry(.42,.45,12),m,0,.58,0,.02));
    const vis=new THREE.Mesh(new THREE.BoxGeometry(.52,.08,.1),eg);vis.position.set(0,.05,.4);hel.add(vis);
    for(let i=0;i<5;i++){const a=(i-2)*.45;const sp=M(new THREE.ConeGeometry(.06,.45+(i===2?.3:0),5),ice,Math.sin(a)*.36,.55,Math.cos(a)*.2,.01);sp.rotation.z=-a*.6;hel.add(sp)}
    const ra=new THREE.Group();ra.position.set(-.95,2.3,.1);g.add(ra);ra.add(M(cap(.16,.6),d,0,-.4,0,.02));ra.add(M(new THREE.BoxGeometry(.3,.3,.3),l,0,-.85,0,.015));
    const sw=new THREE.Group();sw.position.set(0,-.9,.1);ra.add(sw);sw.add(M(new THREE.BoxGeometry(.14,2.5,.05),emis(P.l,P.e,.5),0,1.2,0,.012));sw.add(new THREE.Mesh(new THREE.BoxGeometry(.22,2.5,.08).translate(0,1.2,0),fresnelMat(P.e,1.5,1.6)));
    sw.add(M(new THREE.BoxGeometry(.6,.1,.14),gold,0,-.05,0,.012));sw.add(M(new THREE.ConeGeometry(.07,.25,6),ice,0,2.55,0,.01));sw.rotation.x=.4;
    const la=new THREE.Group();la.position.set(.95,2.3,.1);g.add(la);la.add(M(cap(.16,.6),d,0,-.4,0,.02));
    const sh=M(new THREE.CylinderGeometry(.72,.72,.12,6).rotateX(Math.PI/2),l,0,-.8,.28,.02);la.add(sh);sh.add(M(new THREE.TorusGeometry(.5,.05,6,6),gold,0,0,.07,0));const sg=new THREE.Mesh(new THREE.OctahedronGeometry(.18),ice);sg.position.set(0,0,.12);sh.add(sg);
    return {h:3.9,c:2,r:1.3,upd(t){const s=Math.sin(t*1.5);torso.position.y=1.95+s*.03;hel.position.y=3+s*.04;ra.rotation.x=-.2+s*.05;gem.rotation.y=t*2;cm.rotation.x=.08+Math.sin(t*1.8)*.04}}},
  // 深淵の目：トゲの冠・回るルーンの輪・光る触手
  eye(g,P){const b=new THREE.Group();b.position.y=3;g.add(b);
    const ball=M(sph(1.25,36,24),new THREE.MeshToonMaterial({map:eyeTex(P.m,true)}),0,0,0,.03);ball.rotation.y=-Math.PI/2;b.add(ball);
    const lid=M(new THREE.SphereGeometry(1.32,28,14,0,TAU,0,1.1),toon(P.d),0,0,0,.02);lid.rotation.x=-.4;b.add(lid);
    const lid2=M(new THREE.SphereGeometry(1.31,28,14,0,TAU,Math.PI-.75,.75),toon(P.d),0,0,0,.02);lid2.rotation.x=.3;b.add(lid2);
    for(let i=0;i<12;i++){const a=i/12*TAU;const c=M(new THREE.ConeGeometry(.14,R(.6,1.1),6),toon(i%2?P.d:P.m),Math.cos(a)*1.3,Math.sin(a)*1.3,-.35,.012);c.rotation.z=a-Math.PI/2;c.rotation.x=-.3;b.add(c)}
    const rr=new THREE.Group();b.add(rr);rr.add(new THREE.Mesh(new THREE.TorusGeometry(1.85,.03,6,64),glowM(P.e,1.4)));for(let i=0;i<6;i++){const a=i/6*TAU;const r=new THREE.Mesh(new THREE.OctahedronGeometry(.1),glowM(P.e,1.8));r.position.set(Math.cos(a)*1.85,Math.sin(a)*1.85,0);rr.add(r)}rr.position.z=-.2;
    const ten=[];for(let i=0;i<8;i++){const a=i/8*TAU;const segs=[];for(let j=0;j<8;j++){const s=M(sph(.21*(1-j/10),10,8),j===7?glowM(P.e,1.6):toon(j%2?P.m:P.d),0,0,0,j===7?0:.012);g.add(s);segs.push(s)}ten.push({a,segs})}
    return {h:4.5,c:3,r:1.6,upd(t){b.position.y=3+Math.sin(t*1.5)*.15;ball.rotation.x=Math.sin(t*.7)*.08;ball.rotation.y=-Math.PI/2+Math.sin(t*.5)*.12;rr.rotation.z=t*.4;
      for(const T of ten){let x=Math.sin(T.a)*.8,z=Math.cos(T.a)*.8,y=b.position.y-.9;T.segs.forEach((s,j)=>{s.position.set(x,y,z);x+=Math.sin(T.a)*.13+Math.sin(t*2.3+j*.6+T.a*3)*.1;z+=Math.cos(T.a)*.13+Math.cos(t*2+j*.5+T.a)*.1;y-=.3})}
      if(!fast()&&Math.random()<.2)emit({p:new V3(R(-1.5,1.5),b.position.y+R(-1.5,1.5),FOE_POS.z+R(-.5,.5)),v:new V3(0,R(.3,.8),0),c:P.e,s:R(.06,.12),l:1,i:2,d:.2})}}},
  // 竜：背びれ・腹の鱗板・骨のある翼・爪・尾の刃
  dragon(g,P,D){const boss=!!D?.boss;const m=toon(P.m),d=toon(P.d),l=toon(P.l),wh=toon('#f4ead8'),eg=glowM(P.e,2);
    const mem=toon(P.d,{side:THREE.DoubleSide,transparent:true,opacity:.93});
    const body=M(sph(1.2,28,20),m,0,2.6,0,.03);body.scale.set(1,.95,1.5);g.add(body);
    const plates=[];for(let i=0;i<6;i++){const p=M(new THREE.CylinderGeometry(.7-i*.04,.75-i*.04,.22,14,1,false,-Math.PI*.45,Math.PI*.9),l,0,2.0+i*.12,.95-i*.35,.012);p.rotation.x=1.25;g.add(p);plates.push(p)}
    const chest=new THREE.Mesh(sph(.35,16,12),new THREE.MeshBasicMaterial({color:new THREE.Color(P.e).multiplyScalar(1.6),transparent:true,opacity:.7}));chest.position.set(0,2.75,1.35);g.add(chest);
    const neck=[];for(let i=0;i<6;i++){const s=M(sph(.52-i*.04,16,12),m,0,0,0,.02);g.add(s);const sp=M(new THREE.ConeGeometry(.09,.4,5),d,0,.45-i*.03,-.1,.01);sp.rotation.x=-.5;s.add(sp);neck.push(s)}
    const hd=new THREE.Group();hd.scale.setScalar(1.35);g.add(hd);
    hd.add(M(new THREE.BoxGeometry(.85,.6,1),m,0,0,.15,.025));const sn=M(new THREE.CylinderGeometry(.24,.38,.9,6).rotateX(Math.PI/2),m,0,-.02,.95,.02);hd.add(sn);
    for(const s of[1,-1]){const br=M(new THREE.BoxGeometry(.25,.14,.5),d,s*.28,.3,.45,.012);br.rotation.z=s*.25;hd.add(br);const no=new THREE.Mesh(sph(.04,6,4),eg);no.position.set(s*.1,.05,1.38);hd.add(no)}
    const jaw=new THREE.Group();jaw.position.set(0,-.2,.35);hd.add(jaw);jaw.add(M(new THREE.BoxGeometry(.55,.14,.95),d,0,-.05,.4,.02));for(let i=0;i<5;i++)for(const s of[1,-1]){const tt=new THREE.Mesh(new THREE.ConeGeometry(.03,.12,4),wh);tt.position.set(s*.2,.06,.1+i*.17);jaw.add(tt)}
    glowEyes(hd,.18,.6,.27,.09,P.e);
    const hn=boss?3:2;for(const s of[1,-1])for(let k=0;k<hn;k++){const h=M(new THREE.ConeGeometry(.1-k*.02,1-k*.2,6),l,s*(.32+k*.08),.4-k*.05,-.25-k*.25,.015);h.rotation.x=-1.1+k*.15;h.rotation.z=-s*(.35+k*.2);hd.add(h)}
    if(boss){for(let i=0;i<5;i++){const c=M(new THREE.ConeGeometry(.07,.45,5),toon('#ffd84a'),(i-2)*.16,.45,-.05,.01);c.rotation.x=-.2;hd.add(c)}}
    const wings=[];for(const s of[1,-1]){const w=new THREE.Group();w.position.set(s*.7,3.3,-.2);g.add(w);const bw=boneWing(4.2,2.5,d,mem,4);if(s<0)bw.scale.x=-1;w.add(bw);wings.push([w,s])}
    for(let i=0;i<7;i++){const sp=M(new THREE.ConeGeometry(.12,.5,5),d,0,3.65-i*.12,.8-i*.4,.01);sp.rotation.x=-.4;g.add(sp)}
    const tail=[];for(let i=0;i<9;i++){const s=M(sph(.45-i*.045,14,10),m,0,0,0,.015);g.add(s);if(i%2===0){const sp=M(new THREE.ConeGeometry(.08,.35,5),d,0,.4-i*.03,0,.01);s.add(sp)}tail.push(s)}
    const blade=M(new THREE.ConeGeometry(.3,.9,4),l,0,0,0,.015);blade.scale.z=.3;g.add(blade);
    for(const s of[1,-1])for(const z of[.8,-.8]){g.add(M(sph(.38,12,10),m,s*.75,1.6,z,.015));g.add(M(cap(.3,.6),d,s*.78,.85,z+.1,.02));for(let k=-1;k<=1;k++){const cl=new THREE.Mesh(new THREE.ConeGeometry(.05,.22,4),wh);cl.position.set(s*.78+k*.1,.12,z+.38);cl.rotation.x=1.4;g.add(cl)}}
    return {h:6,c:3,r:2,head:hd,upd(t){const br=Math.sin(t*1.6);body.position.y=2.6+br*.08;chest.material.opacity=.5+Math.sin(t*3)*.2;
      const hp=new V3(0,4.6+br*.15,1.9);neck.forEach((s,i)=>{const k=(i+1)/7;s.position.set(Math.sin(t+i)*.05,lerp(3.1,hp.y,k)+Math.sin(k*Math.PI)*.3,lerp(.9,hp.z,k))});
      hd.position.copy(hp);hd.rotation.x=.15+Math.sin(t*1.3)*.05;jaw.rotation.x=Math.max(0,Math.sin(t*1.3))*.3;
      for(const [w,s] of wings){w.rotation.z=s*(.25+Math.sin(t*2.2)*.35);w.rotation.y=s*-.3}
      tail.forEach((s,i)=>s.position.set(Math.sin(t*1.5+i*.6)*.15*i,2.4-i*.22,-1.4-i*.48));const tl=tail[tail.length-1].position;blade.position.set(tl.x,tl.y-.1,tl.z-.5);blade.rotation.x=-Math.PI/2-.3}}},
  // 天使像セラフ：ひだのある衣・2対の翼・背後の光輪
  angel(g,P){const m=toon(P.m),d=toon(P.d),wh=toon('#fbf6ea'),gold=emis('#ffd84a','#ffb020',.6),glow=glowM('#ffe08a',1.5);
    const b=new THREE.Group();b.position.y=.4;g.add(b);
    const robe=new THREE.CylinderGeometry(.42,1.05,2.5,40,8,true);const rp=robe.attributes.position;for(let i=0;i<rp.count;i++){const x=rp.getX(i),z=rp.getZ(i),y=rp.getY(i);const a=Math.atan2(z,x);const k=1+Math.sin(a*9)*.07*(1.25-y)/2.5;rp.setX(i,x*k);rp.setZ(i,z*k)}robe.computeVertexNormals();
    b.add(M(robe,m,0,1.25,0,.02));b.add(M(new THREE.TorusGeometry(.45,.06,6,24).rotateX(Math.PI/2),gold,0,2.35,0,0));
    b.add(M(cap(.36,.55),m,0,2.75,0,.02));const sash=M(new THREE.BoxGeometry(.12,1.2,.05),gold,0,2.6,.35,0);sash.rotation.z=.6;b.add(sash);
    const head=M(sph(.28,20,14),wh,0,3.5,0,.02);b.add(head);const veil=M(new THREE.SphereGeometry(.34,20,12,0,TAU,0,1.9),m,0,3.55,-.04,.015);b.add(veil);
    for(const s of[1,-1]){const e=new THREE.Mesh(new THREE.BoxGeometry(.1,.025,.02),new THREE.MeshBasicMaterial({color:'#6a5a3a'}));e.position.set(s*.1,3.52,.27);e.rotation.z=s*.15;b.add(e)}
    const halo=new THREE.Mesh(new THREE.TorusGeometry(.4,.045,8,40).rotateX(Math.PI/2),gold);halo.position.y=4.05;b.add(halo);
    const man=new THREE.Group();man.position.set(0,2.9,-.7);b.add(man);man.add(new THREE.Mesh(new THREE.TorusGeometry(1.6,.04,6,80),glow));man.add(new THREE.Mesh(new THREE.TorusGeometry(1.35,.02,6,80),glow));
    for(let i=0;i<12;i++){const a=i/12*TAU;const r=new THREE.Mesh(new THREE.ConeGeometry(.05,.35,4),glow);r.position.set(Math.cos(a)*1.78,Math.sin(a)*1.78,0);r.rotation.z=a-Math.PI/2;man.add(r)}
    const wings=[];for(const [y,len,sc] of [[3.1,3.3,1],[2.4,2.2,.8]])for(const s of[1,-1]){const w=new THREE.Group();w.position.set(s*.25,y,-.35);b.add(w);const fw=featherWing(len,['#fffaf0','#e8d8b0','#c8b08a'],8,{tip:gold});fw.rotation.y=Math.PI;fw.rotation.x=-.1;if(s>0)fw.scale.x=-1;w.add(fw);wings.push([w,s,sc])}
    for(const s of[1,-1]){const a=M(cap(.11,.75),m,s*.55,2.45,.25,.02);a.rotation.x=-.7;a.rotation.z=s*.3;b.add(a)}
    const sp=M(new THREE.CylinderGeometry(.04,.04,3.8,6),gold,-.72,2.2,.55,.012);b.add(sp);sp.add(M(new THREE.ConeGeometry(.14,.55,4),gold,0,2.15,0,.012));sp.add(M(new THREE.TorusGeometry(.18,.025,6,16),gold,0,1.75,0,0));
    const orbs=[];for(let i=0;i<4;i++){const o=new THREE.Mesh(new THREE.OctahedronGeometry(.12),gold);b.add(o);orbs.push(o)}
    return {h:4.8,c:2.4,r:1.3,upd(t){b.position.y=.4+Math.sin(t*1.2)*.12;halo.rotation.y=t;man.rotation.z=t*.25;for(const [w,s,sc] of wings)w.rotation.y=s*(.25+Math.sin(t*1.5)*.12*sc);
      orbs.forEach((o,i)=>{const a=t*.8+i/4*TAU;o.position.set(Math.cos(a)*1.3,2.2+Math.sin(t*1.6+i)*.3,Math.sin(a)*1.3);o.rotation.y=t*2})}}}
};
const SPMAP={blob:'blob',bat:'bat',wisp:'wisp',golem:'golem',plant:'plant',bird:'bird',knight:'knight',eye:'eye',dragon:'dragon',angel:'angel',dummy:'dummy'};
export class Enemy{
  constructor(d){
    this.d=d;const g=this.g=new THREE.Group();this.inner=new THREE.Group();g.add(this.inner);g.position.copy(FOE_POS);g.rotation.y=Math.PI;
    const pal=d.pal||{m:'#888',d:'#444',l:'#ccc',e:'#fff'};this.info=SPEC[SPMAP[d.sp]||'blob'](this.inner,pal,d);
    const sc=d.boss?1.25:1;this.inner.scale.setScalar(sc);this.sc=sc;
    this.mats=[];this.inner.traverse(o=>{if(o.isMesh&&o.name!=='outline'){o.castShadow=true;const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)if(m.isMeshToonMaterial&&!this.mats.includes(m))this.mats.push(m)}});
    this.mats.forEach(m=>addRim(m,pal.l,.42,2.6));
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
