// ステージ（空・地面・草・小物）と天候、魔法への環境の反応
import {THREE,scene,R,pick,TAU,lerp,clamp,toon,outline,glowMat,emit,burst,onUpdate,addFx,shake,flash,light,G,fast,TEX,runeTex} from './engine.js';
const V3=THREE.Vector3;
export const FOE_POS=new V3(0,0,10);

// ---------- 空：グラデーション＋星＋雲（fbm）----------
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new THREE.Color()},hor:{value:new THREE.Color()},cloudC:{value:new THREE.Color()},cover:{value:.35},dark:{value:0},spd:{value:.01},t:{value:0},stars:{value:1},flashA:{value:0},moon:{value:1},moonDir:{value:new V3(-.35,.42,1).normalize()},glowC:{value:new THREE.Color(0,0,0)}},
  vertexShader:`varying vec3 vD;void main(){vD=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`uniform vec3 top,hor,cloudC,glowC;uniform float cover,dark,spd,t,stars,flashA,moon;uniform vec3 moonDir;varying vec3 vD;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}
  void main(){vec3 d=normalize(vD);float y=d.y;
    vec3 c=mix(hor,top,smoothstep(-.05,.55,y));
    c+=glowC*smoothstep(.35,-.05,y);
    if(stars>0.){vec2 sp=d.xz/(abs(y)+.25)*140.;float s=step(.9965,h(floor(sp)))*smoothstep(.05,.4,y);c+=vec3(s)*stars*(.6+.4*sin(t*3.+h(floor(sp))*40.));}
    float md=dot(d,moonDir);c+=vec3(1.,.96,.85)*moon*(smoothstep(.9985,.9992,md)*.9+pow(max(md,0.),120.)*.12);
    if(y>-.02){vec2 cp=d.xz/(y+.18)*1.4+vec2(t*spd,t*spd*.4);float f=fbm(cp)+fbm(cp*2.3-t*spd*2.)*.35;
      float cl=smoothstep(1.-cover,1.25-cover*.5,f)*smoothstep(-.02,.18,y);
      vec3 cc=mix(cloudC,cloudC*.25,dark)+flashA*vec3(.9,.9,1.);c=mix(c,cc,cl*.92);c+=flashA*.25*vec3(.8,.85,1.);}
    gl_FragColor=vec4(c,1.);}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(500,32,16),skyMat);sky.renderOrder=-10;sky.frustumCulled=false;

