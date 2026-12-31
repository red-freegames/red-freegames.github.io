'use strict';
/* 舞台：描画、アニメ調の塗り、毎コマ置きなおす効果（粒・帯・けむり・岩・水玉・蝶）、敵のヌケガラ、全身、4つの地域、地球儀 */
THREE.ColorManagement.enabled = false;
const C3 = c => { const h = hex(c); return new THREE.Color(h[0], h[1], h[2]); }, v3 = c => V(...hex(c));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const U = { uT: { value: 0 }, uSun: { value: V(.4, .7, .5).normalize() }, uLit: { value: V(1, 1, 1) }, uShade: { value: V(.5, .45, .6) }, uRim: { value: V(1, 1, 1) }, uFog: { value: V(1, 1, 1) }, uFogR: { value: new THREE.Vector2(20, 90) }, uAsp: { value: 1 }, uOut: { value: .0042 }, uInk: { value: 0 } };
const NOI = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const TV = `attribute vec3 col;attribute vec3 on;attribute float wv;varying vec3 vC,vN,vW,vP,vR;varying float vS,vH;uniform mat4 uRoot;uniform float uAsp,uOut;
#ifdef USE_INSTANCING
attribute vec4 iC;attribute float iD;varying float vD;
#endif
void main(){vec3 p=position,n=normal;mat4 M=modelMatrix;vC=col;vH=0.;
#ifdef USE_INSTANCING
M=M*instanceMatrix;vC=col*iC.rgb;vH=iC.a;vD=iD;
#ifdef FLY
float fa=iC.a*sign(p.x);vH=0.;float fx=abs(p.x);p=vec3(sign(p.x)*fx*cos(fa*sign(p.x)),fx*sin(abs(fa))*sign(iC.a),p.z);
#endif
#endif
vec4 w=M*vec4(p,1.);vW=w.xyz;vP=position;vS=wv;vR=(uRoot*w).xyz;vN=normalize(mat3(M)*n);vec4 c=projectionMatrix*viewMatrix*w;
#ifdef LINE
vec3 q=mat3(projectionMatrix*viewMatrix)*(mat3(M)*on);c.xy+=normalize(q.xy+1e-5)*vec2(1./uAsp,1.)*uOut*min(c.w,16.);c.z+=.0004*c.w;
#endif
gl_Position=c;}`;
const TF = `precision highp float;varying vec3 vC,vN,vW,vP,vR;varying float vS,vH;uniform vec3 uSun,uLit,uShade,uRim,uFog,uGlow;uniform vec2 uFogR;uniform vec4 uTint,uCut;uniform float uGloss,uWave,uSide,uAlpha,uInk,uT,uHeat;
#ifdef FACE
uniform sampler2D uMap;
#endif
${NOI}
#ifdef USE_INSTANCING
varying float vD;
#endif
void main(){float e=0.;if(uSide!=0.){e=vS+(n3(vP*46.)-.5)*.07;if(uSide>0.?e>uWave:e<=uWave)discard;}
if(uCut.w!=0.){float q=dot(vR,vec3(uCut.xyz))-abs(uCut.w);if(uCut.w>0.?q<0.:q>0.)discard;}
#ifdef USE_INSTANCING
if(vD>0.&&n3(vP*3.+vD*9.)<vD)discard;
#endif
#ifdef LINE
vec3 c=mix(vC*.16,uRim*.0,.3);
#else
vec3 N=normalize(vN),Vd=normalize(cameraPosition-vW);if(!gl_FrontFacing){N=-N;
#ifdef HOT
if(uCut.w!=0.){gl_FragColor=vec4(mix(vec3(1.,.35,.05),vec3(1.6,1.1,.5),uHeat),1.);return;}
#endif
}
float d=dot(N,uSun),a=smoothstep(-.03,.05,d+(n3(vP*30.)-.5)*.04),b=smoothstep(.62,.68,d);
#ifdef FLY
a=1.;b=0.;
#endif
vec3 c=vC*mix(uShade,uLit,a)*(1.+b*.14);
#ifdef FACE
if(vP.z>.02){vec4 fm=texture2D(uMap,vec2(vP.x/.16+.5,(vP.y-.02)/.16));c=mix(c,fm.rgb*mix(uShade*.35+.65,uLit,a),fm.a);}
#endif
float nv=dot(N,Vd),s=smoothstep(.0,.03,pow(max(dot(N,normalize(uSun+Vd)),0.),46.)-.42);c=mix(c,vec3(1.08),s*uGloss*.85);
float r=smoothstep(.6,.68,1.-nv)*smoothstep(-.35,.25,dot(N,normalize(vec3(-uSun.x,.55,-abs(uSun.z)))));c=mix(c,uRim*(.35+vC*.9),r*.72);
#ifdef USE_INSTANCING
c=mix(c,mix(vC*1.05,vec3(1.5,1.35,1.),smoothstep(.45,.95,nv)),clamp(vH,0.,1.));
#endif
#endif
if(uSide!=0.){float g=exp(-abs(e-uWave)*26.);if(uSide<0.){float v=abs(n3(vP*vec3(52.,52.,26.))-.5);g+=(1.-smoothstep(.0,.06,v))*exp(-(e-uWave)*5.)*(.55+.45*sin(uT*9.))*step(-.1,uWave);}c+=uGlow*g*1.5;}
c=mix(c,uTint.rgb,uTint.a);float f=smoothstep(uFogR.x,uFogR.y,length(vW-cameraPosition));c=mix(c,uFog,f);c=mix(c,vec3(0.),uInk);gl_FragColor=vec4(c,uAlpha);}`;
const mats = [];
function toon(o = {}) {
  const u = { ...U, uGlow: { value: v3(o.glow || '#ffffff') }, uTint: { value: new THREE.Vector4(0, 0, 0, 0) }, uCut: { value: new THREE.Vector4(0, 0, 0, 0) }, uRoot: { value: new THREE.Matrix4() }, uGloss: { value: o.gloss || 0 }, uWave: { value: 0 }, uSide: { value: o.side || 0 }, uAlpha: { value: o.alpha || 1 }, uHeat: { value: 1 } }, D = {}; if (o.face) { D.FACE = 1; u.uMap = { value: null }; } if (o.line) D.LINE = 1; if (o.fly) D.FLY = 1; if (o.hot) D.HOT = 1;
  if (o.share) for (const k of ['uGlow', 'uTint', 'uCut', 'uRoot', 'uWave', 'uSide', 'uHeat']) u[k] = o.share.uniforms[k];
  return new THREE.ShaderMaterial({ uniforms: u, vertexShader: TV, fragmentShader: TF, defines: D, side: o.line ? THREE.BackSide : o.two ? THREE.DoubleSide : THREE.FrontSide, transparent: !!o.alpha, depthWrite: !o.alpha });
}
/* 塗り＋ふちどり の組 */
function pair(g, m, l) { const o = new THREE.Group(), a = new THREE.Mesh(g, m); o.add(a); if (l) { const b = new THREE.Mesh(g, l); b.frustumCulled = false; o.add(b); } a.frustumCulled = false; o.m = m; o.g = g; return o; }

const cv = document.getElementById('cv'); let R3 = null; try { R3 = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); } catch (e) {}
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .03, 400); scene.add(cam);

