// ステージ（空・地面・草・小物）と天候、魔法への環境の反応
import {THREE,scene,R,pick,TAU,lerp,clamp,toon,outline,glowMat,emit,burst,onUpdate,addFx,shake,flash,light,G,fast,TEX,runeTex} from './engine.js';
const V3=THREE.Vector3;
export const FOE_POS=new V3(0,0,10);

// ---------- 空：グラデーション＋星＋雲（fbm）----------
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new THREE.Color()},hor:{value:new THREE.Color()},cloudC:{value:new THREE.Color()},cover:{value:.35},dark:{value:0},spd:{value:.01},t:{value:0},stars:{value:1},flashA:{value:0},moon:{value:1},moonDir:{value:new V3(-.35,.42,1).normalize()},moonC:{value:new THREE.Color('#fff4d8')},glowC:{value:new THREE.Color(0,0,0)}},
  vertexShader:`varying vec3 vD;void main(){vD=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}`,
  fragmentShader:`uniform vec3 top,hor,cloudC,glowC,moonC;uniform float cover,dark,spd,t,stars,flashA,moon;uniform vec3 moonDir;varying vec3 vD;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+7.1;a*=.5;}return v;}
  void main(){vec3 d=normalize(vD);float y=d.y;
    vec3 c=mix(hor,top,smoothstep(-.05,.55,y));
    c+=glowC*smoothstep(.35,-.05,y);
    if(stars>0.){vec2 sp=d.xz/(abs(y)+.25)*140.;float s=step(.9965,h(floor(sp)))*smoothstep(.05,.4,y);c+=vec3(s)*stars*(.6+.4*sin(t*3.+h(floor(sp))*40.));}
    float md=dot(d,moonDir);c+=moonC*moon*(smoothstep(.9985,.9992,md)*.9+pow(max(md,0.),120.)*.12);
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
function ground(c1,c2,r=120){const g=new THREE.RingGeometry(.01,r,96,60);g.rotateX(-Math.PI/2);const p=g.attributes.position;const cols=[];const a=new THREE.Color(c1),b=new THREE.Color(c2),c=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);const n=(Math.sin(x*.37)+Math.sin(z*.29+x*.13)+Math.sin(x*1.3+z*1.1)*.4)*.25+.5;c.copy(a).lerp(b,clamp(n,0,1));cols.push(c.r,c.g,c.b);
    const d=Math.hypot(x,z-5);if(d>30)p.setY(i,(d-30)*.08*(Math.sin(x*.2)*.5+1))}
  g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.computeVertexNormals();
  const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true}));m.receiveShadow=true;return m}

// ---------- 洞窟・ダンジョン用の部品 ----------
// 石レンガ・床タイルのテクスチャ
const texCache={};
function brickTex(kind,c1,c2){const key=kind+c1+c2;if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  const a=new THREE.Color(c1),b=new THREE.Color(c2),m=new THREE.Color();const css=k=>{m.copy(a).lerp(b,k);return '#'+m.getHexString()};
  g.fillStyle=css(.0);g.fillRect(0,0,256,256);
  if(kind==='brick'){const rh=32,rw=64;for(let y=0;y<8;y++)for(let x=-1;x<5;x++){const ox=(y%2)*rw/2;g.fillStyle=css(R(.35,1));g.fillRect(x*rw+ox+3,y*rh+3,rw-6,rh-6);g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x*rw+ox+3,y*rh+rh-9,rw-6,6)}}
  else{const s=64;for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=css(R(.4,1));g.fillRect(x*s+3,y*s+3,s-6,s-6);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(x*s+3,y*s+3,s-6,5)}
    g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;for(let i=0;i<10;i++){g.beginPath();let x=R(0,256),y=R(0,256);g.moveTo(x,y);for(let j=0;j<4;j++){x+=R(-20,20);y+=R(-20,20);g.lineTo(x,y)}g.stroke()}}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;texCache[key]=t;return t}
// 岩肌の壁と天井（中心 z=8 の大きな空洞）
function caveShell(wall,r=28,h=22){const g=new THREE.Group();
  const cg=new THREE.CylinderGeometry(r,r*1.1,h,72,10,true);const p=cg.attributes.position;const cols=[];const a=new THREE.Color(wall),c=new THREE.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const ang=Math.atan2(z,x);const n=Math.sin(ang*7+y*.3)*.5+Math.sin(ang*17-y*.7)*.3+Math.sin(ang*3+y*.15)*.8;const k=1+n*.07;p.setX(i,x*k);p.setZ(i,z*k);c.copy(a).multiplyScalar(.75+n*.18+(y/h+.5)*.2);cols.push(c.r,c.g,c.b)}
  cg.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));cg.computeVertexNormals();
  const wm=new THREE.Mesh(cg,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.BackSide}));wm.position.set(0,h/2-1,8);g.add(wm);
  const ceil=new THREE.Mesh(new THREE.SphereGeometry(r*1.05,40,12,0,TAU,0,Math.PI/2),new THREE.MeshLambertMaterial({color:new THREE.Color(wall).multiplyScalar(.6),side:THREE.BackSide}));ceil.scale.y=.35;ceil.position.set(0,h-1.5,8);g.add(ceil);
  // 鍾乳石
  for(let i=0;i<46;i++){const a=R(0,TAU),rr=R(6,r-2);const s=new THREE.Mesh(new THREE.ConeGeometry(R(.4,1.4),R(2,7),6),toon(new THREE.Color(wall).multiplyScalar(R(.7,1.05))));s.rotation.x=Math.PI;s.position.set(Math.cos(a)*rr,h-2-R(0,2)+(rr/r)*-2,Math.sin(a)*rr+8);if(s.position.z<-1&&Math.abs(s.position.x)<5)continue;g.add(s)}
  return g}
function torch(c,lightOn=true){const g=new THREE.Group();const st=new THREE.Mesh(new THREE.CylinderGeometry(.07,.05,.7,6),toon('#3a2a1a'));st.position.y=.35;g.add(st);
  const bowl=new THREE.Mesh(new THREE.CylinderGeometry(.2,.1,.18,8),toon('#2a2a2a'));bowl.position.y=.75;g.add(bowl);
  const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:new THREE.Color(c).multiplyScalar(1.6),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));fl.scale.set(.6,.9,1);fl.position.y=1.05;g.add(fl);
  const core=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:new THREE.Color('#fff2c0').multiplyScalar(1.4),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));core.scale.set(.25,.4,1);core.position.y=.98;g.add(core);
  g.userData.flame=[fl,core];g.userData.fc=c;
  if(lightOn){const l=new THREE.PointLight(c,9,16,1.3);l.position.y=1.2;g.add(l);g.userData.light=l}
  return g}
function brazier(c){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.CylinderGeometry(.6,.35,.6,10),toon('#2a2230'));b.position.y=1.3;outline(b,.03);const leg=new THREE.Mesh(new THREE.CylinderGeometry(.12,.25,1,6),toon('#2a2230'));leg.position.y=.5;g.add(b,leg);
  const fl=new THREE.Sprite(new THREE.SpriteMaterial({map:TEX.soft,color:new THREE.Color(c).multiplyScalar(1.6),blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));fl.scale.set(1.4,2,1);fl.position.y=2.1;g.add(fl);
  g.userData.flame=[fl];g.userData.fc=c;g.userData.big=1;const l=new THREE.PointLight(c,14,20,1.3);l.position.y=2.4;g.add(l);g.userData.light=l;return g}
// 溶岩
let lavaMatS=null;
function lavaMat(){if(lavaMatS)return lavaMatS;lavaMatS=new THREE.ShaderMaterial({polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{t:{value:0},flow:{value:new THREE.Vector2(0,0)}},vertexShader:`varying vec2 vU;varying vec2 vUV;void main(){vU=(modelMatrix*vec4(position,1.)).xz;vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float t;uniform vec2 flow;varying vec2 vU;varying vec2 vUV;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 q=vU+flow*t;float v=n(q*.6+t*.12)+n(q*1.7-t*.18)*.5+n(q*4.)*.2;float crust=smoothstep(.95,1.25,v);vec3 c=mix(vec3(1.3,.28,.04),vec3(2.2,1.1,.3),smoothstep(.55,1.,v));c=mix(c,vec3(.12,.04,.02),crust*.85);gl_FragColor=vec4(c,1.);}`});return lavaMatS}
let lavaFallS=null;
function lavaFallMat(){if(lavaFallS)return lavaFallS;lavaFallS=new THREE.ShaderMaterial({uniforms:{t:{value:0}},transparent:true,depthWrite:false,vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float t;varying vec2 vU;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float v=n(vec2(vU.x*6.,vU.y*3.+t*1.5))+n(vec2(vU.x*14.,vU.y*8.+t*2.4))*.5;float e=smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x);vec3 c=mix(vec3(1.4,.3,.04),vec3(2.4,1.2,.35),smoothstep(.6,1.2,v));gl_FragColor=vec4(c,e);}`});return lavaFallS}
// 雲海
let cloudSeaS=null;
function cloudSeaMat(){if(cloudSeaS)return cloudSeaS;cloudSeaS=new THREE.ShaderMaterial({uniforms:{t:{value:0},c1:{value:new THREE.Color('#ffffff')},c2:{value:new THREE.Color('#a8c8f0')}},transparent:true,depthWrite:false,fog:false,
  vertexShader:`varying vec2 vU;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vU=w.xz;vD=length(w.xz-vec2(0.,8.));gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`uniform float t;uniform vec3 c1,c2;varying vec2 vU;varying float vD;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+3.1;a*=.5;}return v;}
  void main(){vec2 q=vU*.06+vec2(t*.01,t*.004);float f=fbm(q)+fbm(q*2.7-t*.01)*.4;vec3 c=mix(c2,c1,smoothstep(.45,1.,f));float a=smoothstep(.3,.75,f)*smoothstep(12.,20.,vD);gl_FragColor=vec4(c,a);}`});return cloudSeaS}
function floatIsland(c1,c2,s=1){const g=new THREE.Group();const top=new THREE.Mesh(new THREE.CylinderGeometry(2.4*s,2.6*s,.6*s,9),toon(c1));const bot=new THREE.Mesh(new THREE.ConeGeometry(2.5*s,4*s,9),toon(c2));bot.rotation.x=Math.PI;bot.position.y=-2.3*s;outline(top,.04);outline(bot,.04);g.add(top,bot);return g}

// ---------- ステージ定義 ----------
// enc=1：洞窟・屋内（空が見えない）。light=[色,強さ] のたいまつ等
const AREA=[
  {n:'夕焼けの草原',top:'#24407e',hor:'#ffb27a',cloud:'#ffd2b8',g1:'#2e5a2a',g2:'#477a38',gc1:'#2a5a26',gc2:'#a8d070',fog:'#b88a7a',fd:.011,amb:'firefly',moon:0,stars:.15,grass:4200,meadow:1,hemi:['#c8d8ff','#4a3a20',1.5],sun:['#ffd6a0',2.4],glow:'#ff8a4a'},
  {n:'水晶の洞窟',top:'#141030',hor:'#2a2458',cloud:'#30285a',g1:'#3a3462',g2:'#4c467c',fog:'#16143a',fd:.012,amb:'mote',moon:0,stars:0,enc:1,wall:'#5a52a8',cave:1,hemi:['#c8c0ff','#2a2252',1.4],sun:['#d0c8ff',1.3]},
  {n:'地下マグマ洞',top:'#1a0604',hor:'#4a1206',cloud:'#3a1208',g1:'#2e1a12',g2:'#4a2a1a',fog:'#240c06',fd:.011,amb:'ember',moon:0,stars:0,enc:1,wall:'#5a3222',magma:1,hemi:['#ffd0b0','#3a1408',1.25],sun:['#ffc090',1.3]},
  {n:'古代ダンジョン',top:'#100c0a',hor:'#2a2018',cloud:'#2a2018',g1:'#5a544c',g2:'#7a7064',fog:'#2a2420',fd:.022,amb:'dust',moon:0,stars:0,enc:1,dungeon:1,stone:'#6a6258',torchC:'#ffa050',hemi:['#ffe0c0','#2a2420',1.5],sun:['#ffe8d0',1.1]},
  {n:'嵐の森',top:'#1e4a3e',hor:'#7aae96',cloud:'#a8c8b8',g1:'#1e4026',g2:'#2e5a34',gc1:'#205a2c',gc2:'#7ac060',fog:'#4a7a64',fd:.022,amb:'spore',moon:0,stars:0,grass:3600,trees:1,hemi:['#d0ffe0','#1a3020',1.6],sun:['#e8fff0',1.7]},
  {n:'氷の神殿',top:'#1a4a8a',hor:'#80aadc',cloud:'#e0ecf8',g1:'#5e86b0',g2:'#88aacc',fog:'#5e82b4',fd:.016,amb:'snow',moon:0,stars:0,pillars:1,hemi:['#d8ecff','#2a4a70',.8],sun:['#ffffff',1.2]},
  {n:'灼熱の火山',top:'#3a1410',hor:'#ff7a3a',cloud:'#c86a4a',g1:'#3a1c12',g2:'#5a2c1a',fog:'#8a3a1c',fd:.015,amb:'ember',moon:0,stars:0,lava:1,hemi:['#ffc0a0','#401008',1.6],sun:['#ffc890',2.1],glow:'#ff5a10'},
  {n:'天空神殿',top:'#2462c8',hor:'#a8d0f8',cloud:'#ffffff',g1:'#c8bea6',g2:'#b4a88e',fog:'#9cc4ee',fd:.008,amb:'feather',moon:0,stars:0,sky:1,hemi:['#eef2ff','#6a80a0',.95],sun:['#fff0d8',1.6]},
  {n:'魔王城',top:'#1e0a30',hor:'#8a3a8a',cloud:'#9a5aa8',g1:'#3a2a44',g2:'#4c3858',fog:'#3a1e4a',fd:.017,amb:'void',moon:1,moonC:'#ff6a5a',stars:1,castle:1,hemi:['#e4d8ff','#20102a',1.35],sun:['#ffd0e0',1.6],glow:'#8a2aaa'},
  {n:'深淵の迷宮',top:'#0a0a18',hor:'#1a1a34',cloud:'#1a1a34',g1:'#3e3e5a',g2:'#56567a',fog:'#20203e',fd:.022,amb:'void',moon:0,stars:0,enc:1,dungeon:1,stone:'#4e4e70',torchC:'#8a7aff',hemi:['#c8c8ff','#1a1a30',1.6],sun:['#d0d0ff',1.1]},
  {n:'研究所',top:'#0a1236',hor:'#3a3a80',cloud:'#7a80c0',g1:'#1c2040',g2:'#283060',gc1:'#1f4a3a',gc2:'#6ab090',fog:'#22285a',fd:.016,amb:'mote',moon:1,stars:1,lab:1,grass:1800,hemi:['#a8b8ff','#141830',1.2],sun:['#c8d0ff',1.5]}
];
export const LAB_AREA=AREA.length-1;
export const AREA_NAMES=AREA.map(a=>a.n);
const STAGE_AREA=[0,1,2,3,4,4,5,9,2,6,7,8];
export const areaIdx=i=>STAGE_AREA[Math.min(i,STAGE_AREA.length-1)];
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
  const A=AREA[ai];W.area=A;const root=new THREE.Group();W.root=root;scene.add(root);W.flames=[];W.lavaMats=[];
  if(!A.enc)root.add(sky);
  scene.background=A.enc?new THREE.Color(A.fog):null;
  skyMat.uniforms.moonC.value.set(A.moonC||'#fff4d8');
  scene.fog=new THREE.FogExp2(A.fog,A.fd);
  W.hemi=new THREE.HemisphereLight(A.hemi[0],A.hemi[1],A.hemi[2]);root.add(W.hemi);
  const sun=new THREE.DirectionalLight(A.sun[0],A.sun[1]);sun.position.set(-8,14,-4);sun.target.position.set(0,0,6);sun.castShadow=true;
  sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-9;sc.right=9;sc.top=16;sc.bottom=-4;sc.near=1;sc.far=40;sun.shadow.bias=-.0015;sun.shadow.normalBias=.02;
  root.add(sun,sun.target);W.sun=sun;
  if(!A.dungeon&&!A.sky)root.add(ground(A.g1,A.g2));
  if(A.grass)root.add(grass(A.grass*2.4,A.gc1,A.gc2,1.5,34,.38));
  const P=W.props=[];
  const ring=(n,r0,r1,mk,skip=true)=>{for(let i=0;i<n;i++){const a=R(0,TAU),r=R(r0,r1);const x=Math.sin(a)*r,z=Math.cos(a)*r+5;if(skip&&z<-2&&Math.abs(x)<10)continue;const o=mk(i);o.position.set(x,o.position.y,z);o.rotation.y=R(0,TAU);root.add(o);P.push(o)}};
  const addFlame=o=>{W.flames.push(o);return o};
  if(A.meadow){ring(26,24,60,()=>{const t=tree(pick(['#2a5a2a','#3a6a30','#24502a']),'#3a2618',R(5,9));t.userData.sway=R(.5,1);return t});
    for(let i=0;i<60;i++){const f=new THREE.Mesh(new THREE.SphereGeometry(.07,6,4),new THREE.MeshBasicMaterial({color:pick(['#ffe07a','#ff9ad0','#ffffff','#ffb060'])}));const a=R(0,TAU),r=R(3,22);f.position.set(Math.sin(a)*r,R(.15,.35),Math.cos(a)*r+5);if(f.position.z<-1&&Math.abs(f.position.x)<3)continue;root.add(f)}}
  if(A.trees){ring(60,14,55,()=>{const t=tree(pick(['#1e5a32','#2a6a3a','#1a4a2c']),'#3a2614',R(6,12));t.userData.sway=R(.6,1.2);return t})}
  if(A.enc&&!A.dungeon)root.add(caveShell(A.wall));
  if(A.cave){ring(40,7,24,i=>{const g=new THREE.Group();const n=2+(Math.random()*3|0),cc=pick(['#a08aff','#6ad8ff','#ff8ae0']);for(let j=0;j<n;j++){const c=crystal(cc,R(1,2.6));c.position.set(R(-.5,.5),.6,R(-.5,.5));c.rotation.z=R(-.5,.5);g.add(c)}return g});
    for(const [x,z,c] of [[-8,16,'#8a7aff'],[7,14,'#5ac8ff'],[-4,2,'#ff7ad8']]){const l=new THREE.PointLight(c,14,22,1.2);l.position.set(x,3,z);root.add(l);const cg=new THREE.Group();for(let j=0;j<4;j++){const cr=crystal(c,R(2,4));cr.position.set(R(-.8,.8),1,R(-.8,.8));cr.rotation.z=R(-.4,.4);cg.add(cr)}cg.position.set(x,0,z);root.add(cg)}}
  if(A.magma){const lm=lavaMat();
    // 敵の奥を横切る溶岩の川
    const riv=new THREE.Mesh(new THREE.PlaneGeometry(70,6,1,1).rotateX(-Math.PI/2),lm);riv.position.set(0,.12,15.5);root.add(riv);
    for(const [x,z,rr] of [[-6,6,1.8],[6.5,9,2.2],[-7.5,12,1.5],[4,2,1.2]]){const pool=new THREE.Mesh(new THREE.CircleGeometry(rr,20).rotateX(-Math.PI/2),lm);pool.position.set(x,.12,z);pool.scale.z=R(.6,1);root.add(pool)}
    for(const s of[1,-1]){const side=new THREE.Mesh(new THREE.PlaneGeometry(4,30).rotateX(-Math.PI/2),lm);side.position.set(s*12,.12,8);side.rotation.y=s*.15;root.add(side)}
    // 溶岩の滝
    for(const [x,z,w] of [[-9,27,4],[8,26,3],[0,29,5]]){const f=new THREE.Mesh(new THREE.PlaneGeometry(w,20),lavaFallMat());f.position.set(x,9,z);root.add(f);
      const gl=new THREE.PointLight('#ff6a20',16,26,1.2);gl.position.set(x,3,z-3);root.add(gl)}
    const gl2=new THREE.PointLight('#ff7a30',12,22,1.2);gl2.position.set(0,2,15);root.add(gl2);
    ring(30,8,24,()=>{const r=new THREE.Mesh(rockGeo(R(.5,1.6)),toon('#3a1a10'));r.position.y=.3;return r});
    for(let i=0;i<22;i++){const a=R(0,TAU),r=R(8,24);const x=Math.sin(a)*r,z=Math.cos(a)*r+8;if(Math.abs(x)<7&&z<16)continue;const c=new THREE.Mesh(new THREE.ConeGeometry(R(.4,1),R(1.5,4),6),new THREE.MeshToonMaterial({color:'#2a1008',emissive:'#ff4a10',emissiveIntensity:.2}));c.position.set(x,.8,z);root.add(c)}}
  if(A.dungeon){const st=A.stone;
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(26,44).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:brickTex('tile',new THREE.Color(st).multiplyScalar(.55).getStyle(),new THREE.Color(st).multiplyScalar(1.05).getStyle()).clone()}));
    fl.material.map.repeat.set(6.5,11);fl.material.map.needsUpdate=true;fl.position.set(0,0,9);fl.receiveShadow=true;root.add(fl);
    const wtex=brickTex('brick',new THREE.Color(st).multiplyScalar(.4).getStyle(),new THREE.Color(st).multiplyScalar(.95).getStyle());
    const wall=(w,h,x,z,ry)=>{const t=wtex.clone();t.repeat.set(w/4,h/4);t.needsUpdate=true;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t}));m.position.set(x,h/2,z);m.rotation.y=ry;root.add(m)};
    wall(26,14,0,31,Math.PI);wall(44,14,-13,9,Math.PI/2);wall(44,14,13,9,-Math.PI/2);wall(26,14,0,-13,0);
    const ce=new THREE.Mesh(new THREE.PlaneGeometry(26,44).rotateX(Math.PI/2),new THREE.MeshLambertMaterial({color:new THREE.Color(st).multiplyScalar(.3)}));ce.position.set(0,14,9);root.add(ce);
    // 柱とアーチ
    for(const s of[1,-1])for(let i=0;i<5;i++){const z=-4+i*7.5;const p=new THREE.Mesh(new THREE.BoxGeometry(1.4,14,1.4),toon(new THREE.Color(st).multiplyScalar(.85)));p.position.set(s*9,7,z);outline(p,.03);root.add(p);
      if(i<4){const ar=new THREE.Mesh(new THREE.TorusGeometry(3.75,.45,6,16,Math.PI),toon(new THREE.Color(st).multiplyScalar(.75)));ar.position.set(s*9,9.5,z+3.75);ar.rotation.y=Math.PI/2;root.add(ar)}
      const t=torch(A.torchC,i%2===0);t.position.set(s*8.2,2.2,z+.1);root.add(t);addFlame(t)}
    // 奥の扉と階段
    const door=new THREE.Mesh(new THREE.PlaneGeometry(5,7),new THREE.MeshBasicMaterial({color:new THREE.Color(A.torchC).multiplyScalar(.35)}));door.position.set(0,3.5,30.9);door.rotation.y=Math.PI;root.add(door);
    for(let i=0;i<3;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(8-i,.4,1.2),toon(new THREE.Color(st).multiplyScalar(.9)));s.position.set(0,.2+i*.4,29.5-i*1.1);root.add(s)}
    ring(10,5,11,()=>{const r=new THREE.Mesh(rockGeo(R(.3,.7)),toon(new THREE.Color(st).multiplyScalar(.7)));r.position.y=.1;return r});
    const ft=torch(A.torchC);ft.position.set(-3,0,23);ft.scale.setScalar(2);root.add(ft);addFlame(ft);const ft2=torch(A.torchC);ft2.position.set(3,0,23);ft2.scale.setScalar(2);root.add(ft2);addFlame(ft2)}
  if(A.pillars){ring(16,12,30,()=>pillar('#b8cce8',R(7,10)));
    for(let i=0;i<4;i++){const ic=crystal('#9adcff',R(2,4));ic.position.set(R(-14,14),1,R(18,30));root.add(ic)}}
  if(A.lava){const lm=lavaMat();for(let i=0;i<9;i++){const g=new THREE.CircleGeometry(R(2,5),20);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,lm);const a=R(0,TAU),r=R(9,30);m.position.set(Math.sin(a)*r,.12,Math.cos(a)*r+8);if(m.position.z<0&&Math.abs(m.position.x)<6)continue;m.scale.set(1,1,R(.5,1.5));root.add(m)}
    const vol=new THREE.Mesh(new THREE.ConeGeometry(40,30,24,1,true),toon('#2a1008'));vol.position.set(-30,12,110);root.add(vol);
    const vg=new THREE.Mesh(new THREE.SphereGeometry(8,16,8),glowMat('#ff5a10',{opacity:.6}));vg.position.set(-30,27,110);root.add(vg);
    ring(30,10,40,()=>{const r=new THREE.Mesh(rockGeo(R(.6,1.8)),toon('#3a1c10'));r.position.y=.3;return r})}
  if(A.sky){// 浮かぶ大理石の床＋雲海
    const plat=new THREE.Mesh(new THREE.CylinderGeometry(15,13,1.2,48),new THREE.MeshLambertMaterial({map:brickTex('tile','#a89e86','#d8d0bc').clone()}));plat.material.map.repeat.set(6,6);plat.material.map.needsUpdate=true;plat.position.set(0,-.6,8);plat.receiveShadow=true;root.add(plat);
    const rim=new THREE.Mesh(new THREE.TorusGeometry(15,.25,6,64),toon('#e8c060'));rim.rotation.x=Math.PI/2;rim.position.set(0,0,8);root.add(rim);
    const sea=new THREE.Mesh(new THREE.PlaneGeometry(400,400).rotateX(-Math.PI/2),cloudSeaMat());sea.position.set(0,-6,8);root.add(sea);W.cloudSea=sea;
    ring(12,15.5,16,()=>{const p=pillar('#f0ead8',R(6,9));p.traverse(o=>{if(o.isMesh&&o.name!=='outline')o.material=toon('#f0ead8')});return p},false);
    for(let i=0;i<8;i++){const fi=floatIsland('#6ac070','#a08a6a',R(.6,1.6));const a=R(0,TAU),r=R(24,50);fi.position.set(Math.sin(a)*r,R(-3,10),Math.cos(a)*r+12);if(fi.position.z<0)fi.position.z+=40;fi.userData.float=R(0,TAU);root.add(fi);P.push(fi)}
    const halo=new THREE.Mesh(new THREE.TorusGeometry(5,.18,6,64),glowMat(new THREE.Color('#ffe08a').multiplyScalar(1.2)));halo.position.set(0,9,26);root.add(halo);W.halo=halo}
  if(A.castle){const fl=new THREE.Mesh(new THREE.CircleGeometry(16,48).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:brickTex('tile','#2a2034','#4a3c5a').clone()}));fl.material.map.repeat.set(5,5);fl.material.map.needsUpdate=true;fl.position.set(0,.03,8);fl.receiveShadow=true;root.add(fl);
    for(let i=0;i<9;i++){const g=new THREE.Group();const h=R(18,40);const b=new THREE.Mesh(new THREE.CylinderGeometry(R(2,4),R(3,5),h,8),toon('#2a1838'));b.position.y=h/2;const c=new THREE.Mesh(new THREE.ConeGeometry(R(3,5),R(6,12),8),toon('#3a1a50'));c.position.y=h+4;g.add(b,c);
      for(let j=0;j<3;j++){const w=new THREE.Mesh(new THREE.BoxGeometry(.8,1.4,.2),glowMat(new THREE.Color('#ffb05a').multiplyScalar(1.3)));w.position.set(R(-1,1),h*R(.3,.85),-3.5);g.add(w)}g.position.set((i-4)*14+R(-4,4),0,70+R(0,30));root.add(g)}
    for(const [x,z] of [[-7,4],[7,4],[-8,16],[8,16]]){const b=brazier('#c86aff');b.position.set(x,0,z);root.add(b);addFlame(b)}
    ring(24,8,30,()=>{const r=new THREE.Mesh(rockGeo(R(.4,1.2)),toon('#3a2a4a'));r.position.y=R(2,7);r.userData.float=R(0,TAU);return r})}
  if(A.lab){const disk=new THREE.Mesh(new THREE.CylinderGeometry(9,9.6,.6,48),toon('#3a3f6a'));disk.position.set(0,-.25,5);disk.receiveShadow=true;root.add(disk);
    const rc=new THREE.Mesh(new THREE.CircleGeometry(8.4,64).rotateX(-Math.PI/2),glowMat('#6a8aff',{map:runeTex('#7a9aff','#c8a8ff',3),opacity:.35}));rc.position.set(0,.07,5);root.add(rc);W.labRune=rc;
    ring(10,10.5,11,()=>pillar('#5a6098',R(5,7)),false);
    for(let i=0;i<7;i++){const c=crystal(pick(['#7a9aff','#c8a8ff','#7affd8']),R(.6,1));const a=i/7*TAU;c.position.set(Math.sin(a)*13,R(3,6),Math.cos(a)*13+5);c.userData.float=R(0,TAU);root.add(c);P.push(c)}}
  // 小石
  if(!A.lab&&!A.dungeon&&!A.sky)ring(26,6,26,()=>{const r=new THREE.Mesh(rockGeo(R(.2,.6)),toon(A.g2));r.position.y=.05;return r});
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
  scene.fog.color.copy(s.fog);scene.fog.density=fd+W.cur.fog;if(A.enc&&scene.background)scene.background.copy(s.fog);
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
  if(lavaMatS)lavaMatS.uniforms.t.value=t;if(lavaFallS)lavaFallS.uniforms.t.value=t;if(cloudSeaS)cloudSeaS.uniforms.t.value=t;
  if(W.halo)W.halo.rotation.z+=dt*.2;
  for(const f of W.flames||[]){const [a,b]=f.userData.flame;const k=1+Math.sin(t*17+f.position.x)*.12+Math.sin(t*31+f.position.z)*.08;a.scale.y=(f.userData.big?2:.9)*k;if(b)b.scale.y=.4*k;if(f.userData.light)f.userData.light.intensity=(f.userData.big?14:9)*(.85+k*.15);
    if(Math.random()<dt*(f.userData.big?14:4)){const wp=a.getWorldPosition(new V3());emit({p:wp,v:new V3(R(-.2,.2),R(.8,1.6),R(-.2,.2)),c:f.userData.fc,s:R(.05,.1),l:R(.4,.8),i:2.4,d:.5})}}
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
      if(A.amb==='dust'&&Math.random()<.5)emit({p:new V3(p.x,R(.5,6),p.z),v:new V3(R(-.1,.1),R(-.05,.08),R(-.1,.1)),c:'#ffe0b0',s:.05,s1:.05,l:R(3,5),i:1.4,d:.1});
      if(A.amb==='feather'&&Math.random()<.4)emit({p:new V3(p.x,R(4,9),p.z),v:new V3(R(-.3,.3),-R(.3,.6),R(-.3,.3)),c:pick(['#ffffff','#ffe8a0']),s:R(.08,.14),s1:.1,l:R(4,6),i:1.4,d:0,t:'star'});
      if(A.amb==='void'&&Math.random()<.6)emit({p,v:new V3(0,R(.2,.6),0),c:pick(['#b06aff','#ff4a8a']),s:R(.06,.12),l:R(2,3),i:2.2,d:.1});
    }}
});