// ---------- 草（風と衝撃波でなびく）----------
const grassMat=new THREE.ShaderMaterial({side:THREE.DoubleSide,
  uniforms:{t:{value:0},wind:{value:.25},wdir:{value:new THREE.Vector2(.6,.8)},c1:{value:new THREE.Color()},c2:{value:new THREE.Color()},ip:{value:new V3(0,0,10)},it:{value:99},ia:{value:0},fogC:{value:new THREE.Color()},fogD:{value:.02}},
  vertexShader:`uniform float t,wind,it,ia;uniform vec2 wdir;uniform vec3 ip;varying float vY;varying float vF;
  void main(){vY=uv.y;vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.);float k=uv.y*uv.y;
    float w=sin(t*2.2+wp.x*.4+wp.z*.3)*.5+sin(t*5.1+wp.x*1.3)*.15;wp.xz+=wdir*(wind*(.6+w)*k*.9);
    vec2 d=wp.xz-ip.xz;float r=length(d);float front=it*14.;float ring=exp(-pow((r-front)*.6,2.))*ia*exp(-it*1.2);wp.xz+=normalize(d+.001)*ring*k*1.4;wp.y-=ring*k*.3;
    vec4 mv=viewMatrix*wp;vF=-mv.z;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 c1,c2,fogC;uniform float fogD;varying float vY;varying float vF;void main(){vec3 c=mix(c1,c2,vY);float f=1.-exp(-fogD*fogD*vF*vF);gl_FragColor=vec4(mix(c,fogC,f),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});
function grass(n,c1,c2,rmin=3,rmax=40,h=.5){
  const g=new THREE.PlaneGeometry(.07,h,1,3);g.translate(0,h/2,0);
  const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/h;p.setX(i,p.getX(i)*(1-y*.9))}
  const m=new THREE.InstancedMesh(g,grassMat,n);const o=new THREE.Object3D();let k=0;
  for(let i=0;i<n*3&&k<n;i++){const a=R(0,TAU),r=Math.pow(R(0,1),.8)*(rmax-rmin)+rmin;const x=Math.sin(a)*r,z=Math.cos(a)*r+5;
    if(Math.abs(x)<1.6&&z>-3&&z<13)continue;
    o.position.set(x,0,z);o.rotation.set(R(-.15,.15),R(0,TAU),R(-.15,.15));const s=R(.6,1.3);o.scale.set(s,s*R(.6,1.4),s);o.updateMatrix();m.setMatrixAt(k++,o.matrix)}
  m.count=k;grassMat.uniforms.c1.value.set(c1);grassMat.uniforms.c2.value.set(c2);m.frustumCulled=false;return m}

// ---------- 小物 ----------
function rockGeo(r,d=1){const g=new THREE.DodecahedronGeometry(r,d);const p=g.attributes.position;for(let i=0;i<p.count;i++){const v=new V3().fromBufferAttribute(p,i);v.multiplyScalar(R(.82,1.12));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
export {rockGeo};
function tree(c1,c2,h=6){const g=new THREE.Group();const tr=new THREE.Mesh(new THREE.CylinderGeometry(.18,.32,h*.4,6),toon(c2));tr.position.y=h*.2;g.add(tr);
  for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(h*(.32-i*.07),h*.42,7),toon(c1));c.position.y=h*(.42+i*.2);g.add(c)}return g}
function crystal(c,h=1.5){const m=new THREE.Mesh(new THREE.OctahedronGeometry(.4,0),new THREE.MeshToonMaterial({color:c,emissive:c,emissiveIntensity:.8}));m.scale.set(.6,h,.6);return m}
function pillar(c,h=7){const g=new THREE.Group();const m=toon(c);const b=new THREE.Mesh(new THREE.CylinderGeometry(.55,.6,h,12),m);b.position.y=h/2;g.add(outline(b,.03));
  const cap=new THREE.Mesh(new THREE.BoxGeometry(1.6,.4,1.6),m);cap.position.y=h+.2;g.add(outline(cap,.03));const base=cap.clone();base.position.y=.2;g.add(base);return g}

// ---------- 地面 ----------
function ground(c1,c2,r=120){const g=new THREE.CircleGeometry(r,96,0,TAU);g.rotateX(-Math.PI/2);const p=g.attributes.position;const cols=[];const a=new THREE.Color(c1),b=new THREE.Color(c2),c=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const n=(Math.sin(x*.37)+Math.sin(z*.29+x*.13)+Math.sin(x*1.3+z*1.1)*.4)*.25+.5;c.copy(a).lerp(b,clamp(n,0,1));cols.push(c.r,c.g,c.b);
    const d=Math.hypot(x,z-5);if(d>30)p.setY(i,(d-30)*.08*(Math.sin(x*.2)*.5+1))}
  g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;return m}

// ---------- ステージ定義 ----------
// 天候の見た目（基準）
const AREA=[
  {n:'月夜の草原',top:'#0b1a4a',hor:'#3a5aa0',cloud:'#8ea0d0',g1:'#1d4a30',g2:'#2c6a3a',gc1:'#1f5a30',gc2:'#7ac070',fog:'#25386a',fd:.018,amb:'firefly',moon:1,stars:1,grass:4200,hemi:['#8ab0ff','#1a2a1a',1.2],sun:['#bcd0ff',1.6]},
  {n:'水晶の洞窟',top:'#07061a',hor:'#241c4a',cloud:'#30285a',g1:'#1c1830',g2:'#2c2648',fog:'#16122e',fd:.03,amb:'mote',moon:0,stars:.3,cave:1,hemi:['#9a8aff','#100a1c',1.1],sun:['#b0a0ff',1.2]},
  {n:'嵐の森',top:'#071a12',hor:'#28503a',cloud:'#5a7a68',g1:'#14301e',g2:'#22462a',gc1:'#174a26',gc2:'#5aa050',fog:'#1a3428',fd:.028,amb:'spore',moon:0,stars:.4,grass:3600,trees:1,hemi:['#a0ffc8','#0a1a10',1.1],sun:['#c8ffd8',1.2]},
  {n:'氷の神殿',top:'#0c2850',hor:'#7aa8d8',cloud:'#d0e4f8',g1:'#a8c4e0',g2:'#d8e8f8',fog:'#8ab0d8',fd:.02,amb:'snow',moon:0,stars:0,pillars:1,hemi:['#d8ecff','#5a7aa0',1.4],sun:['#ffffff',1.8]},
  {n:'灼熱の火山',top:'#1a0404',hor:'#8a2a0a',cloud:'#5a2a20',g1:'#1a0c08',g2:'#2e1810',fog:'#3a1206',fd:.024,amb:'ember',moon:0,stars:0,lava:1,hemi:['#ff8a5a','#200804',1.1],sun:['#ffb080',1.4],glow:'#ff4a10'},
  {n:'魔王城の深淵',top:'#05020c',hor:'#3a0c50',cloud:'#4a2a60',g1:'#140a1e',g2:'#221030',fog:'#1c0a28',fd:.024,amb:'void',moon:1,stars:1,castle:1,hemi:['#c08aff','#0a0410',1.1],sun:['#d8b0ff',1.3],glow:'#6a1a8a'},
  {n:'研究所',top:'#0a1236',hor:'#3a3a80',cloud:'#7a80c0',g1:'#1c2040',g2:'#283060',gc1:'#1f4a3a',gc2:'#6ab090',fog:'#22285a',fd:.016,amb:'mote',moon:1,stars:1,lab:1,grass:1800,hemi:['#a8b8ff','#141830',1.2],sun:['#c8d0ff',1.5]}
];
export const areaIdx=i=>Math.min(5,i>>1);
// 天候：属性ごと
export const WEATHER={
  fire:{n:'灼熱',top:'#3a0a04',hor:'#ff6a20',cloud:'#ff9a50',fog:'#7a2a0a',fd:.022,cover:.45,dark:.1,wind:.35,glow:'#ff5a10',tint:[1.12,.95,.85]},
  water:{n:'豪雨',top:'#0a1220',hor:'#2a3a50',cloud:'#5a6a80',fog:'#2a3a4a',fd:.04,cover:.95,dark:.75,wind:.6,tint:[.9,.97,1.08]},
  wind:{n:'暴風',top:'#0e2a2a',hor:'#4a8a80',cloud:'#b0d8d0',fog:'#3a6a66',fd:.026,cover:.75,dark:.3,wind:1.6,spd:.12,tint:[.95,1.05,1]},
  earth:{n:'砂嵐',top:'#2a1a0a',hor:'#b08040',cloud:'#c09a60',fog:'#8a6430',fd:.055,cover:.6,dark:.25,wind:1.1,tint:[1.1,1,.82]},
  thunder:{n:'雷雲',top:'#06060e',hor:'#1a1a2e',cloud:'#3a3a52',fog:'#141424',fd:.03,cover:1,dark:.85,wind:.8,tint:[.9,.92,1.1]}
};

export const W={root:null,area:null,ai:-1,wx:null,wxK:0,wind:.25,windDir:new THREE.Vector2(.5,.85),hemi:null,sun:null,decals:[],props:[],flashT:0,cur:{},ambT:0};
const scratch={top:new THREE.Color(),hor:new THREE.Color(),cloud:new THREE.Color(),fog:new THREE.Color(),glow:new THREE.Color()};
let rain=null;
export function buildArena(ai){
  if(W.ai===ai&&W.root)return;W.ai=ai;
  if(W.root)scene.remove(W.root);
  const A=AREA[ai];W.area=A;const root=new THREE.Group();W.root=root;scene.add(root);
  root.add(sky);
  scene.fog=new THREE.FogExp2(A.fog,A.fd);
  W.hemi=new THREE.HemisphereLight(A.hemi[0],A.hemi[1],A.hemi[2]);root.add(W.hemi);
  const sun=new THREE.DirectionalLight(A.sun[0],A.sun[1]);sun.position.set(-8,14,-4);sun.target.position.set(0,0,6);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-9;sc.right=9;sc.top=16;sc.bottom=-4;sc.near=1;sc.far=40;sun.shadow.bias=-.0015;sun.shadow.normalBias=.02;
  root.add(sun,sun.target);W.sun=sun;
  root.add(ground(A.g1,A.g2));
  if(A.grass)root.add(grass(A.grass*2.4,A.gc1,A.gc2,1.5,34,.38));
  const P=W.props=[];
  const ring=(n,r0,r1,mk,skip=true)=>{for(let i=0;i<n;i++){const a=R(0,TAU),r=R(r0,r1);const x=Math.sin(a)*r,z=Math.cos(a)*r+5;if(skip&&z<-2&&Math.abs(x)<10)continue;const o=mk(i);o.position.set(x,0,z);o.rotation.y=R(0,TAU);root.add(o);P.push(o)}};
  if(ai===0){ring(26,26,60,()=>{const t=tree('#173a2a','#2a1a12',R(5,9));t.userData.sway=R(.5,1);return t})}
  if(A.trees){ring(60,14,55,()=>{const t=tree(pick(['#123a22','#1a4a2a','#0e2e1c']),'#2a1a10',R(6,12));t.userData.sway=R(.6,1.2);return t})}
  if(A.cave){ring(50,12,40,i=>{const c=new THREE.Mesh(new THREE.ConeGeometry(R(.6,1.6),R(3,9),6),toon('#2a2448'));c.position.y=1;return c});
    ring(40,7,35,i=>{const g=new THREE.Group();const n=2+(Math.random()*3|0),cc=pick(['#8a6aff','#5ac8ff','#ff6ad8']);for(let j=0;j<n;j++){const c=crystal(cc,R(1,2.4));c.position.set(R(-.5,.5),.6,R(-.5,.5));c.rotation.z=R(-.5,.5);g.add(c)}return g});
    const ceil=new THREE.Mesh(new THREE.SphereGeometry(70,24,12,0,TAU,0,Math.PI/2.3),new THREE.MeshLambertMaterial({color:'#120e24',side:THREE.BackSide}));ceil.position.z=5;ceil.scale.y=.45;root.add(ceil)}
  if(A.pillars){ring(16,12,30,()=>pillar('#c8d8f0',R(7,10)));
    for(let i=0;i<4;i++){const ic=crystal('#9adcff',R(2,4));ic.position.set(R(-14,14),1,R(18,30));root.add(ic)}}
  if(A.lava){const lm=new THREE.ShaderMaterial({uniforms:{t:{value:0}},vertexShader:`varying vec2 vU;void main(){vU=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`uniform float t;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float v=n(vU*.6+t*.15)+n(vU*1.7-t*.2)*.5;vec3 c=mix(vec3(1.8,.35,.05),vec3(3.,1.6,.4),smoothstep(.7,1.3,v));gl_FragColor=vec4(c,1.);}`});
    W.lavaMat=lm;for(let i=0;i<9;i++){const g=new THREE.CircleGeometry(R(2,5),20);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,lm);const a=R(0,TAU),r=R(9,30);m.position.set(Math.sin(a)*r,.05,Math.cos(a)*r+8);if(m.position.z<0&&Math.abs(m.position.x)<6)continue;m.scale.set(1,1,R(.5,1.5));root.add(m)}
    const vol=new THREE.Mesh(new THREE.ConeGeometry(40,30,24,1,true),toon('#1a0a06'));vol.position.set(-30,12,110);root.add(vol);
    const vg=new THREE.Mesh(new THREE.SphereGeometry(8,16,8),glowMat('#ff5a10',{opacity:.6}));vg.position.set(-30,27,110);root.add(vg);
    ring(30,10,40,()=>{const r=new THREE.Mesh(rockGeo(R(.6,1.8)),toon('#24140c'));r.position.y=.3;return r})}
  if(A.castle){for(let i=0;i<9;i++){const g=new THREE.Group();const h=R(18,40);const b=new THREE.Mesh(new THREE.CylinderGeometry(R(2,4),R(3,5),h,8),toon('#1a0c26'));b.position.y=h/2;const c=new THREE.Mesh(new THREE.ConeGeometry(R(3,5),R(6,12),8),toon('#2a1040'));c.position.y=h+4;g.add(b,c);
      const w=new THREE.Mesh(new THREE.BoxGeometry(.8,1.4,.2),glowMat('#ff4a8a'));w.position.set(0,h*.7,-3.5);g.add(w);g.position.set((i-4)*14+R(-4,4),0,70+R(0,30));root.add(g)}
    ring(24,8,30,()=>{const r=new THREE.Mesh(rockGeo(R(.4,1.2)),toon('#2a1a3a'));r.position.y=R(2,7);r.userData.float=R(0,TAU);return r})}
  if(A.lab){const disk=new THREE.Mesh(new THREE.CylinderGeometry(9,9.6,.6,48),toon('#3a3f6a'));disk.position.set(0,-.25,5);disk.receiveShadow=true;root.add(disk);
    const rc=new THREE.Mesh(new THREE.CircleGeometry(8.4,64).rotateX(-Math.PI/2),glowMat('#6a8aff',{map:runeTex('#7a9aff','#c8a8ff',3),opacity:.35}));rc.position.set(0,.07,5);root.add(rc);W.labRune=rc;
    ring(10,10.5,11,()=>pillar('#5a6098',R(5,7)),false);
    for(let i=0;i<7;i++){const c=crystal(pick(['#7a9aff','#c8a8ff','#7affd8']),R(.6,1));const a=i/7*TAU;c.position.set(Math.sin(a)*13,R(3,6),Math.cos(a)*13+5);c.userData.float=R(0,TAU);root.add(c);P.push(c)}}
  // 小石
  if(!A.lab)ring(26,6,26,()=>{const r=new THREE.Mesh(rockGeo(R(.2,.6)),toon(A.g2));r.position.y=.05;return r});
  // 雨
  rain=makeRain();root.add(rain);
  W.wx=null;W.wxK=0;applyLook(1);
}
function makeRain(){const n=1400,g=new THREE.BufferGeometry(),p=new Float32Array(n*6);for(let i=0;i<n;i++){const x=R(-20,20),y=R(0,22),z=R(-6,24);p.set([x,y,z,x,y-.7,z],i*6)}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#9ab8e0',transparent:true,opacity:0,depthWrite:false}));m.frustumCulled=false;return m}

// 見た目を基準と天候の間で補間
function applyLook(k){
  const A=W.area,X=W.wx?WEATHER[W.wx]:null,q=X?W.wxK:0;const s=scratch;
  s.top.set(A.top);s.hor.set(A.hor);s.cloud.set(A.cloud);s.fog.set(A.fog);s.glow.set(A.glow||'#000000');
  let cover=A.cave?0:.35,dark=0,wind=.25,fd=A.fd,spd=.01;
  if(X){s.top.lerp(new THREE.Color(X.top),q);s.hor.lerp(new THREE.Color(X.hor),q);s.cloud.lerp(new THREE.Color(X.cloud),q);s.fog.lerp(new THREE.Color(X.fog),q);s.glow.lerp(new THREE.Color(X.glow||'#000000'),q);
    cover=lerp(cover,X.cover,q);dark=lerp(0,X.dark,q);wind=lerp(.25,X.wind,q);fd=lerp(fd,X.fd,q);spd=lerp(.01,X.spd||.04,q)}
  const u=skyMat.uniforms;u.top.value.copy(s.top);u.hor.value.copy(s.hor);u.cloudC.value.copy(s.cloud);u.glowC.value.copy(s.glow).multiplyScalar(.5);
  u.cover.value=cover+W.cur.cover;u.dark.value=clamp(dark+W.cur.dark,0,1);u.spd.value=spd;u.stars.value=A.stars*(1-q)*(1-W.cur.dark);u.moon.value=A.moon*(1-q*.9);
  scene.fog.color.copy(s.fog);scene.fog.density=fd+W.cur.fog;
  grassMat.uniforms.fogC.value.copy(s.fog);grassMat.uniforms.fogD.value=scene.fog.density;
  W.wind=wind+W.cur.wind;grassMat.uniforms.wind.value=W.wind;
  W.hemi.intensity=A.hemi[2]*(1-.45*clamp(dark+W.cur.dark,0,1));W.sun.intensity=A.sun[1]*(1-.6*clamp(dark+W.cur.dark,0,1));
}
W.cur={cover:0,dark:0,fog:0,wind:0};
export function setWeather(el){W.wx=el;W.wxK=0}
export function clearWeather(){if(W.wx){const e=W.wx;addFx(1500,k=>{W.wxK=1-k},{end:()=>{if(W.wx===e)W.wx=null}})}}

// ---------- 環境の反応 ----------
const decalCache={};
function decalTex(kind){if(decalCache[kind])return decalCache[kind];const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);
  if(kind==='crack'){g.strokeStyle='#fff';g.lineCap='round';for(let i=0;i<11;i++){let a=i/11*TAU+R(-.2,.2),x=0,y=0;g.lineWidth=7;g.beginPath();g.moveTo(0,0);for(let j=0;j<6;j++){a+=R(-.5,.5);x+=Math.cos(a)*R(12,24);y+=Math.sin(a)*R(12,24);g.lineTo(x,y);g.lineWidth*=.8}g.stroke()}}
  else{const r=g.createRadialGradient(0,0,0,0,0,128);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.6,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;for(let i=0;i<8;i++){g.beginPath();g.arc(R(-30,30),R(-30,30),R(50,100),0,TAU);g.fill()}}
  const t=new THREE.CanvasTexture(c);decalCache[kind]=t;return t}