/* ---- 空と地面 ---- */
const SKY = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uT: U.uT, a: { value: V() }, b: { value: V() }, c: { value: V() }, sc: { value: V() }, sd: { value: V(0, .2, -1) }, sr: { value: .1 }, cl: { value: 1 }, st: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position*50.,1.);}', fragmentShader: `precision highp float;varying vec3 d;uniform vec3 a,b,c,sc,sd;uniform float sr,cl,st,uT;${NOI}
void main(){vec3 v=normalize(d);float h=v.y;vec3 k=mix(c,b,smoothstep(-.02,.22,h));k=mix(k,a,smoothstep(.2,.75,h));float g=dot(v,normalize(sd)),q=acos(clamp(g,-1.,1.));k=mix(k,sc,.42*exp(-max(q-sr,0.)*5.));vec3 mo=sc*1.25;if(sr>.25){vec3 e=normalize(sd),x=normalize(cross(vec3(0.,1.,0.),e)),y=cross(e,x);vec2 m=vec2(dot(v,x),dot(v,y))/sin(sr);float n=n3(vec3(m*2.1,3.)),n2=n3(vec3(m*5.3,8.));mo=mix(vec3(1.04,1.,.86),vec3(.86,.8,.68),smoothstep(.5,.53,n));mo=mix(mo,vec3(.78,.72,.62),smoothstep(.66,.69,n2)*.8);mo*=1.-.25*smoothstep(.75,1.,length(m));}k=mix(k,mo,1.-smoothstep(sr,sr+.006,q));
if(cl>0.){float n=n3(vec3(v.xz/(abs(h)+.16)*1.7+uT*.02,1.))*.65+n3(vec3(v.xz/(abs(h)+.16)*4.1-uT*.03,4.))*.35;float m=smoothstep(.55,.57,n)*smoothstep(.02,.16,h);k=mix(k,mix(b,vec3(1.),.45),m*.55*cl);k=mix(k,mix(b,vec3(1.),.75),smoothstep(.62,.64,n)*smoothstep(.02,.16,h)*.5*cl);}
if(st>0.){float s=step(.9965,h3(floor(v*150.)));k+=s*st*(.6+.4*sin(uT*3.+v.x*90.));}gl_FragColor=vec4(k,1.);}` });
const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), SKY); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);
const GRD = new THREE.ShaderMaterial({ uniforms: { ...U, a: { value: V() }, b: { value: V() }, k: { value: 0 }, uCr: { value: new THREE.Vector4(0, 0, 0, 0) } }, vertexShader: 'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `precision highp float;varying vec3 w;uniform vec3 a,b,uFog;uniform vec2 uFogR;uniform vec4 uCr;uniform float k,uT,uInk;${NOI}
void main(){vec2 p=w.xz;float n=n3(vec3(p*.35,2.))*.6+n3(vec3(p*1.3,7.))*.4;if(k>.5&&k<1.5)n=.5+.5*sin(p.y*2.1+n3(vec3(p*.22,3.))*7.)*.55+(n-.5)*.4;vec3 c=mix(a,b,smoothstep(.5,.53,n));c=mix(c,b*.86,smoothstep(.66,.68,n)*.7);
if(k>1.5){float q=n3(vec3(p*1.4+uT*.25,uT*.5))-n3(vec3(p*1.4-uT*.22,uT*.45+5.));c+=vec3(.5,.7,.6)*(1.-smoothstep(.0,.07,abs(q)))*.4;}
if(uCr.w>0.){float d=length(p-uCr.xy)/uCr.z,an=atan(p.y-uCr.y,p.x-uCr.x),cr=n3(vec3(an*4.,d*1.5,3.))+.35*n3(vec3(an*11.,d*4.,1.));c=mix(c,a*.22,(1.-smoothstep(.0,.03,abs(cr-.68)))*(1.-smoothstep(.6,1.1,d))*uCr.w);c=mix(c,a*.4,(1.-smoothstep(.22,.34,d))*uCr.w*.8);}
c=mix(c,uFog,smoothstep(uFogR.x*.7,uFogR.y*.8,length(w-cameraPosition)));gl_FragColor=vec4(mix(c,vec3(0.),uInk),1.);}` });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1800, 1800), GRD); ground.rotation.x = -Math.PI / 2; scene.add(ground);

/* ---- 毎コマ置きなおす効果 ---- */
class Inst {
  constructor(g, max, mat, line) { const n = max; this.max = n; this.m = new THREE.InstancedMesh(g, mat, n); this.c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.d = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('iC', this.c); g.setAttribute('iD', this.d); [this.m.instanceMatrix, this.c, this.d].forEach(a => a.setUsage(THREE.DynamicDrawUsage)); this.m.frustumCulled = false; scene.add(this.m); if (line) { this.l = new THREE.InstancedMesh(g, line, n); this.l.instanceMatrix = this.m.instanceMatrix; this.l.frustumCulled = false; scene.add(this.l); } this.n = 0; }
  add(x, y, z, sx, sy, sz, rx, ry, rz, col, hot = 0, dis = 0) { if (this.n >= this.max || !(sx > 0)) return; const i = this.n++; _q.setFromEuler(_e.set(rx, ry, rz)); _m.compose(_v.set(x, y, z), _q, _s.set(sx, sy, sz)); _m.toArray(this.m.instanceMatrix.array, i * 16); const h = hex(col); this.c.array.set([h[0], h[1], h[2], hot], i * 4); this.d.array[i] = dis; }
  dir(a, b, w, col, hot = 0) { const l = a.distanceTo(b); if (this.n >= this.max || l < 1e-4) return; const i = this.n++; _q.setFromUnitVectors(_z, _v.subVectors(b, a).divideScalar(l)); _m.compose(a, _q, _s.set(w, w, l)); _m.toArray(this.m.instanceMatrix.array, i * 16); const h = hex(col); this.c.array.set([h[0], h[1], h[2], hot], i * 4); this.d.array[i] = 0; }
  seg(a, b, w, col, hot = 0) { const l = a.distanceTo(b); if (this.n >= this.max || l < 1e-5) return; const i = this.n++; _q.setFromUnitVectors(_z, _v.subVectors(b, a).divideScalar(l)); _m.compose(_v.addVectors(a, b).multiplyScalar(.5), _q, _s.set(w, w, Math.max(w, l * .95))); _m.toArray(this.m.instanceMatrix.array, i * 16); const h = hex(col); this.c.array.set([h[0], h[1], h[2], hot], i * 4); this.d.array[i] = 0; }
  end() { this.m.count = this.n; this.m.visible = this.n > 0; if (this.l) { this.l.count = this.n; this.l.visible = this.n > 0; } if (this.n) { this.m.instanceMatrix.needsUpdate = this.c.needsUpdate = this.d.needsUpdate = true; } this.n = 0; }
}
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m = new THREE.Matrix4(), _v = V(), _s = V(), _z = V(0, 0, 1), _a = V(), _b = V(), _c = V();
const lump = (() => { const g = new THREE.IcosahedronGeometry(1, 3), o = from(g, '#ffffff'); for (let i = 0; i < o.pos.length; i += 3) { const k = .86 + noise3(o.pos[i] * 2 + 5, o.pos[i + 1] * 2 + 5, o.pos[i + 2] * 2 + 5) * .34; for (let j = 0; j < 3; j++) { o.nor[i + j] = o.pos[i + j]; o.pos[i + j] *= k; } } return geo(o); })();
const stone = (() => { const o = from(new THREE.IcosahedronGeometry(1, 0), '#ffffff'); o.on = []; for (let i = 0; i < o.pos.length; i += 3) { const p = o.pos.slice(i, i + 3), k = .75 + rnd(Math.round(p[0] * 9 + p[1] * 31 + p[2] * 77)) * .5; for (let j = 0; j < 3; j++) { o.on.push(p[j]); o.pos[i + j] *= k; } } return geo(o); })();
const ndl = geo(from(new THREE.ConeGeometry(1, 1, 6).rotateX(Math.PI / 2).translate(0, 0, .5), '#ffffff'));
const FX = {
  puff: new Inst(lump, 170, toon(), toon({ line: 1 })), rock: new Inst(stone, 200, toon(), toon({ line: 1 })), ndl: new Inst(ndl, 260, toon({ gloss: 1 }), null),
  fly: new Inst((() => { const w = BODY.mor().w, lo = w.map(q => q[0]); return geo(lo, lo.map(flipX)); })(), 190, toon({ two: 1, fly: 1 }), null)
};
FX.ball = new Inst(geo(from(new THREE.SphereGeometry(1, 14, 10), '#ffffff')), 300, toon({ gloss: .7 }), toon({ line: 1 }));
/* 水玉・泡：ふちが光る球 */
const ORB = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 iC;attribute float iD;varying vec3 n,w;varying vec4 c;varying float k;void main(){mat4 M=modelMatrix*instanceMatrix;vec4 q=M*vec4(position,1.);w=q.xyz;n=normalize(mat3(M)*normal);c=iC;k=iD;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'precision highp float;varying vec3 n,w;varying vec4 c;varying float k;uniform vec3 uSun;void main(){vec3 N=normalize(n),v=normalize(cameraPosition-w);float f=1.-max(dot(N,v),0.),r=smoothstep(.55,.75,f),s=smoothstep(.0,.05,pow(max(dot(N,normalize(uSun+v)),0.),60.)-.35),b=smoothstep(.2,.9,-N.y)*.35;float a=(k+r*.75+b)*c.a;vec3 o=c.rgb*(k+b)+mix(c.rgb,vec3(1.),.7)*r;gl_FragColor=vec4((o+s*1.4)*c.a,min(a+s*c.a,1.)*.8);}', uniforms: { uSun: U.uSun } });
FX.orb = new Inst(geo(from(new THREE.SphereGeometry(1, 28, 18), '#ffffff')), 90, ORB);
/* 粒：kind 0 ぼんやり 1 はっきりした丸 2 輪 3 星 4 四角 */
class Dots { constructor(n) { this.max = n; this.g = new THREE.BufferGeometry(); this.p = new THREE.BufferAttribute(new Float32Array(n * 3), 3); this.c = new THREE.BufferAttribute(new Float32Array(n * 4), 4); this.k = new THREE.BufferAttribute(new Float32Array(n * 3), 3); this.g.setAttribute('position', this.p); this.g.setAttribute('c', this.c); this.g.setAttribute('k', this.k); [this.p, this.c, this.k].forEach(a => a.setUsage(THREE.DynamicDrawUsage)); this.h = { value: 800 };
  this.m = new THREE.Points(this.g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { h: this.h }, vertexShader: 'attribute vec4 c;attribute vec3 k;varying vec4 C;varying vec2 q;uniform float h;void main(){C=c;q=k.yz;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(k.x*h*projectionMatrix[1][1]/max(-v.z,.05),1.,700.);}', fragmentShader: 'precision highp float;varying vec4 C;varying vec2 q;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p),a;if(q.x<.5)a=pow(max(1.-r,0.),2.);else if(q.x<1.5)a=1.-smoothstep(.86,.96,r);else if(q.x<2.5)a=smoothstep(.72,.8,r)*(1.-smoothstep(.9,.98,r))+.12*step(r,.8);else if(q.x<3.5){a=1.-smoothstep(.0,.05,abs(p.x*p.y)-.02);a*=1.-smoothstep(.6,1.,r);}else a=1.;a*=C.a;if(a<.004)discard;gl_FragColor=vec4(C.rgb*a,a*(1.-q.y));}' })); this.m.frustumCulled = false; this.m.renderOrder = 6; scene.add(this.m); this.n = 0; }
  add(x, y, z, s, col, a = 1, kind = 0, addi = 1) { if (this.n >= this.max || a <= 0 || s <= 0) return; const i = this.n++, h = hex(col); this.p.array.set([x, y, z], i * 3); this.c.array.set([h[0], h[1], h[2], a], i * 4); this.k.array.set([s, kind, addi], i * 3); }
  end() { this.g.setDrawRange(0, this.n); this.m.visible = this.n > 0; if (this.n) this.p.needsUpdate = this.c.needsUpdate = this.k.needsUpdate = true; this.n = 0; } }
FX.dot = new Dots(1500);
/* 帯：いなずま・光線・斬撃・輪 */
class Ribs { constructor(n) { this.max = n; this.g = new THREE.BufferGeometry(); const A = s => { const a = new THREE.BufferAttribute(new Float32Array(n * s), s); a.setUsage(THREE.DynamicDrawUsage); return a; }; this.p = A(3); this.c = A(4); this.k = A(3); this.g.setAttribute('position', this.p); this.g.setAttribute('c', this.c); this.g.setAttribute('k', this.k); this.ix = new THREE.BufferAttribute(new Uint16Array(n * 3), 1); this.ix.setUsage(THREE.DynamicDrawUsage); this.g.setIndex(this.ix);
  this.m = new THREE.Mesh(this.g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 c;attribute vec3 k;varying vec4 C;varying vec3 q;void main(){C=c;q=k;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;varying vec4 C;varying vec3 q;void main(){float v=abs(q.x),a=1.-smoothstep(.7,1.,v);vec3 k=mix(C.rgb,vec3(1.3),(1.-smoothstep(.15,.5,v))*q.y);a*=C.a;gl_FragColor=vec4(k*a,a*(1.-q.z));}' })); this.m.frustumCulled = false; this.m.renderOrder = 5; scene.add(this.m); this.n = this.i = 0; }
  add(P, w, col, a = 1, core = .8, addi = 0, taper = 1) { const L = P.length; if (L < 2 || this.n + L * 2 > this.max || a <= 0) return; const h = hex(col), o = this.n; for (let i = 0; i < L; i++) { const p = P[i], q = P[Math.min(i + 1, L - 1)], r = P[Math.max(i - 1, 0)]; _a.subVectors(q, r); _b.subVectors(cam.position, p); _c.crossVectors(_a, _b).normalize(); const t = i / (L - 1), k = (typeof w === 'function' ? w(t) : w) * (taper ? Math.sin(Math.min(1, Math.min(t, 1 - t) * 6 + .06) * 1.57) : 1); for (const s of [-1, 1]) { const j = this.n++; this.p.array.set([p.x + _c.x * k * s, p.y + _c.y * k * s, p.z + _c.z * k * s], j * 3); this.c.array.set([h[0], h[1], h[2], a], j * 4); this.k.array.set([s, core, addi], j * 3); } if (i < L - 1) { const j = o + i * 2; this.ix.array.set([j, j + 1, j + 2, j + 1, j + 3, j + 2], this.i); this.i += 6; } } }
  end() { this.g.setDrawRange(0, this.i); this.m.visible = this.i > 0; if (this.i) this.p.needsUpdate = this.c.needsUpdate = this.k.needsUpdate = this.ix.needsUpdate = true; this.n = this.i = 0; } }
FX.rib = new Ribs(7000);
const ring = (x, y, z, r, w, col, a = 1, ax = 'y', core = .5, addi = 0) => { const P = []; for (let i = 0; i <= 44; i++) { const t = i / 44 * TAU, c = Math.cos(t) * r, s = Math.sin(t) * r; P.push(ax === 'y' ? V(x + c, y, z + s) : ax === 'z' ? V(x + c, y + s, z) : V(x, y + c, z + s)); } FX.rib.add(P, w, col, a, core, addi, 0); };
const bolt = (a, b, w, col, seed, jag = .5, al = 1, n = 11) => { const P = []; for (let i = 0; i <= n; i++) { const t = i / n, k = jag * Math.sin(t * Math.PI); P.push(V(lerp(a.x, b.x, t) + (rnd(seed + i * 3.1) - .5) * 2 * k, lerp(a.y, b.y, t) + (rnd(seed + i * 5.7 + 9) - .5) * 2 * k, lerp(a.z, b.z, t) + (rnd(seed + i * 7.3 + 4) - .5) * 2 * k)); } FX.rib.add(P, w, col, al, 1, .3); return P; };
const sph = i => { const y = 1 - 2 * ((i + .5) * .754878 % 1), a = (i * .56984 % 1) * TAU, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r]; };
/* 爆発：q は始まってからの秒 */
function boom(q, x, y, z, s, { n = 22, c = ['#fff2a8', '#ff9a1f', '#e2461a', '#4a3a3a'], life = 1.1, seed = 0, ring: rg = 1 } = {}) {
  if (q < 0 || q > life * 1.5) return; for (let i = 0; i < n; i++) { const d = sph(i + seed), l = life * (.7 + rnd(i + seed) * .7), u = q / l; if (u > 1) continue; const e = eo(cl(u * 1.3)), rr = s * (.25 + e * (.55 + rnd(i + 3 + seed) * .5)), k = s * (.22 + rnd(i + 7) * .26) * (u < .15 ? u / .15 : 1) * (1 - u * .35), h = cl(1 - u * 2.6); FX.puff.add(x + d[0] * rr, y + d[1] * rr * .85 + u * s * .3, z + d[2] * rr, k, k, k, i, i * 2, u, u < .18 ? c[0] : u < .4 ? c[1] : u < .6 ? c[2] : c[3], h, u > .5 ? (u - .5) * 1.9 : 0); }
  for (let i = 0; i < 26; i++) { const d = sph(i * 3 + 1 + seed), u = q / (life * .7); if (u < 1) { const r = s * (.3 + eo(u) * 2.1); FX.dot.add(x + d[0] * r, y + d[1] * r - u * u * s * .4, z + d[2] * r, s * .09 * (1 - u), c[1], 1, 1, 0); } }
  if (rg && q < .5) ring(x, y, z, s * (.4 + eo(q / .5) * 2.4), s * .13 * (1 - q / .5), c[0], 1 - q / .5, 'z');
}
/* 飛びちる岩 */
function bits(q, x, y, z, s, { n = 24, v = 7, up = 6, c = '#7d7466', seed = 0, life = 2.4 } = {}) { if (q < 0 || q > life) return; for (let i = 0; i < n; i++) { const a = rnd(i + seed) * TAU, k = v * (.3 + rnd(i + 11 + seed)), h = up * (.4 + rnd(i + 23 + seed) * .8), Y = y + h * q - 7.5 * q * q, r = s * (.3 + rnd(i + 31) * .9), land = Y < r * .5; if (land && q > 1.8) continue; FX.rock.add(x + Math.cos(a) * k * q, Math.max(r * .5, Y), z + Math.sin(a) * k * q, r, r, r, q * 5 * rnd(i), q * 6 * rnd(i + 2), i, c); } }
/* 足もとの土けむり */
function dust(q, x, z, s, c = mixc(PAL[reg || 'af'].g[1], '#ffffff', .25), n = 16, life = 1.1) { if (q < 0 || q > life) return; const u = q / life; for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(i), r = s * (.3 + eo(u) * (1 + rnd(i + 5) * .5)), k = s * .16 * (.6 + rnd(i + 9)) * (1 - u * .5) * Math.min(1, u * 8); FX.puff.add(x + Math.cos(a) * r, k * .5 + u * s * .2, z + Math.sin(a) * r * .6 - s * .3, k, k * .8, k, i, u + i, 0, c, 0, u > .4 ? (u - .4) * 1.6 : 0); } }

/* 形を裏で作る。できるまで待つ：await need(id)。古い端末や file: では、その場で作る */
const FG = {}, need = (() => { const P = {}, W = {}; let wk = null; const ok = (id, r) => { FG[id] = r; if (r.arm) ARMG[id[0] === '#' ? 'h' + id.slice(1) : id] = toGeo(r.arm); r.arm = null; };
  try { if (location.protocol !== 'file:') { wk = new Worker('worker.js'); wk.onmessage = e => { const { id, r, er } = e.data; if (er) { fall(); return; } ok(id, r); W[id](); delete W[id]; }; wk.onerror = e => { e.preventDefault && e.preventDefault(); fall(); }; } } catch (e) { wk = null; }
  const QU = []; let bz = 0; const next = () => { const q = QU[0]; if (!q) { bz = 0; return; } bz = 1; const t = performance.now(); let r; do { r = (q.g || (q.g = forgeSteps(q.id))).next(); } while (!r.done && performance.now() - t < 9); if (r.done) { ok(q.id, r.value); QU.shift(); q.f(); } setTimeout(next, 12); }, here = (id, f) => { QU.push({ id, f }); if (!bz) { bz = 1; setTimeout(next, 0); } }, fall = () => { if (wk) wk.terminate(); wk = null; for (const id in W) { here(id, W[id]); delete W[id]; } };
  const nd = id => P[id] || (P[id] = new Promise(f => { if (FG[id]) return f(); if (wk) { W[id] = f; wk.postMessage(id); } else here(id, f); })); nd.off = id => { delete P[id]; delete FG[id]; }; return nd; })();
/* id の全身がすぐ使えるか／使うものをまとめて作る */
const bodyOk = id => FG.man && FG['#' + BY[id].curl] && FG[id], bodies = id => Promise.all([need('man'), need('#' + BY[id].curl), need(id)]);

/* ---- 敵：ヌケガラ ---- 人の形をした、からっぽの殻。高さ約5m。正面は +z */
const GEO0 = new THREE.BufferGeometry();
class Robo {
  constructor() {
    const m = this.m = toon({ gloss: .55, two: 1, hot: 1 }), l = this.l = toon({ line: 1, share: m }); this.root = new THREE.Group(); this.P = [];
    const part = (par, n, k, x, y, z, s = 1) => { const o = new THREE.Group(); o.position.set(x * FS, y * FS, z * FS); const q = pair(GEO0, m, l); q.scale.x = s; q.visible = false; q.k = k; q.s = s; o.add(q); this.P.push({ o: q, n, r: o }); par.add(o); return this[n] = o; };
    const r = this.root, pel = part(r, 'pel', 'pel', ...JT.pel), tor = part(pel, 'tor', 'tor', ...JT.tor); part(tor, 'head', 'head', ...JT.head); this.eye = new THREE.Mesh(GEO0, this.em = toon()); this.eye.visible = false; this.em.uniforms.uTint.value.set(1.6, .4, .1, 1); this.head.add(this.eye);
    for (const s of [1, -1]) { const k = s > 0 ? 'L' : 'R', at = j => [j[0] * s, j[1], j[2]], a = part(tor, 'ua' + k, 'ua', ...at(FJ.ua), s), f = part(a, 'fa' + k, 'fa', ...FJ.fa, s); part(f, 'fi' + k, 'fi', ...FJ.fi, s); const t = part(pel, 'th' + k, 'th', ...at(JT.th), s), h = part(t, 'sh' + k, 'sh', ...JT.sh, s); part(h, 'ft' + k, 'ft', ...JT.ft, s); }
    this.B = null; scene.add(r);
  }
  /* 形ができたら、はめる */
  fit() { if (this.ok || !FG.foe) return; this.ok = 1; for (const p of this.P) { const g = FOEG[p.o.k] || (FOEG[p.o.k] = toGeo(FG.foe[p.o.k])); p.o.children.forEach(c => c.geometry = g); p.o.g = g; p.o.visible = true; } this.eye.geometry = FOEG.eye || (FOEG.eye = toGeo(FG.foe.eye)); this.eye.visible = true; }
  /* 歩き w、右腕のふりかぶり up（1 で頭の上、-1 で前へ打ちおろし）、のけぞり back、ひざ kn */
  pose({ x = 0, y = 0, z = 0, ry = 0, w = 0, up = 0, upL = 0, back = 0, kn = 0, hd = 0, tw = 0, jit = 0 } = {}) {
    const S = Math.sin(w), a = S * .5, j = i => jit ? (rnd(Math.floor(U.uT.value * 40) + i) - .5) * jit : 0; this.root.position.set(x + j(1), y - Math.abs(Math.cos(w)) * .0 - kn * 1.12, z); this.root.rotation.set(-back * .35, ry, S * .04 + j(2)); this.pel.rotation.set(kn * .1, S * .12, 0); this.tor.rotation.set(-back * .3 + kn * .25, -S * .16 + tw, j(3)); this.head.rotation.set(hd + j(4), S * .06, j(5));
    this.thL.rotation.x = -a - kn * 1.15; this.thR.rotation.x = a - kn * 1.15; this.shL.rotation.x = Math.max(0, S) * .5 + kn * 1.9; this.shR.rotation.x = Math.max(0, -S) * .5 + kn * 1.9; this.ftL.rotation.x = -kn * .7; this.ftR.rotation.x = -kn * .7;
    const arm = (u, s, U, F) => { const q = u > 0 ? -2.75 * u : -1.5 * -u; U.rotation.set(q + s * .7 * (1 - Math.abs(u)) + j(6), 0, 0); F.rotation.set(u > 0 ? -.9 * u : -.25 - .3 * (1 - Math.abs(u)), 0, 0); }; arm(up, a, this.uaR, this.faR); arm(upL, -a, this.uaL, this.faL); this.uaL.rotation.z = .2 + Math.max(0, upL) * .25; this.uaR.rotation.z = -.2 - Math.max(0, up) * .25; for (const t of [this.thL, this.thR]) t.rotation.z = (t === this.thL ? 1 : -1) * (.09 + kn * .12);
    this.root.updateMatrixWorld(true); this.m.uniforms.uRoot.value.copy(this.root.matrixWorld).invert();
  }
  look(tint, a = 0, eye = 1) { this.m.uniforms.uTint.value.set(...hex(tint || '#000000'), a); this.eye.visible = eye > .02 && !this.B; this.em.uniforms.uTint.value.set(1.6 * eye, .22 * eye, .1 * eye, 1); }
  /* こわれる。q は秒。f(i, 中心)→{v:[速さ],w:[回転]}。部品ごとに飛んで、地面ではねる */
  part(q, f, key = 'a', g = 9.8, floor = 1) {
    if (this.B !== key) { this.heal(); this.B = key; this.C = this.P.map((p, i) => { p.o.updateWorldMatrix(true, false); const m = p.o.matrixWorld.clone(), g = p.o.g; if (!g.boundingBox) g.computeBoundingBox(); const c = g.boundingBox.getCenter(V()), s = g.boundingBox.getSize(V()); c.x *= p.o.s; const w = c.clone().applyMatrix4(p.r.matrixWorld); return { m, c, w, r: Math.min(s.x, s.y, s.z) * .5, q: new THREE.Quaternion().setFromRotationMatrix(p.r.matrixWorld) }; }); this.P.forEach(p => { p.o.removeFromParent(); scene.add(p.o); }); this.eye.visible = false; }
    this.P.forEach((p, i) => { const c = this.C[i], k = f(i, c.w, p.n) || HOLD, t = Math.max(0, q - (k.d || 0)); let y = c.w.y + k.v[1] * t - g / 2 * t * t, x = c.w.x + k.v[0] * t, z = c.w.z + k.v[2] * t, tt = t; if (floor && y < c.r) { const D = k.v[1] ** 2 + 2 * g * Math.max(0, c.w.y - c.r), t1 = (k.v[1] + Math.sqrt(D)) / g, vy = Math.sqrt(D) * .32, t2 = t - t1; y = c.r + Math.max(0, vy * t2 - g / 2 * t2 * t2); const sl = (1 - Math.exp(-t2 * 3)) / 3; x = c.w.x + k.v[0] * (t1 + sl); z = c.w.z + k.v[2] * (t1 + sl); tt = t1 + sl; } _q.setFromEuler(_e.set(k.w[0] * tt, k.w[1] * tt, k.w[2] * tt)).multiply(c.q); const e = K(t, .5 + rnd(i) * .35, 1.05 + rnd(i) * .5), s = k.s ? k.s(q) : 1 - e * e; /* からっぽの殻なので、くだけて砂になる */ if (!k.s && e > 0 && e < 1) for (let j = 0; j < 7; j++) { const d = sph(i * 7 + j), h = .13 * (1 - e) * (1 + rnd(j)); FX.rock.add(x + d[0] * (.25 + e * .9), Math.max(h * .5, y + d[1] * .4 * (1 - e)), z + d[2] * (.25 + e * .9), h, h * .6, h, j, i, 0, j % 3 ? '#ece4d0' : '#a99a7c', .1); } p.o.quaternion.copy(_q); const sc = Math.max(s, .0001); p.o.scale.set(sc * p.o.s, sc, sc); p.o.position.copy(c.c).multiplyScalar(-s).applyQuaternion(_q).add(_v.set(x, y, z)); p.o.visible = s > .01; });
  }
  heal() { if (!this.B) return; this.P.forEach(p => { p.r.add(p.o); p.o.position.set(0, 0, 0); p.o.quaternion.identity(); p.o.scale.set(p.o.s, 1, 1); p.o.visible = true; }); this.B = null; this.eye.visible = true; }
  hide(l) { this.P.forEach(p => { if (!this.B) p.o.visible = !l || !l.includes(p.n); }); }
  cut(n, d) { this.m.uniforms.uCut.value.set(...(n || [0, 0, 0]), n ? d : 0); }
  show(v) { this.root.visible = v; if (!v) this.heal(); }
}
const FOEG = {}, HOLD = { v: [0, 0, 0], w: [0, 0, 0], d: 1e9 };
/* 吹き飛ぶ向き */
const blow = (cx, cy, cz, pw, up = 3, bz = 0) => (i, c) => { const x = c.x - cx, y = c.y - cy, z = c.z - cz, l = Math.hypot(x, y, z) + .4; return { v: [x / l * pw * (.7 + rnd(i) * .7), y / l * pw * .6 + up * (.5 + rnd(i + 5)), z / l * pw * .6 + bz * (.6 + rnd(i + 8) * .8)], w: [(rnd(i + 1) - .5) * 12, (rnd(i + 2) - .5) * 10, (rnd(i + 3) - .5) * 12] }; };
const drop = (sp = .8) => (i, c) => ({ v: [c.x * sp * .5 + (rnd(i) - .5) * sp, rnd(i + 4) * .5, (rnd(i + 2) - .5) * sp], w: [(rnd(i + 1) - .5) * 3, 0, (rnd(i + 3) - .5) * 3], d: (5.5 - c.y) * .09 });

/* ---- 地域 ---- */
const PAL = {
  jp: { a: '#3b1d5e', b: '#e5523a', c: '#ffc27a', sc: '#fff0c4', sd: [-.25, .17, -1], sr: .15, cl: .8, g: ['#4b5f38', '#6b7a3c'], k: 0, sun: [-.55, .55, .62], lit: [1.1, 1.0, .92], sh: [.47, .37, .56], rim: '#ffcf8a', fog: '#f0885a', fr: [24, 110] },
  am: { a: '#0b5a4a', b: '#57b04a', c: '#e4f28a', sc: '#fbffd0', sd: [.3, .5, -1], sr: .05, cl: .4, g: ['#3f6b2a', '#5d8a2f'], k: 0, sun: [.5, .75, .45], lit: [1.1, 1.12, .92], sh: [.38, .5, .46], rim: '#f4ffb0', fog: '#b5d86a', fr: [12, 62] },
  af: { a: '#2a63b8', b: '#ffb347', c: '#ffe6a6', sc: '#ffffff', sd: [.12, .2, -1], sr: .17, cl: .35, g: ['#e59a45', '#f3b45c'], k: 1, sun: [.6, .6, .55], lit: [1.14, 1.06, .94], sh: [.62, .42, .5], rim: '#fff0b8', fog: '#ffd08a', fr: [30, 130] },
  se: { a: '#0a3f9c', b: '#149fc4', c: '#7fe6dc', sc: '#eaffff', sd: [.05, .95, -.5], sr: .14, cl: 0, g: ['#cfc58f', '#e6dba6'], k: 2, sun: [.2, .95, .35], lit: [1.02, 1.12, 1.12], sh: [.32, .47, .68], rim: '#c8fff6', fog: '#3dbfd0', fr: [12, 60] }
};
const flat = c => ({ a: mixc(c, '#ffffff', .1), b: c, c: mixc(c, '#ffffff', .45), sc: mixc(c, '#ffffff', .75), sd: [0, 0, -1], sr: 0, cl: 0, g: ['#000000', '#000000'], k: 0, sun: [-.45, .75, .6], lit: [1.1, 1.08, 1.02], sh: [.52, .44, .5], rim: '#ffffff', fog: c, fr: [60, 200] });
function paint(p) { for (const k of ['a', 'b', 'c', 'sc']) SKY.uniforms[k].value.set(...hex(p[k])); SKY.uniforms.sd.value.set(...p.sd); SKY.uniforms.sr.value = p.sr || -1; SKY.uniforms.cl.value = p.cl; SKY.uniforms.st.value = p.st || 0; GRD.uniforms.a.value.set(...hex(p.g[0])); GRD.uniforms.b.value.set(...hex(p.g[1])); GRD.uniforms.k.value = p.k; U.uSun.value.set(...p.sun).normalize(); U.uLit.value.set(...p.lit); U.uShade.value.set(...p.sh); U.uRim.value.set(...hex(p.rim)); U.uFog.value.set(...hex(p.fog)); U.uFogR.value.set(...p.fr); }
const WM = { m: toon({}), l: toon({ line: 1 }), g: toon({ gloss: .8 }) };
/* 遠くの山なみ・森・砂丘 */
function ridge(R, base, amp, fr, c, sharp = 0, seed = 0, top) { const pos = [], nor = [], col = [], idx = [], N = 160, C = hex(c), T = hex(top || c); for (let i = 0; i <= N; i++) { const a = i / N * TAU, n = (noise3(Math.cos(a) * fr + 9 + seed, Math.sin(a) * fr + 9, seed) + .5 * noise3(Math.cos(a) * fr * 2.7 + 9, Math.sin(a) * fr * 2.7 + 9, seed + 5)) / 1.5, h = base + amp * (sharp ? Math.abs(((i * sharp) % 2) - 1) * .4 + n * .7 : n), x = Math.cos(a) * R, z = Math.sin(a) * R; pos.push(x, -1, z, x, h, z); nor.push(-Math.cos(a), .2, -Math.sin(a), -Math.cos(a), .6, -Math.sin(a)); col.push(...C, ...T); if (i < N) { const o = i * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } return { pos, nor, col, wv: new Array(pos.length / 3).fill(0), idx }; }
const flatM = c => new THREE.ShaderMaterial({ uniforms: { ...U }, side: THREE.DoubleSide, vertexShader: 'attribute vec3 col;varying vec3 c;void main(){c=col;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;varying vec3 c;uniform float uInk;void main(){gl_FragColor=vec4(c*(1.-uInk),1.);}' });
const place = (n, f) => { const o = []; for (let i = 0; i < n; i++) { const a = rnd(i * 3.3 + 1) * TAU, r = f.r0 + rnd(i * 5.1 + 2) * (f.r1 - f.r0), x = Math.cos(a) * r, z = Math.sin(a) * r - 6; if (Math.abs(x) < f.gap && z > -34) continue; o.push([x, z, f.s0 + rnd(i * 7.7) * (f.s1 - f.s0), rnd(i * 9.1) * TAU]); } return o; };
function scatter(gr, g, L, mat, line) { const G = geo(g), n = L.length, iC = new Float32Array(n * 4).fill(1); for (let i = 0; i < n; i++) { const k = .82 + rnd(i * 2.3) * .3; iC.set([k, k, k, 0], i * 4); } G.setAttribute('iC', new THREE.InstancedBufferAttribute(iC, 4)); G.setAttribute('iD', new THREE.InstancedBufferAttribute(new Float32Array(n), 1)); for (const mt of line ? [mat, line] : [mat]) { const m = new THREE.InstancedMesh(G, mt, n); L.forEach(([x, z, s, a, y], i) => { _m.compose(_v.set(x, y || 0, z), _q.setFromEuler(_e.set(0, a, 0)), _s.set(s, s, s)); m.setMatrixAt(i, _m); }); m.frustumCulled = false; gr.add(m); } }
const cone = (r, h, y, c, n = 7) => from(new THREE.ConeGeometry(r, h, n).translate(0, y, 0), c), cyl = (a, b, h, y, c, n = 9) => from(new THREE.CylinderGeometry(a, b, h, n).translate(0, y, 0), c);
const WB = {
  jp(g) { g.add(new THREE.Mesh(geo(ridge(120, 6, 34, 1.4, '#b8405a', 0, 1, '#d85a58'), ridge(86, 3, 20, 2.4, '#7a2a55', 0, 4, '#963459')), flatM())); g.add(new THREE.Mesh(geo(ridge(62, 2.5, 9, 6, '#3f1f45', 1, 8, '#55284b')), flatM()));
    scatter(g, [cyl(.16, .28, 2, 1, '#5b3524'), cone(1.7, 2.6, 2.6, '#2f5a3a'), cone(1.35, 2.3, 4.0, '#386a40'), cone(.95, 2.1, 5.4, '#437b45')], place(70, { r0: 15, r1: 52, gap: 7, s0: .9, s1: 1.9 }), WM.m, WM.l); scatter(g, [from(stone.clone().scale(1, .7, 1), '#7c7368')], place(26, { r0: 7, r1: 34, gap: 4.4, s0: .25, s1: 1 }), WM.m, WM.l); scatter(g, [0, 1, 2, 3, 4].map(i => tube([[0, 0, 0], [Math.cos(i * 1.3) * .12, .5, Math.sin(i * 1.3) * .12], [Math.cos(i * 1.3) * .34, .85, Math.sin(i * 1.3) * .34]], .02, .004, i % 2 ? '#c98a4a' : '#e0b060', { n: 4 })), place(150, { r0: 4, r1: 30, gap: 2.6, s0: .7, s1: 1.5 }), WM.m); },
  am(g) { g.add(new THREE.Mesh(geo(ridge(58, 14, 16, 5, '#8fc25a', 0, 2, '#9dcc62'), ridge(42, 9, 12, 8, '#5f9e48', 0, 6, '#6bab4e')), flatM()));
    scatter(g, [cyl(.7, 1.0, 26, 13, '#5a4a2e', 11), ...[0, 1, 2, 3, 4].map(i => from(new THREE.ConeGeometry(.5, 4.4, 4).translate(0, 1.6, .85).rotateY(i * 1.257), '#4f4128'))], place(34, { r0: 11, r1: 42, gap: 6.4, s0: .7, s1: 1.7 }), WM.m, WM.l); const leaf = (n, L, c, up) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, o = wing([.16 * L, .5 * L], [[0, 0], [.17 * L, .35 * L], [.14 * L, .75 * L], [0, L], [-.14 * L, .75 * L], [-.17 * L, .35 * L]].map(p => [p[0] + .0, p[1]]), (x, z) => up * Math.sin(z / L * 2.4) - z * .1, r => mixc(c, '#c6e46a', r * .35), { rings: 3, n: 14 })[0]; return from(geo(o).rotateY(a), c); });
    scatter(g, leaf(8, 1.8, '#3f8a3a', 1.1), place(80, { r0: 5.5, r1: 30, gap: 3.6, s0: .6, s1: 1.5 }), toon({ two: 1 })); scatter(g, leaf(7, 2.6, '#2f7a4a', 1.9), place(30, { r0: 8, r1: 26, gap: 5, s0: .8, s1: 1.6 }), toon({ two: 1 })); scatter(g, [0, 1, 2].map(i => tube([[i * .5, 0, 0], [i * .5 + .3, -5, .2], [i * .5 + .1, -9 - i * 2, 0]], .06, .03, '#3f6b2e', { n: 5 })), place(20, { r0: 7, r1: 26, gap: 3.4, s0: .7, s1: 1.1 }).map(p => [p[0], p[1], p[2], p[3], 17]), WM.m); },
  af(g) { g.add(new THREE.Mesh(geo(ridge(130, 3, 22, 1.8, '#f0a04e', 0, 3, '#f7b663'), ridge(84, 1, 13, 2.4, '#de8239', 0, 7, '#ea9347')), flatM())); const du = new THREE.SphereGeometry(1, 28, 12); scatter(g, [from(du.clone().scale(9, 1.7, 5), '#eaa650')], place(16, { r0: 22, r1: 60, gap: 9, s0: .8, s1: 2 }), WM.m); scatter(g, [solid([cap([0, 0, 0], [.3, 3.4, 0], .9, .7, '#c2673a', .4), cap([.3, 3.4, 0], [2.6, 4.2, .2], .7, .6, '#c2673a', .4), cap([2.6, 4.2, .2], [3.8, 0, 0], .6, 1.0, '#c2673a', .4)], { cell: .22, paint: (p, n, c) => Math.sin(p[1] * 7) > .5 ? '#a9512c' : c })], [[-13, -26, 1.7, .4], [17, -34, 2.1, 1.9], [-24, -12, 1.2, 2.2]], WM.m, WM.l); scatter(g, [from(stone.clone().scale(1, .7, 1), '#b9713f')], place(30, { r0: 7, r1: 40, gap: 4.4, s0: .15, s1: .9 }), WM.m, WM.l); },
  se(g) { g.add(new THREE.Mesh(geo(ridge(58, 4, 16, 4, '#2fa9c4', 0, 2, '#3ab6cc'), ridge(40, 2, 10, 6, '#1e86ad', 0, 9, '#2893b6')), flatM()));
    const br = c => Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = .5 + rnd(i) * .5; return tube([[0, 0, 0], [Math.cos(a) * r * .5, .7, Math.sin(a) * r * .5], [Math.cos(a) * r, 1.3 + rnd(i + 3) * .9, Math.sin(a) * r]], .13, .05, c, { n: 6 }); }); for (const [c, n] of [['#ff6f5e', 26], ['#ffb03a', 20], ['#c05ad8', 18]]) scatter(g, br(c), place(n + 14, { r0: 7, r1: 30, gap: 4.6, s0: .6, s1: 1.7 }).filter((p, i) => (i * 7 + n) % 3), WM.m, WM.l); scatter(g, [solid([ell([0, .5, 0], [1.3, .9, 1.1], '#7a6f8e', .3), ell([1, .3, .5], [.8, .6, .8], '#8a7a9a', .3), ell([-.6, 1.1, -.2], [.6, .7, .6], '#6d6486', .3)], { cell: .12, bump: (x, y, z) => (noise3(x * 4, y * 4, z * 4) - .5) * .18 })], place(26, { r0: 9, r1: 36, gap: 5.4, s0: .7, s1: 2.6 }), WM.m, WM.l);
    const sh = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp float;varying vec2 u;uniform float uT;void main(){float a=smoothstep(0.,.5,u.x)*smoothstep(1.,.5,u.x)*u.y*(.13+.05*sin(uT*.8+u.x*4.));gl_FragColor=vec4(vec3(.75,1.,.95)*a,a);}' }); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3 + rnd(i) * 4, 34), sh); m.position.set((rnd(i + 1) - .5) * 44, 13, -12 - rnd(i + 4) * 20); m.rotation.z = -.32 + rnd(i) * .1; g.add(m); } }
};
const world = {}; let reg = null; function goto(id) { for (const k in world) world[k].visible = false; reg = id; ground.visible = !!id; GRD.uniforms.uCr.value.w = 0; if (id) { if (!world[id]) { world[id] = new THREE.Group(); WB[id](world[id]); scene.add(world[id]); } world[id].visible = true; paint(PAL[id]); } }
/* 舞台に漂うもの */
function air(t) { if (!reg) return; const c = { jp: ['#ffcf8a', .035, 1], am: ['#f6ffb0', .05, 0], af: ['#fff0c8', .03, 1], se: ['#e8ffff', .09, 2] }[reg]; for (let i = 0; i < 60; i++) { const x = (rnd(i) - .5) * 18, z = 2 - rnd(i + 90) * 16, s = reg === 'af' ? 2.4 : .3, y = reg === 'se' ? (rnd(i + 40) * 8 + t * (.4 + rnd(i) * .5)) % 8 : (rnd(i + 40) * 7 + Math.sin(t * .6 + i) * .4); FX.dot.add(((x + t * s * (.5 + rnd(i + 7)) + 90) % 18) - 9, y, z, c[1] * (.5 + rnd(i + 3)), c[0], .75, c[2], c[2] ? 0 : 1); } }

/* ---- 生き物の標本 ---- */
const beastC = {}; function beast(id) {
  if (beastC[id]) return beastC[id]; const b = BODY[id](), G = new THREE.Group(), I = new THREE.Group(), m = toon({ gloss: b.gloss == null ? .5 : b.gloss }), l = toon({ line: 1, share: m }); I.add(pair(geo(...b.g), m, l)); G.wings = []; G.mats = [m];
  if (b.w) { const wm = toon({ two: 1, alpha: b.solidW ? 0 : b.one ? .42 : .62, gloss: .6 }); G.mats.push(wm); for (const s of b.one ? [1] : [1, -1]) { const h = new THREE.Group(); for (const w of b.w) { const q = new THREE.Mesh(geo(...(b.one ? w : [w[0]])), wm); q.renderOrder = 3; q.frustumCulled = false; h.add(q); if (w.length > 1) h.add(new THREE.Mesh(geo(...w.slice(1)), WM.m)); } h.scale.x = s; h.s = s; I.add(h); G.wings.push(h); } }
  I.scale.setScalar(b.s || 1); G.add(I); G.inner = I; G.tall = b.tall; G.solidW = b.solidW; G.idle = t => { G.wings.forEach(h => { if (!b.one) h.rotation.z = h.s * (id === 'mor' ? .35 + Math.sin(t * 2.2) * .42 : id === 'bee' ? .12 + Math.sin(t * 60) * .1 : .03); }); if (b.tall) { const k = 1 + Math.sin(t * 2.4) * .05; I.scale.set((b.s || 1) * k, (b.s || 1) / k, (b.s || 1) * k); } }; return beastC[id] = G;
}

/* ---- 腕 ---- */
class Arm {
  constructor(s) { this.s = s; this.o = new THREE.Group(); this.i = new THREE.Group(); this.i.scale.set(s, 1, 1); this.o.add(this.i); cam.add(this.o); this.C = {}; this.now = null; }
  make(k, f, o) { if (this.C[k]) return this.C[k]; const m = toon({ gloss: .7, side: 1, glow: '#ffffff', ...o }), l = toon({ line: 1, share: m }), p = pair(f(), m, l); p.visible = false; this.i.add(p); return this.C[k] = p; }
  /* id の腕を使う準備。形は左右で共有する */
  load(id) { const L = BY[id], cu = L.curl, hk = 'h' + cu; const g = k => ARMG[k] || (ARMG[k] = geo(k[0] === 'h' && k !== 'hera' ? armH(+k.slice(1)) : ARM[k](L.curl))); this.h = this.make(hk, () => g(hk), { side: -1, gloss: .15 }); this.c = this.make(id, () => g(id), { side: 1 }); for (const k in this.C) this.C[k].visible = false; this.h.visible = this.c.visible = true; for (const p of [this.h, this.c]) p.m.uniforms.uGlow.value.set(...hex(L.co)); this.wave(-.2); }
  wave(w) { this.h.m.uniforms.uWave.value = this.c.m.uniforms.uWave.value = w; this.h.visible = w < 1.1; this.c.visible = w > -.05; }
  set(x, y, z, rx = 0, ry = 0, rz = 0) { this.o.position.set(x * this.s * AX, y, z); this.o.rotation.set(rx, ry * this.s, rz * this.s); }
  tip(d = -.16, out = V()) { this.o.updateWorldMatrix(true, false); return out.set(0, 0, d).applyMatrix4(this.o.matrixWorld); }
  show(v) { this.o.visible = v; }
}
const ARMG = {}; let AX = 1; const armR = new Arm(1), armL = new Arm(-1);

/* ---- 全身 ---- 人間の体と、覚醒後の体を重ねて持ち、波で入れかえる。正面は +z */
const HG = {}, WS = { faR: [0, .2], uaR: [.14, .34], tor: [.28, .6], head: [.48, .74], face: [.48, .74], uaL: [.46, .64], faL: [.58, .8], pel: [.5, .7], thR: [.58, .8], thL: [.62, .84], shR: [.72, .92], shL: [.76, .96], ftR: [.86, 1], ftL: [.88, 1] };
class Hero {
  constructor() {
    this.root = new THREE.Group(); this.j = {}; this.S = {}; const mk = (n, q, par, p, s = 1) => { const o = new THREE.Group(); o.position.set(p[0] * s, p[1], p[2]); par.add(o); const i = new THREE.Group(); i.scale.x = s; o.add(i); const fc = q === 'face', hm = toon({ gloss: fc ? 0 : .12, side: -1, face: fc }), cm = toon({ gloss: fc ? 0 : .6, side: 1, face: fc }), h = pair(GEO0, hm, toon({ line: 1, share: hm })), c = pair(GEO0, cm, toon({ line: 1, share: cm })); i.add(h, c); this.S[n] = { q, h, c, i }; return this.j[n] = o; };
    const pel = mk('pel', 'pel', this.root, JT.pel), tor = mk('tor', 'tor', pel, JT.tor); mk('head', 'head', tor, JT.head); mk('face', 'face', this.j.head, [0, 0, 0]); for (const [k, s] of [['L', 1], ['R', -1]]) { mk('fa' + k, 'fa', mk('ua' + k, 'ua', tor, JT.ua, s), JT.fa, s); mk('ft' + k, 'ft', mk('sh' + k, 'sh', mk('th' + k, 'th', pel, JT.th, s), JT.sh, s), JT.ft, s); }
    this.lm = toon(); this.line = new THREE.Mesh(GEO0, this.lm); this.S.tor.i.add(this.line); this.X = new THREE.Group(); this.S.tor.i.add(this.X); this.Y = new THREE.Group(); this.S.pel.i.add(this.Y); this.root.visible = false; scene.add(this.root);
  }
  /* id の体をはめる（need('man'), need('#…'), need(id) のあとで） */
  load(id) {
    if (this.id === id && HG[id]) { this.wave(0); return; }
    /* 使わなくなった体を、古い順に片づける */ this.U = (this.U || []).filter(k => k !== id); this.U.push(id); while (this.U.length > 5) { const k = this.U.shift(); if (HG[k]) Object.values(HG[k]).flat().forEach(g => g.dispose()); delete HG[k]; need.off(k); }
    const L = BY[id], S = SUIT[id], G = k => HG[k] || (HG[k] = Object.fromEntries(Object.entries(FG[k]).filter(e => e[1]).map(([q, g]) => [q, Array.isArray(g) ? g.map(toGeo) : toGeo(g)]))), h = G('man'), a = G('#' + L.curl), c = G(id); this.id = id; this.L = L; this.big = S.big || 1;
    for (const n in this.S) { const p = this.S[n], hg = p.q === 'fa' ? a.fa : h[p.q], cg = c[p.q]; p.h.children.forEach(m => m.geometry = hg); p.c.children.forEach(m => m.geometry = cg); for (const m of [p.h.m, p.c.m]) m.uniforms.uGlow.value.set(...hex(L.co)); if (p.q === 'face') { p.h.m.uniforms.uMap.value = faceTex('man'); p.c.m.uniforms.uMap.value = faceTex(id); continue; } p.c.m.uniforms.uGloss.value = id === 'kuma' ? .15 : id === 'bee' || id === 'bat' ? .45 : .8; }
    this.line.geometry = c.line || GEO0; this.lm.uniforms.uTint.value.set(1.6, 1.5, .4, 1); this.Y.clear(); if (c.coat) { const m = toon({ two: 1, alpha: id === 'kura' ? .8 : 0 }), q = new THREE.Mesh(c.coat, m); q.frustumCulled = false; this.Y.add(q); }
    this.X.clear(); this.W = []; if (c.bead) { const m = toon({ gloss: 1 }); this.X.add(pair(c.bead, m, toon({ line: 1, share: m }))); }
    if (c.wing) { const so = BODY[id].solid || id === 'mor' || id === 'bat', wm = toon({ two: 1, alpha: so ? 0 : id === 'kura' ? .42 : .62, gloss: .6 }); if (S.bell) { const g = new THREE.Group(); g.position.set(0, .5, 0); const m = new THREE.Mesh(c.wing[0], wm); m.renderOrder = 3; g.add(m); if (c.vein) g.add(new THREE.Mesh(c.vein, WM.m)); this.X.add(g); } else for (const s of [1, -1]) { const g = new THREE.Group(); g.position.set(S.wing.at[0] * s, S.wing.at[1], S.wing.at[2]); g.scale.x = s; for (const w of c.wing) { const m = new THREE.Mesh(w, wm); m.renderOrder = 3; m.frustumCulled = false; g.add(m); } if (c.vein) g.add(new THREE.Mesh(c.vein, WM.m)); g.s = s; g.w = S.wing; this.X.add(g); this.W.push(g); } }
    this.root.scale.setScalar(this.big); this.j.head.scale.setScalar(1.13 / Math.sqrt(this.big)); this.wave(0);
  }
  /* 0 人間 → 1 覚醒。右手から、体じゅうへ */
  wave(w) { this.w = w; for (const n in this.S) { const p = this.S[n], [a, b] = WS[n], k = lerp(-.25, 1.2, K(w, a, b)); p.h.m.uniforms.uWave.value = p.c.m.uniforms.uWave.value = k; p.h.visible = k < 1.12; p.c.visible = k > -.12; } this.line.visible = w > .6; const x = K(w, .62, 1), s = x <= 0 ? .001 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; this.X.visible = x > 0; this.X.scale.setScalar(Math.max(.001, s)); this.Y.visible = w > .56; const y = eo(K(w, .56, .8)); this.Y.scale.set(.6 + y * .4, Math.max(.001, y), .6 + y * .4); }
  /* 姿勢。{部位:[x,y,z]}。右の手足は、左と同じ書きかたで鏡にうつる。足の裏を地面に合わせる */
  pose(P, { x = 0, z = 0, y = null, ry = 0, t = 0, fl = 1 } = {}) {
    const br = Math.sin(t * 2.1) * .012; for (const n in this.j) { const v = P[n] || [0, 0, 0], r = n.endsWith('R') ? -1 : 1; this.j[n].rotation.set(v[0] + (n === 'tor' ? br : n === 'head' ? -br : 0), v[1] * r, v[2] * r + (n === 'uaL' ? br * 1.5 : n === 'uaR' ? -br * 1.5 : 0)); }
    for (const g of this.W || []) { const f = this.id === 'bee' ? Math.sin(t * 70) * .16 : this.id === 'mor' ? Math.sin(t * 2) * .2 : Math.sin(t * 1.6) * .05; g.rotation.set(0, (g.w.ry + f * fl) * g.s, g.w.rz * g.s); }
    this.Y.rotation.set(.06 + Math.sin(t * 1.7) * .035, 0, Math.sin(t * 1.3) * .03); this.root.position.set(x, 0, z); this.root.rotation.set(0, ry, 0); this.root.updateMatrixWorld(true); let mn = 9; for (const n of ['ftL', 'ftR']) for (const q of [[0, -.05, .12], [0, -.04, -.05]]) mn = Math.min(mn, V(...q).applyMatrix4(this.j[n].matrixWorld).y); this.root.position.y = y == null ? -mn : y; this.root.updateMatrixWorld(true);
  }
  at(n, p = [0, 0, 0]) { return V(...p).applyMatrix4(this.j[n].matrixWorld); }
  tint(c, a) { for (const n in this.S) for (const m of [this.S[n].h.m, this.S[n].c.m]) m.uniforms.uTint.value.set(...hex(c), a); }
  show(v) { this.root.visible = v; }
}
const hero = new Hero(), mixP = (A, B, k) => { const o = {}; for (const n in hero.j) { const a = A[n] || [0, 0, 0], b = B[n] || [0, 0, 0]; o[n] = a.map((v, i) => lerp(v, b[i], k)); } return o; };

/* ---- 地球儀 ---- */
let globe = null; function mkGlobe() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const g = c.getContext('2d'), S = 2048 / 1440; g.fillStyle = '#1b9fd0'; g.fillRect(0, 0, 2048, 1024); g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(i * 2048 / 12, 0); g.lineTo(i * 2048 / 12, 1024); g.stroke(); } for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * 1024 / 6); g.lineTo(2048, i * 1024 / 6); g.stroke(); }
  const path = () => { g.beginPath(); for (const a of EARTH) { for (let i = 0; i < a.length; i += 2) g[i ? 'lineTo' : 'moveTo'](a[i] * S, a[i + 1] * S); g.closePath(); } }; g.lineJoin = 'round'; path(); g.strokeStyle = '#5fd0e6'; g.lineWidth = 16; g.stroke(); g.strokeStyle = '#123c4f'; g.lineWidth = 5; g.stroke(); g.save(); g.clip('evenodd'); const gr = g.createLinearGradient(0, 0, 0, 1024); [[0, '#ffffff'], [.13, '#f2f6ee'], [.2, '#a8c97a'], [.36, '#8dbb55'], [.41, '#eec46a'], [.47, '#d9b95a'], [.5, '#4fa347'], [.58, '#5fae4a'], [.64, '#d3bd62'], [.76, '#8fb85a'], [.86, '#ffffff']].forEach(q => gr.addColorStop(...q)); g.fillStyle = gr; g.fillRect(0, 0, 2048, 1024); g.restore();
  const tx = new THREE.CanvasTexture(c); tx.anisotropy = 4; const m = new THREE.ShaderMaterial({ uniforms: { t: { value: tx }, uSun: U.uSun }, vertexShader: 'varying vec2 u;varying vec3 n,w;void main(){u=uv;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: 'precision highp float;uniform sampler2D t;uniform vec3 uSun;varying vec2 u;varying vec3 n,w;void main(){vec3 N=normalize(n),v=normalize(cameraPosition-w);vec3 c=texture2D(t,u).rgb;float d=dot(N,uSun);c*=mix(vec3(.55,.5,.72),vec3(1.06),smoothstep(-.12,-.06,d));c=mix(c,vec3(1.),smoothstep(.0,.04,pow(max(dot(N,normalize(uSun+v)),0.),50.)-.5)*.5);c=mix(c,vec3(.8,1.,1.),smoothstep(.66,.7,1.-dot(N,v))*.65);gl_FragColor=vec4(c,1.);}' });
  globe = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), m); globe.add(b); const o = new THREE.Mesh(new THREE.SphereGeometry(1.012, 48, 30), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(.07,.13,.2,1.);}' })); globe.add(o); globe.visible = false; scene.add(globe);
}
/* 経度・緯度 → 球の上の点（地図の貼り方にあわせる） */
const onG = (lo, la, r = 1) => { const a = (lo + 180) * Math.PI / 180, b = la * Math.PI / 180; return V(-Math.cos(a) * Math.cos(b) * r, Math.sin(b) * r, Math.sin(a) * Math.cos(b) * r); };

/* ---- こはく ---- */
const AMB = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U, k: { value: V(1, .6, .1) }, k2: { value: V(1, .9, .4) }, cr: { value: 0 }, hot: { value: 0 }, mk: { value: 0 } }, vertexShader: 'varying vec3 n,w,p;void main(){p=position;n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `precision highp float;varying vec3 n,w,p;uniform vec3 k,k2,uSun;uniform float cr,hot,uT,mk;${NOI}
void main(){vec3 N=normalize(n),v=normalize(cameraPosition-w);float f=1.-max(dot(N,v),0.),m=n3(p*2.6+vec3(0.,uT*.1,0.));vec3 q=k,q2=k2;if(mk>0.){float h=m*2.+p.y*.8+uT*.25;q=mix(k,.6+.4*cos(6.283*(h+vec3(0.,.33,.67))),.65);q2=vec3(1.);}
vec3 c=mix(q2,q,smoothstep(.1,.75,f));c=mix(c,q*.55,smoothstep(.72,.86,f)*step(dot(N,uSun),.25));float a=mix(.3,.93,smoothstep(.05,.78,f));a+=smoothstep(.55,.62,m)*.12;
float s=smoothstep(.0,.03,pow(max(dot(N,normalize(uSun+v)),0.),34.)-.4)+smoothstep(.0,.04,pow(max(dot(N,normalize(vec3(-uSun.x,uSun.y*.4,uSun.z)+v)),0.),60.)-.5)*.6;c=mix(c,vec3(1.15),min(s,1.));a=max(a,s);
if(cr>0.){float g=abs(n3(p*3.1+3.)-.5)*.55+abs(n3(p*6.7+8.)-.5)*.3;float e=1.-smoothstep(cr*.05,cr*.05+.014,g);c=mix(c,vec3(1.6,1.5,1.2),e);a=max(a,e);}c+=q2*hot;gl_FragColor=vec4(c,clamp(a+hot*.6,0.,1.));}` });
const amber = new THREE.Group(); { const g = solid([ell([0, 0, 0], [.95, 1.2, .8], '#ffffff', .3), ell([.2, -.35, .1], [.85, .8, .75], '#ffffff', .4), ell([-.25, .5, -.05], [.6, .6, .6], '#ffffff', .4)], { cell: .075, bump: (x, y, z) => (noise3(x * 2.2 + 4, y * 2.2, z * 2.2) - .5) * .12 }); const G = geo(g), m = new THREE.Mesh(G, AMB); m.renderOrder = 4; amber.add(m); const l = new THREE.Mesh(G, toon({ line: 1 })); l.renderOrder = -1; amber.add(l); amber.visible = false; scene.add(amber); }

/* ---- 仕上げ：にじむ光、集中線、白黒の止め絵 ---- */
const post = { fl: [1, 1, 1, 0], manga: 0, inv: 0, lines: 0, lc: '#ffffff', cx: .5, cy: .5, dark: 0, ab: 0, zoom: 0, sat: 1, rd: 0 };
const TRI = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); return g; })(), QC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), QV = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', qs = new THREE.Scene(), qm = new THREE.Mesh(TRI); qm.frustumCulled = false; qs.add(qm);
const Mb = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, br: { value: 0 } }, vertexShader: QV, depthTest: false, depthWrite: false, fragmentShader: 'precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 d;uniform float br;void main(){vec3 c=vec3(0.);for(int i=-4;i<=4;i++){float f=float(i);c+=texture2D(t,u+d*f).rgb*exp(-f*f*.12);}c/=5.05;if(br>.5)c=max(c-1.02,0.)*1.6;gl_FragColor=vec4(c,1.);}' });
const Mp = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, b: { value: null }, fl: { value: new THREE.Vector4() }, m: { value: 0 }, inv: { value: 0 }, ln: { value: 0 }, lc: { value: V(1, 1, 1) }, ct: { value: new THREE.Vector2(.5, .5) }, as: { value: 1 }, dk: { value: 0 }, ab: { value: 0 }, zm: { value: 0 }, sat: { value: 1 }, rd: { value: 0 }, uT: U.uT, px: { value: 6 } }, vertexShader: QV, depthTest: false, depthWrite: false, fragmentShader: `precision highp float;varying vec2 u;uniform sampler2D t,b;uniform vec4 fl;uniform vec3 lc;uniform vec2 ct;uniform float m,inv,ln,as,dk,ab,zm,sat,uT,px,rd;float h1(float x){return fract(sin(x*91.7)*43758.5);}
void main(){vec2 d=u-ct,q=u;vec3 c;if(zm>0.){c=vec3(0.);for(int i=0;i<8;i++)c+=texture2D(t,ct+d*(1.-zm*float(i)/8.)).rgb;c/=8.;}else if(ab>0.){c=vec3(texture2D(t,q+d*ab).r,texture2D(t,q).g,texture2D(t,q-d*ab).b);}else c=texture2D(t,q).rgb;
c=min(c,vec3(1.6))+texture2D(b,q).rgb*.9;float L=dot(c,vec3(.3,.59,.11));c=mix(vec3(L),c,sat);c*=1.-dk;
if(m>0.){vec2 g=gl_FragCoord.xy/px;g=mat2(.707,-.707,.707,.707)*g;float dt=length(fract(g)-.5),k=smoothstep(.0,1.,L);float ink=L>.62?1.:L<.3?0.:step(dt,(L-.3)*2.1);if(inv>.5)ink=1.-ink;vec3 pp=mix(vec3(.03),mix(vec3(1.),lc,.12),ink);if(rd>0.)pp=mix(pp,vec3(1.,.2,.08),rd*smoothstep(.18,.4,c.r-max(c.g,c.b)*1.5));c=mix(c,pp,m);}
if(ln>0.){vec2 e=d*vec2(as,1.);float a=atan(e.y,e.x),r=length(e),s=floor(uT*18.),i=floor(a*34.),w=h1(i+s*7.),f=abs(fract(a*34.)-.5)*2.,ed=.26+.34*w+(1.-ln)*.5;float k=step(.35,w)*smoothstep(ed,ed+.5,r)*1.1;c=mix(c,lc,step(f,k));}
c=mix(c,fl.rgb,fl.a);gl_FragColor=vec4(c,1.);}` });
let RT, B1, B2, W = 1, H = 1, Q = 1;
const FT = R3 && R3.extensions.has('EXT_color_buffer_float') || R3 && R3.extensions.has('EXT_color_buffer_half_float') ? THREE.HalfFloatType : THREE.UnsignedByteType;
function size(w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2) * Q) { if (!R3) return; R3.setPixelRatio(1); R3.outputColorSpace = THREE.LinearSRGBColorSpace; W = Math.max(2, w * d | 0); H = Math.max(2, h * d | 0); R3.setSize(W, H, false); [RT, B1, B2].forEach(r => r && r.dispose()); RT = new THREE.WebGLRenderTarget(W, H, { type: FT, samples: 4 }); const o = { type: FT, depthBuffer: false }; B1 = new THREE.WebGLRenderTarget(W >> 2, H >> 2, o); B2 = new THREE.WebGLRenderTarget(W >> 2, H >> 2, o); cam.aspect = w / h; U.uAsp.value = cam.aspect; AX = cl(cam.aspect * .95 + .35, .72, 1.5); FX.dot.h.value = H / 2; Mp.uniforms.px.value = Math.max(4, W / 90 / Math.max(1, cam.aspect)); }
let fovK = 1; const setCam = (x, y, z, lx, ly, lz, roll = 0, f = 1) => { cam.position.set(x, y, z); cam.up.set(0, 1, 0); cam.lookAt(lx, ly, lz); if (roll) cam.rotateZ(roll); const b = cam.aspect < 1 ? 72 : lerp(62, 50, cl(cam.aspect - 1)); cam.fov = cl(b * f, 8, 130); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); };
function draw(target) {
  for (const k in FX) FX[k].end(); const q = (m, o) => { qm.material = m; R3.setRenderTarget(o); R3.render(qs, QC); }, u = Mp.uniforms; sky.position.copy(cam.position);
  R3.setRenderTarget(RT); R3.render(scene, cam); Mb.uniforms.t.value = RT.texture; Mb.uniforms.br.value = 1; Mb.uniforms.d.value.set(2.2 / W, 0); q(Mb, B1); Mb.uniforms.br.value = 0; Mb.uniforms.t.value = B1.texture; Mb.uniforms.d.value.set(0, 8 / H); q(Mb, B2); Mb.uniforms.t.value = B2.texture; Mb.uniforms.d.value.set(8 / W, 0); q(Mb, B1);
  u.t.value = RT.texture; u.b.value = B1.texture; u.fl.value.set(...post.fl); u.m.value = post.manga; u.inv.value = post.inv; u.ln.value = post.lines; u.lc.value.set(...hex(post.lc)); u.ct.value.set(post.cx, post.cy); u.as.value = cam.aspect; u.dk.value = post.dark; u.ab.value = post.ab; u.zm.value = calm ? 0 : post.zoom; u.sat.value = post.sat; u.rd.value = post.rd; q(Mp, null);
}
const clean = () => { post.fl[3] = post.manga = post.inv = post.lines = post.dark = post.ab = post.zoom = post.rd = 0; post.fl[0] = post.fl[1] = post.fl[2] = post.sat = 1; post.lc = '#ffffff'; post.cx = post.cy = .5; U.uInk.value = 0; };
const flash = (a, c = '#ffffff') => { const h = hex(c); post.fl = [h[0], h[1], h[2], calm ? a * .35 : a]; };