export function decal(p,kind,color,size=3,life=6,glowC){if(fast())return;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(size,size).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:decalTex(kind),color,transparent:true,depthWrite:false,opacity:.9,polygonOffset:true,polygonOffsetFactor:-2}));
  m.position.set(p.x,.04+Math.random()*.01,p.z);m.rotation.y=R(0,TAU);W.root.add(m);
  let gm=null;if(glowC){gm=new THREE.Mesh(m.geometry,glowMat(glowC,{map:decalTex(kind)}));gm.position.copy(m.position);gm.position.y+=.01;gm.rotation.y=m.rotation.y;W.root.add(gm)}
  addFx(life*1000,k=>{m.material.opacity=.9*(1-Math.max(0,k-.6)/.4);if(gm)gm.material.opacity=Math.pow(1-k,2)},{end:()=>{W.root.remove(m);gm&&W.root.remove(gm)}})}
// 草の衝撃波
export function grassWave(p,a=1){grassMat.uniforms.ip.value.copy(p);grassMat.uniforms.it.value=0;grassMat.uniforms.ia.value=a}
// 飛び散る岩
const debrisGeo=[rockGeo(.25,0),rockGeo(.4,0),rockGeo(.15,0)];
export function debris(p,n,c,sp=8){if(fast())return;const m=toon(c);for(let i=0;i<n;i++){const r=new THREE.Mesh(pick(debrisGeo),m);r.castShadow=true;r.position.copy(p);r.position.y=Math.max(.2,p.y);W.root.add(r);
  const v=new V3(R(-1,1),R(.6,1.6),R(-1,1)).multiplyScalar(sp*R(.4,1));const w=new V3(R(-8,8),R(-8,8),R(-8,8));let y=0;
  addFx(R(1400,2400),(k,dt)=>{v.y-=18*dt;r.position.addScaledVector(v,dt);r.rotation.x+=w.x*dt;r.rotation.y+=w.y*dt;if(r.position.y<.12){r.position.y=.12;v.y*=-.35;v.x*=.6;v.z*=.6;w.multiplyScalar(.6)}if(k>.8)r.scale.setScalar((1-k)/.2)},{end:()=>W.root.remove(r)})}}
// 空が一瞬暗くなる・稲光
export function skyPulse(dark,ms){addFx(ms,k=>{const e=Math.sin(k*Math.PI);W.cur.dark=dark*e;W.cur.cover=.4*e})}
export function skyFlash(a=1){W.flashT=Math.max(W.flashT,a)}
export function gust(a,ms){addFx(ms,k=>{W.cur.wind=a*Math.sin(k*Math.PI)})}
// 威力に応じて：1=小 2=中 3=大 4=天候が変わる
export function react(tier,els,p){
  if(fast())return;
  grassWave(p,[.4,.8,1.3,1.8][tier-1]);
  if(tier>=2){decal(p,'crack','#140a10',2+tier*1.4,7);gust(.6*tier,900)}
  if(tier>=3){skyPulse(.6,1600);debris(p,10,W.area.g2,9);for(let i=0;i<20;i++)emit({p:new V3(p.x+R(-3,3),.3,p.z+R(-3,3)),v:new V3(R(-3,3),R(.5,2),R(-3,3)),c:'#5a5060',s:R(1.2,2.4),s1:R(3,4),l:R(1.2,2),t:'smoke',a:.55,d:1.2})}
  if(tier>=4)skyFlash(.8);
}

// ---------- 毎フレーム ----------
onUpdate((dt,rdt)=>{
  if(!W.root)return;const t=G.t;
  const u=skyMat.uniforms;u.t.value=t;grassMat.uniforms.t.value=t;
  if(grassMat.uniforms.it.value<20)grassMat.uniforms.it.value+=dt;
  if(W.lavaMat)W.lavaMat.uniforms.t.value=t;
  if(W.labRune)W.labRune.rotation.y+=dt*.05;
  if(W.wx&&W.wxK<1)W.wxK=Math.min(1,W.wxK+dt/1.8);
  applyLook();
  // 稲光
  if(W.wx==='thunder'&&W.wxK>.5&&Math.random()<dt*.5)W.flashT=R(.6,1);
  W.flashT*=Math.exp(-dt*9);u.flashA.value=W.flashT;if(W.flashT>.05){W.hemi.intensity+=W.flashT*2}
  // 小物が揺れる
  for(const o of W.props){if(o.userData.sway)o.rotation.z=Math.sin(t*1.3+o.position.x)*.012*W.wind*o.userData.sway*2;if(o.userData.float!=null)o.position.y+=Math.sin(t*1.2+o.userData.float)*.004}
  // 雨
  const rk=W.wx==='water'?W.wxK:0;rain.material.opacity=rk*.55;
  if(rk>0){const p=rain.geometry.attributes.position.array;for(let i=0;i<p.length;i+=6){p[i+1]-=dt*28;p[i+4]-=dt*28;p[i]+=dt*4;p[i+3]+=dt*4;if(p[i+4]<0){const x=R(-20,20),z=R(-6,24),y=R(18,24);p[i]=x;p[i+1]=y;p[i+2]=z;p[i+3]=x-.12;p[i+4]=y-.8;p[i+5]=z;if(Math.random()<.05)emit({p:new V3(x,.05,z),v:new V3(0,1,0),c:'#9ab8e0',s:.12,l:.25,i:1})}}rain.geometry.attributes.position.needsUpdate=true}
  // 環境の粒子
  W.ambT+=dt;const A=W.area;const wx=W.wx&&W.wxK>.3?W.wx:null;
  const rate=wx?60:12;
  while(W.ambT>1/rate){W.ambT-=1/rate;
    const p=new V3(R(-14,14),R(0,8),R(-4,26));
    if(wx==='fire')emit({p:new V3(p.x,R(0,2),p.z),v:new V3(R(-.5,.5),R(1,3),R(-.5,.5)),c:pick(['#ff6a1a','#ffb040']),s:R(.06,.14),l:R(1.5,3),i:3,d:.2});
    else if(wx==='wind')emit({p,v:new V3(W.windDir.x*R(12,20),R(-1,1),W.windDir.y*R(12,20)),c:'#d0ffe8',s:R(.05,.1),s1:.05,l:R(.6,1.2),i:1.4,d:0});
    else if(wx==='earth')emit({p,v:new V3(R(8,14),R(-.5,.5),R(2,5)),c:'#c09a60',s:R(.6,1.4),s1:1.6,l:R(1,2),t:'smoke',a:.35,d:0});
    else if(wx==='thunder'){if(Math.random()<.3)emit({p,v:new V3(R(-.3,.3),R(-.2,.2),R(-.3,.3)),c:'#c8d0ff',s:R(.05,.1),l:R(.3,.8),i:2.5,t:'star'})}
    else if(!wx){
      if(A.amb==='firefly'&&Math.random()<.5)emit({p:new V3(p.x,R(.3,2.5),p.z),v:new V3(R(-.3,.3),R(-.1,.2),R(-.3,.3)),c:'#d8ff6a',s:.08,s1:.08,l:R(2,4),i:2.5,d:.1});
      if(A.amb==='mote'&&Math.random()<.5)emit({p,v:new V3(0,R(.1,.4),0),c:pick(['#9a8aff','#6ad8ff','#ffb0f0']),s:.07,s1:.07,l:R(2,4),i:2.5,d:.1});
      if(A.amb==='spore')emit({p,v:new V3(R(-.2,.2),R(.05,.3),R(-.2,.2)),c:'#b0ff8a',s:.06,s1:.06,l:R(2,4),i:1.8,d:.1});
      if(A.amb==='snow')emit({p:new V3(p.x,R(6,10),p.z),v:new V3(R(.2,.8),-R(.6,1.2),R(-.2,.2)),c:'#ffffff',s:R(.05,.1),s1:.08,l:R(5,8),i:1.2,d:0});
      if(A.amb==='ember')emit({p:new V3(p.x,R(0,1),p.z),v:new V3(R(-.3,.3),R(.8,2),R(-.3,.3)),c:pick(['#ff6a1a','#ffb040']),s:R(.05,.1),l:R(1.5,3),i:3,d:.2});
      if(A.amb==='void'&&Math.random()<.6)emit({p,v:new V3(0,R(.2,.6),0),c:pick(['#b06aff','#ff4a8a']),s:R(.06,.12),l:R(2,3),i:2.2,d:.1});
    }}
});
